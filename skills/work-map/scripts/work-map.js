#!/usr/bin/env node
"use strict";
// work-map CLI: the deterministic steps of the /work-map skill.
//   gather [--repo <dir>] [--json]        facts for the map: Ideas, gps sessions, pull requests,
//                                         changelog fragments, last tag, current map
//   check  [--repo <dir>] [--json]        validate .work/work-map.json
//   render [--repo <dir>] [--out <file>]  validate, then write .work/work-map.html (or --out)
// The map data is .work/work-map.json (committed); the HTML is rendered from it, never edited.
// Exit codes: 0 ok, 1 refused or failed, 2 usage error. Warnings go to stderr as "⚠️ ...".

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const SCHEMA = 1;
const LANES = [
  { status: "done", label: "Done" },
  { status: "now", label: "Now" },
  { status: "next", label: "Next" },
  { status: "later", label: "Later" },
  { status: "open", label: "Open" },
];
const STATUSES = LANES.map((l) => l.status);
const ACTIVE_IDEA = ["captured", "grilled", "planned"];
const DATA_FILE = path.join(".work", "work-map.json");
const HTML_FILE = path.join(".work", "work-map.html");

const USAGE = {
  gather: "work-map.js gather [--repo <dir>] [--json]",
  check: "work-map.js check [--repo <dir>] [--json]",
  render: "work-map.js render [--repo <dir>] [--out <file>]",
};
const FLAGS = {
  gather: { repo: true, json: false },
  check: { repo: true, json: false },
  render: { repo: true, out: true },
};

class UsageError extends Error {}
class Refusal extends Error {}

function parseArgs(argv) {
  const [cmd, ...rest] = argv;
  if (!cmd || !FLAGS[cmd]) throw new UsageError(Object.values(USAGE).join("\n"));
  const opts = {};
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (!a.startsWith("--")) throw new UsageError(`unexpected argument '${a}'\n${USAGE[cmd]}`);
    const name = a.slice(2);
    if (!(name in FLAGS[cmd])) throw new UsageError(`unknown option '${a}'\n${USAGE[cmd]}`);
    if (FLAGS[cmd][name]) {
      if (i + 1 >= rest.length) throw new UsageError(`'${a}' needs a value\n${USAGE[cmd]}`);
      opts[name] = rest[++i];
    } else opts[name] = true;
  }
  return { cmd, opts };
}

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", windowsHide: true });
  if (r.error || r.status !== 0) return null;
  return r.stdout;
}

function repoRoot(dir) {
  const out = run("git", ["rev-parse", "--show-toplevel"], dir);
  if (out === null) throw new Refusal(`not a git repository: ${dir}`);
  return path.resolve(out.trim());
}

// ---------------------------------------------------------------- gather

function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const fm = {};
  if (!m) return fm;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (kv) fm[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return fm;
}

// First non-empty line of a "## <name>" section.
function sectionLead(text, name) {
  const re = new RegExp(`^## ${name}\\s*$([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m");
  const m = re.exec(text);
  if (!m) return null;
  const line = m[1].split(/\r?\n/).map((l) => l.trim()).find((l) => l);
  return line || null;
}

function listDir(dir) {
  try {
    return fs.readdirSync(dir).sort();
  } catch {
    return [];
  }
}

function gatherIdeas(root) {
  const dir = path.join(root, ".work", "idea");
  return listDir(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const text = fs.readFileSync(path.join(dir, f), "utf8");
      const fm = frontmatter(text);
      return {
        slug: f.replace(/\.md$/, ""),
        file: path.posix.join(".work/idea", f),
        status: fm.status || null,
        promoted_to: fm.promoted_to && fm.promoted_to !== "null" ? fm.promoted_to : null,
        problem: sectionLead(text, "Problem"),
        // The command that turns an active Idea into a gps session (the idea skill's Promote).
        start: ACTIVE_IDEA.includes(fm.status) ? `/idea promote ${f.replace(/\.md$/, "")}` : null,
      };
    });
}

function gatherSessions(root) {
  const dir = path.join(root, ".work", "sessions");
  const out = [];
  for (const name of listDir(dir)) {
    const index = path.join(dir, name, "INDEX.md");
    if (!fs.existsSync(index)) continue;
    const text = fs.readFileSync(index, "utf8");
    const field = (label) => {
      const m = new RegExp(`^(?:- )?\\*\\*${label}:\\*\\*\\s*(.+)$`, "mi").exec(text);
      return m ? m[1].trim() : null;
    };
    // Ticket lines: "- ✅ 01 name — [spec](02-plan/tickets/01-name.md) · [log](...)". Their links are
    // relative to the session folder; rewrite them relative to .work/, where work-map.html lives.
    const base = `sessions/${name}`;
    const rebase = (url) => (/^[a-z][\w+.-]*:|^\//i.test(url) ? url : `${base}/${url}`);
    const list = [...text.matchAll(/^- (\S+) (\d+) (.+?)\r?$/gm)].map((m) => {
      const rest = m[3].trim().replace(/\]\(([^)\s]+)\)/g, (_, u) => `](${rebase(u)})`);
      const links = [...rest.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((l) => ({ label: l[1], url: l[2] }));
      return { mark: m[1], num: m[2], name: rest.split(" — ")[0].trim(), links, line: `${m[1]} ${m[2]} ${rest}` };
    });
    const pr = /^- \*\*Pull request:\*\*\s*(?:#|\S*\/pull\/)(\d+)/m.exec(text);
    out.push({
      id: name,
      index: `${base}/INDEX.md`,
      status: field("Status"),
      branch: (field("Branch") || "").replace(/`/g, "") || null,
      pr: pr ? Number(pr[1]) : null,
      tickets: { total: list.length, done: list.filter((t) => t.mark === "✅").length, list },
    });
  }
  return out;
}

function gatherTag(root) {
  const out = run("git", ["for-each-ref", "--sort=-creatordate", "--count=1",
    "--format=%(refname:short) %(creatordate:short)", "refs/tags"], root);
  if (!out || !out.trim()) return null;
  const [name, date] = out.trim().split(" ");
  return { name, date };
}

function gatherFragments(root, tag) {
  const dir = path.join(root, ".work", "changelog");
  return listDir(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}__.+\.md$/.test(f))
    .map((f) => ({ file: path.posix.join(".work/changelog", f), date: f.slice(0, 10) }))
    .filter((f) => !tag || f.date >= tag.date);
}

function gatherPulls(root, warnings) {
  const out = run("gh", ["pr", "list", "--state", "all", "--limit", "30",
    "--json", "number,title,state,headRefName,mergedAt,url"], root);
  if (out === null) {
    warnings.push("gh pr list failed (no gh, no remote or not signed in): pull requests not listed");
    return null;
  }
  try {
    return JSON.parse(out);
  } catch {
    warnings.push("gh pr list returned no JSON: pull requests not listed");
    return null;
  }
}

function gather(root) {
  const warnings = [];
  const tag = gatherTag(root);
  const mapFile = path.join(root, DATA_FILE);
  let map = null;
  if (fs.existsSync(mapFile)) {
    map = { file: DATA_FILE.replace(/\\/g, "/"), updated: null };
    try {
      map.updated = readMap(root).updated || null;
    } catch (e) {
      warnings.push(e.message);
    }
  }
  return {
    repo: path.basename(root),
    branch: (run("git", ["branch", "--show-current"], root) || "").trim() || null,
    map,
    ideas: gatherIdeas(root),
    sessions: gatherSessions(root),
    pulls: gatherPulls(root, warnings),
    last_tag: tag,
    fragments_since_tag: gatherFragments(root, tag),
    warnings,
  };
}

function printGather(g) {
  const lines = [`repo ${g.repo} (branch ${g.branch || "?"})`];
  lines.push(g.map ? `map: ${g.map.file}, updated ${g.map.updated}` : "map: none yet (.work/work-map.json)");
  lines.push("", "Ideas:");
  for (const i of g.ideas) {
    lines.push(`  ${i.slug} [${i.status}]${i.promoted_to ? ` -> ${i.promoted_to}` : ""}: ${i.problem || ""}`);
    if (i.start) lines.push(`    start: ${i.start}`);
  }
  if (!g.ideas.length) lines.push("  (none)");
  lines.push("", "gps sessions:");
  for (const s of g.sessions) {
    lines.push(`  ${s.id} [${s.status}] tickets ${s.tickets.done}/${s.tickets.total}${s.pr ? `, PR #${s.pr}` : ""}`);
    lines.push(`    index: ${s.index}`);
    for (const t of s.tickets.list) lines.push(`    ${t.line}`);
  }
  if (!g.sessions.length) lines.push("  (none)");
  lines.push("", "Pull requests:");
  if (g.pulls === null) lines.push("  (not available)");
  else for (const p of g.pulls) lines.push(`  #${p.number} ${p.state} ${p.headRefName}: ${p.title}${p.url ? ` <${p.url}>` : ""}`);
  lines.push("", `Last tag: ${g.last_tag ? `${g.last_tag.name} (${g.last_tag.date})` : "none"}`);
  lines.push(`Changelog fragments ${g.last_tag ? "dated on or after it" : "(all, no tag)"}: ${g.fragments_since_tag.length}`);
  for (const f of g.fragments_since_tag) lines.push(`  ${f.file}`);
  return lines.join("\n");
}

// ---------------------------------------------------------------- check

function readMap(root) {
  const file = path.join(root, DATA_FILE);
  if (!fs.existsSync(file)) throw new Refusal(`no map: ${DATA_FILE} does not exist`);
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw new Refusal(`${DATA_FILE} is not valid JSON: ${e.message}`);
  }
}

const DETAIL_LISTS = ["history", "tickets", "guide"];
// A link opens a web page or a file of the repo; javascript: and other schemes are refused.
const SAFE_URL = /^(https?:\/\/|\.{0,2}\/|[\w.-]+(\/|$))/;

const INLINE_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const unsafeInlineUrls = (s) => [...s.matchAll(INLINE_LINK)].map((m) => m[2]).filter((u) => !SAFE_URL.test(u));

// details: { history?, tickets?, guide?: [text], links?: [{ label, url }] }, shown when the card unfolds.
function validateDetails(d, at, errors) {
  const isStr = (v) => typeof v === "string" && v.trim() !== "";
  if (!d || typeof d !== "object" || Array.isArray(d)) return errors.push(`${at}: details must be an object`);
  for (const k of Object.keys(d)) {
    if (DETAIL_LISTS.includes(k)) {
      if (!Array.isArray(d[k]) || !d[k].every(isStr)) errors.push(`${at}: details.${k} must be a list of text`);
      else for (const u of d[k].flatMap(unsafeInlineUrls)) errors.push(`${at}: details.${k}: link '${u}' must be http(s) or a relative path`);
    } else if (k === "links") {
      if (!Array.isArray(d.links)) errors.push(`${at}: details.links must be a list`);
      else d.links.forEach((l, j) => {
        if (!l || !isStr(l.label) || !isStr(l.url)) errors.push(`${at}: details.links[${j}] needs label and url`);
        else if (!SAFE_URL.test(l.url))
          errors.push(`${at}: details.links[${j}].url must be http(s) or a relative path`);
      });
    } else errors.push(`${at}: details.${k}: unknown key (use ${[...DETAIL_LISTS, "links"].join(", ")})`);
  }
}

// Returns { errors, warnings }. Errors refuse a render; warnings are relayed.
function validate(map) {
  const errors = [];
  const warnings = [];
  const isStr = (v) => typeof v === "string" && v.trim() !== "";
  if (map.schema !== SCHEMA) errors.push(`schema must be ${SCHEMA}`);
  if (!isStr(map.project)) errors.push("project: required text");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(map.updated || "")) errors.push("updated: required, YYYY-MM-DD");
  if (!Array.isArray(map.items) || !map.items.length) errors.push("items: required, a non-empty list");
  const items = Array.isArray(map.items) ? map.items : [];
  const ids = new Map();
  items.forEach((it, n) => {
    const at = `items[${n}]${it && isStr(it.id) ? ` (${it.id})` : ""}`;
    if (!it || typeof it !== "object") return errors.push(`${at}: must be an object`);
    if (!isStr(it.id)) errors.push(`${at}: id required`);
    else if (ids.has(it.id)) errors.push(`${at}: duplicate id`);
    else ids.set(it.id, it);
    if (!isStr(it.title)) errors.push(`${at}: title required`);
    if (!STATUSES.includes(it.status)) errors.push(`${at}: status must be one of ${STATUSES.join(", ")}`);
    if (!isStr(it.state)) errors.push(`${at}: state required (the short status line, e.g. "MERGED #4")`);
    if (!Array.isArray(it.points) || !it.points.every(isStr)) errors.push(`${at}: points must be a list of text`);
    else if (it.points.flatMap(unsafeInlineUrls).length) errors.push(`${at}: points: links must be http(s) or a relative path`);
    else if (it.points.length > 6) warnings.push(`${at}: ${it.points.length} points; keep a card to 6 or fewer`);
    if (it.needs !== undefined && (!Array.isArray(it.needs) || !it.needs.every(isStr))) errors.push(`${at}: needs must be a list of ids`);
    if (it.source !== undefined && !isStr(it.source)) errors.push(`${at}: source must be text`);
    if (it.command !== undefined && !isStr(it.command)) errors.push(`${at}: command must be text`);
    if (it.details !== undefined) validateDetails(it.details, at, errors);
    const hasGuide = it.details && Array.isArray(it.details.guide) && it.details.guide.length > 0;
    if (it.command === undefined && !hasGuide && (it.status === "now" || it.status === "next"))
      warnings.push(`${at}: in ${it.status === "now" ? "Now" : "Next"} with no command or guide to start it`);
  });
  for (const it of items) {
    for (const need of it.needs || []) {
      if (!ids.has(need)) errors.push(`${it.id}: needs unknown id '${need}'`);
      else if (need === it.id) errors.push(`${it.id}: needs itself`);
      else if (it.status === "done" && ids.get(need).status !== "done")
        warnings.push(`${it.id} is done but needs ${need}, which is not`);
      else if (it.status === "now" && ids.get(need).status !== "done")
        warnings.push(`${it.id} is in Now but needs ${need}, which is not done`);
    }
  }
  if (map.leads !== undefined) {
    if (typeof map.leads !== "object" || Array.isArray(map.leads)) errors.push("leads: must be an object keyed by lane");
    else for (const [k, v] of Object.entries(map.leads)) {
      if (!STATUSES.includes(k) || k === "done") errors.push(`leads.${k}: key must be one of ${STATUSES.slice(1).join(", ")}`);
      if (!isStr(v)) errors.push(`leads.${k}: must be text`);
    }
  }
  return { errors, warnings };
}

// ---------------------------------------------------------------- render

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Inline markup in card text: `code`, **bold**, ~~struck~~, [label](url). Everything else is escaped.
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/~~([^~]+)~~/g, "<s>$1</s>")
    .replace(INLINE_LINK, (m, label, url) =>
      SAFE_URL.test(url) ? `<a href="${url}" target="_blank" rel="noopener">${label}</a>` : m);
}

const STYLE = `
  .wrap{font-family:var(--font-sans);color:var(--foreground);display:flex;flex-direction:column;gap:14px}
  .head{font-size:12px;color:var(--muted-foreground)}
  .lane{display:grid;grid-template-columns:96px 1fr;gap:12px;align-items:stretch}
  .lbl{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted-foreground);padding-top:14px}
  .row{display:flex;gap:10px;flex-wrap:wrap}
  .card{flex:1 1 180px;background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:12px 14px;border-left:4px solid var(--border)}
  .card h4{margin:0 0 4px;font-size:14px}
  .card .st{font-size:11px;font-weight:600;margin-bottom:6px;text-transform:uppercase}
  .card ul{margin:0;padding-left:16px;font-size:12.5px;line-height:1.45;color:var(--muted-foreground)}
  .done{border-left-color:var(--success)} .done .st{color:var(--success)}
  .now{border-left-color:var(--warning)} .now .st{color:var(--warning)}
  .next{border-left-color:var(--info)} .next .st{color:var(--info)}
  .later{border-left-color:var(--chart-4)} .later .st{color:var(--chart-4)}
  .open{border-left-style:dashed} .open .st{color:var(--muted-foreground)}
  .lane-done .card{flex:1 1 150px;padding:9px 12px} .lane-done .card ul{font-size:12px}
  .dep,.src{font-size:11.5px;font-family:var(--font-mono);color:var(--muted-foreground);margin-top:6px}
  .cmd{margin-top:8px;font-size:12px;color:var(--foreground)}
  .cmd code{background:var(--muted);padding:2px 6px;border-radius:4px}
  .arrow{text-align:center;color:var(--muted-foreground);font-size:12px;margin:-6px 0}
  details.more{margin-top:8px;font-size:12px}
  details.more summary{cursor:pointer;color:var(--info);user-select:none}
  details.more h5{margin:8px 0 2px;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted-foreground)}
  details.more ul,details.more ol{margin:0;padding-left:18px;font-size:12px;line-height:1.45;color:var(--foreground)}
  .card a{color:var(--info)}
  .tools button{font:inherit;font-size:12px;background:var(--muted);color:var(--foreground);border:1px solid var(--border);border-radius:4px;padding:2px 8px;cursor:pointer}
  code{font-family:var(--font-mono);font-size:11.5px}
`;

// Fallbacks so the page reads in a plain browser too; a themed host (T3) supplies the variables.
const FALLBACK = {
  "font-sans": "system-ui,sans-serif", "font-mono": "ui-monospace,Consolas,monospace",
  foreground: "#1f2328", "muted-foreground": "#656d76", card: "#ffffff", border: "#d0d7de",
  radius: "8px", muted: "#f0f2f4", success: "#1a7f37", warning: "#bf8700", info: "#0969da", "chart-4": "#8250df",
};
const THEMED_STYLE = STYLE.replace(/var\(--([\w-]+)\)/g, (m, n) => (n in FALLBACK ? `var(--${n}, ${FALLBACK[n]})` : m));

function renderCard(it, byId) {
  const parts = [`<div class="card ${it.status}"><h4>${inline(it.id)} · ${inline(it.title)}</h4>`,
    `<div class="st">${inline(it.state)}</div>`];
  if (it.points.length) parts.push(`<ul>${it.points.map((p) => `<li>${inline(p)}</li>`).join("")}</ul>`);
  if (it.command) parts.push(`<div class="cmd">▶ <code>${esc(it.command)}</code></div>`);
  if (it.needs && it.needs.length) {
    const deps = it.needs.map((n) => `${esc(n)}${byId.get(n).status === "done" ? " ✓" : ""}`).join(" · ");
    parts.push(`<div class="dep">needs: ${deps}</div>`);
  }
  if (it.details) parts.push(renderDetails(it.details));
  parts.push("</div>");
  return parts.join("");
}

const DETAIL_TITLES = { history: "History", tickets: "Tickets", guide: "Step by step" };

// The unfoldable part of a card: a native <details>, so it opens without script.
function renderDetails(d) {
  const out = [];
  for (const k of DETAIL_LISTS) {
    if (!d[k] || !d[k].length) continue;
    const tag = k === "guide" ? "ol" : "ul";
    out.push(`<h5>${DETAIL_TITLES[k]}</h5><${tag}>${d[k].map((x) => `<li>${inline(x)}</li>`).join("")}</${tag}>`);
  }
  if (d.links && d.links.length)
    out.push(`<h5>Links</h5><ul>${d.links.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${inline(l.label)}</a></li>`).join("")}</ul>`);
  return out.length ? `<details class="more"><summary>more</summary>${out.join("")}</details>` : "";
}

const TOGGLE_SCRIPT = `<script>function wmToggle(b){var o=b.dataset.open!=="1";document.querySelectorAll("details.more").forEach(function(x){x.open=o});b.dataset.open=o?"1":"0";b.textContent=o?"collapse all":"expand all"}</script>`;

function render(map) {
  const byId = new Map(map.items.map((it) => [it.id, it]));
  const body = [`<div class="wrap">`, `<div class="head">${esc(map.project)} · work map · updated ${esc(map.updated)}</div>`];
  const hasDetails = map.items.some((it) => it.details && renderDetails(it.details));
  if (hasDetails) body.push(`<div class="tools"><button type="button" onclick="wmToggle(this)">expand all</button></div>`);
  let first = true;
  for (const lane of LANES) {
    const cards = map.items.filter((it) => it.status === lane.status);
    if (!cards.length) continue;
    const lead = map.leads && map.leads[lane.status];
    if (lead && !first) body.push(`<div class="arrow">▼ ${inline(lead)}</div>`);
    body.push(`<div class="lane lane-${lane.status}"><div class="lbl">${lane.label}</div><div class="row">`);
    body.push(cards.map((c) => renderCard(c, byId)).join("\n"));
    body.push(`</div></div>`);
    first = false;
  }
  body.push(`</div>`);
  return `<!doctype html><html><head><meta charset="utf-8">\n<!-- Generated by work-map.js render from .work/work-map.json. Do not edit. -->\n<style>${THEMED_STYLE}</style>\n</head><body>\n${body.join("\n")}\n${hasDetails ? TOGGLE_SCRIPT + "\n" : ""}</body></html>\n`;
}

// ---------------------------------------------------------------- main

function main(argv) {
  const { cmd, opts } = parseArgs(argv);
  const root = repoRoot(path.resolve(opts.repo || process.cwd()));
  if (cmd === "gather") {
    const g = gather(root);
    for (const w of g.warnings) process.stderr.write(`⚠️ ${w}\n`);
    process.stdout.write(opts.json ? JSON.stringify(g, null, 2) + "\n" : printGather(g) + "\n");
    return 0;
  }
  const map = readMap(root);
  const { errors, warnings } = validate(map);
  for (const w of warnings) process.stderr.write(`⚠️ ${w}\n`);
  if (cmd === "check") {
    if (opts.json) process.stdout.write(JSON.stringify({ ok: !errors.length, errors, warnings }, null, 2) + "\n");
    if (errors.length) throw new Refusal(`${DATA_FILE} has ${errors.length} error(s):\n  ${errors.join("\n  ")}`);
    if (!opts.json) process.stdout.write(`${DATA_FILE}: ok (${map.items.length} items)\n`);
    return 0;
  }
  if (errors.length) throw new Refusal(`${DATA_FILE} has ${errors.length} error(s), nothing rendered:\n  ${errors.join("\n  ")}`);
  const out = path.resolve(root, opts.out || HTML_FILE);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, render(map));
  process.stdout.write(`wrote ${out}\n`);
  return 0;
}

if (require.main === module) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`usage: ${e.message}\n`);
      process.exitCode = 2;
    } else if (e instanceof Refusal) {
      process.stderr.write(`❌ ${e.message}\n`);
      process.exitCode = 1;
    } else throw e;
  }
}

module.exports = { validate, render, gather, frontmatter, sectionLead };
