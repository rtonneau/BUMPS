// Tests for work-map.js. Run: node --test skills/work-map/tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync, execFileSync } = require("node:child_process");
const { validate, render } = require("../scripts/work-map");

const SCRIPT = path.join(__dirname, "..", "scripts", "work-map.js");

function sampleMap() {
  return {
    schema: 1,
    project: "Demo",
    updated: "2026-11-24",
    leads: { now: "small, no new code", next: "grill one of these" },
    items: [
      { id: "0", title: "Foundations", status: "done", state: "MERGED #1", points: ["Flat `papers/`"] },
      { id: "1", title: "Task stack", status: "done", state: "MERGED #2", points: [], needs: ["0"] },
      { id: "R", title: "Release", status: "now", state: "3 fragments", points: ["no tag yet"], command: "/gps release" },
      { id: "2", title: "Dashboard <web>", status: "next", state: "captured", points: ["**Rust** backend"], needs: ["0", "5"], command: "/idea promote library-dashboard" },
      { id: "5", title: "New sources", status: "later", state: "captured", points: ["~~old~~ new"] },
    ],
  };
}

function makeRepo(map) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "work-map-"));
  execFileSync("git", ["init", "-q"], { cwd: dir });
  fs.mkdirSync(path.join(dir, ".work", "idea"), { recursive: true });
  fs.mkdirSync(path.join(dir, ".work", "sessions", "2026-11-23__foundations"), { recursive: true });
  fs.mkdirSync(path.join(dir, ".work", "changelog"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".work", "idea", "dashboard.md"),
    "---\nstatus: captured\nscope: project\npromoted_to: null\n---\n\n## Problem\n\nStage 2: a local dashboard.\n\n## Changelog\n");
  fs.writeFileSync(path.join(dir, ".work", "idea", "foundations.md"),
    "---\nstatus: promoted\npromoted_to: Demo:2026-11-23__foundations\n---\n\n## Problem\n\nStage 0.\n");
  fs.writeFileSync(path.join(dir, ".work", "sessions", "2026-11-23__foundations", "INDEX.md"),
    "# Session\n\n**Status:** Complete\n\n## Tickets\n\n- ✅ 01 check — [spec](02-plan/tickets/01-check.md) · [log](03-implement/01-check/commit-log.md)\n- ⬜ 02 flatten — y\n\n## Branch & PR\n\n- **Branch:** `feat/foundations`\n- **Pull request:** https://github.com/o/r/pull/1\n");
  fs.writeFileSync(path.join(dir, ".work", "changelog", "2026-11-23__foundations.md"), "---\nbump: minor\n---\n- x\n");
  if (map) fs.writeFileSync(path.join(dir, ".work", "work-map.json"), JSON.stringify(map, null, 2));
  return dir;
}

function cli(dir, args) {
  return spawnSync(process.execPath, [SCRIPT, ...args, "--repo", dir], { encoding: "utf8" });
}

test("a valid map has no errors", () => {
  const { errors, warnings } = validate(sampleMap());
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
});

test("validate reports unknown needs, duplicate ids, bad status and bad leads", () => {
  const m = sampleMap();
  m.items.push({ id: "0", title: "dup", status: "done", state: "x", points: [] });
  m.items[3].needs = ["9"];
  m.items[4].status = "soon";
  m.leads.done = "x";
  const { errors } = validate(m);
  assert.ok(errors.some((e) => /duplicate id/.test(e)));
  assert.ok(errors.some((e) => /needs unknown id '9'/.test(e)));
  assert.ok(errors.some((e) => /status must be one of/.test(e)));
  assert.ok(errors.some((e) => /leads\.done/.test(e)));
});

test("validate warns when a Now item needs one that is not done", () => {
  const m = sampleMap();
  m.items[2].needs = ["5"];
  assert.ok(validate(m).warnings.some((w) => /R is in Now but needs 5/.test(w)));
});

test("validate warns when a Now or Next item has no command", () => {
  const m = sampleMap();
  delete m.items[3].command;
  const { errors, warnings } = validate(m);
  assert.deepEqual(errors, []);
  assert.ok(warnings.some((w) => /\(2\): in Next with no command or guide/.test(w)));
  m.items[3].details = { guide: ["run `make`"] };
  assert.deepEqual(validate(m).warnings, [], "a guide is enough to start the item");
});

test("validate checks details: lists of text, links with safe urls, known keys", () => {
  const m = sampleMap();
  m.items[0].details = { history: ["PR #1 merged"], links: [{ label: "PR #1", url: "https://x/pull/1" }, { label: "Idea", url: ".work/idea/a.md" }] };
  assert.deepEqual(validate(m).errors, []);
  m.items[0].details = { history: "x", links: [{ label: "bad", url: "javascript:alert(1)" }, { url: "a" }], notes: [] };
  const { errors } = validate(m);
  assert.ok(errors.some((e) => /details\.history must be a list/.test(e)));
  assert.ok(errors.some((e) => /links\[0\]\.url must be http/.test(e)));
  assert.ok(errors.some((e) => /links\[1\] needs label and url/.test(e)));
  assert.ok(errors.some((e) => /details\.notes: unknown key/.test(e)));
});

test("render unfolds details in a native <details> and adds expand all only when needed", () => {
  assert.ok(!render(sampleMap()).includes("<details"));
  assert.ok(!render(sampleMap()).includes("<script"));
  const m = sampleMap();
  m.items[2].details = { tickets: ["✅ 01 tag"], guide: ["`git tag v1`", "push"], links: [{ label: "PR <1>", url: "https://x/pull/1?a=1&b=2" }] };
  const html = render(m);
  assert.match(html, /<details class="more"><summary>more<\/summary><h5>Tickets<\/h5><ul><li>✅ 01 tag<\/li><\/ul><h5>Step by step<\/h5><ol><li><code>git tag v1<\/code><\/li><li>push<\/li><\/ol>/);
  assert.match(html, /<a href="https:\/\/x\/pull\/1\?a=1&amp;b=2" target="_blank" rel="noopener">PR &lt;1&gt;<\/a>/);
  assert.match(html, /onclick="wmToggle\(this\)">expand all/);
  assert.match(html, /<script>function wmToggle/);
});

test("inline [label](url) links render when safe; unsafe ones are refused by check and left as text", () => {
  const m = sampleMap();
  m.items[0].details = { tickets: ["✅ 01 a — [spec](sessions/s/02-plan/tickets/01-a.md) · [log](https://x/y?a=1&b=2)"] };
  assert.deepEqual(validate(m).errors, []);
  const html = render(m);
  assert.match(html, /<a href="sessions\/s\/02-plan\/tickets\/01-a.md" target="_blank" rel="noopener">spec<\/a>/);
  assert.match(html, /<a href="https:\/\/x\/y\?a=1&amp;b=2" target="_blank" rel="noopener">log<\/a>/);
  m.items[0].details.tickets = ["[x](javascript:alert(1))"];
  m.items[1].points = ["[y](data:text/html,hi)"];
  const { errors } = validate(m);
  assert.ok(errors.some((e) => /details\.tickets: link 'javascript:alert\(1' must be/.test(e)));
  assert.ok(errors.some((e) => /\(1\): points: links must be/.test(e)));
  assert.ok(!render(m).includes('href="javascript'));
});

test("render escapes HTML, applies inline markup, ticks done needs and orders lanes", () => {
  const html = render(sampleMap());
  assert.match(html, /Dashboard &lt;web&gt;/);
  assert.match(html, /<code>papers\/<\/code>/);
  assert.match(html, /<b>Rust<\/b>/);
  assert.match(html, /<s>old<\/s>/);
  assert.match(html, /needs: 0 ✓ · 5<\/div>/);
  assert.match(html, /▼ small, no new code/);
  assert.match(html, /<div class="cmd">▶ <code>\/idea promote library-dashboard<\/code><\/div>/);
  const order = ["lane-done", "lane-now", "lane-next", "lane-later"].map((c) => html.indexOf(c));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(!html.includes("lane-open"), "an empty lane is not drawn");
});

test("render is deterministic", () => {
  assert.equal(render(sampleMap()), render(sampleMap()));
});

test("cli render writes .work/work-map.html; a broken map refuses with exit 1", () => {
  const dir = makeRepo(sampleMap());
  const ok = cli(dir, ["render"]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.ok(fs.existsSync(path.join(dir, ".work", "work-map.html")));

  const bad = sampleMap();
  bad.items[0].needs = ["nope"];
  fs.writeFileSync(path.join(dir, ".work", "work-map.json"), JSON.stringify(bad));
  const r = cli(dir, ["render"]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /❌ .*needs unknown id 'nope'/s);
});

test("cli check without a map refuses; unknown option is a usage error", () => {
  const dir = makeRepo(null);
  assert.equal(cli(dir, ["check"]).status, 1);
  assert.equal(cli(dir, ["check", "--nope"]).status, 2);
});

test("cli gather lists Ideas, sessions and fragments", () => {
  const dir = makeRepo(null);
  const r = cli(dir, ["gather", "--json"]);
  assert.equal(r.status, 0, r.stderr);
  const g = JSON.parse(r.stdout);
  assert.equal(g.map, null);
  assert.deepEqual(g.ideas.map((i) => [i.slug, i.status, i.promoted_to]), [
    ["dashboard", "captured", null],
    ["foundations", "promoted", "Demo:2026-11-23__foundations"],
  ]);
  assert.equal(g.ideas[0].problem, "Stage 2: a local dashboard.");
  assert.equal(g.ideas[0].start, "/idea promote dashboard");
  assert.equal(g.ideas[1].start, null);
  const S = "sessions/2026-11-23__foundations";
  assert.deepEqual(g.sessions, [{ id: "2026-11-23__foundations", index: `${S}/INDEX.md`, status: "Complete", branch: "feat/foundations", pr: 1,
    tickets: { total: 2, done: 1, list: [
      { mark: "✅", num: "01", name: "check",
        links: [{ label: "spec", url: `${S}/02-plan/tickets/01-check.md` }, { label: "log", url: `${S}/03-implement/01-check/commit-log.md` }],
        line: `✅ 01 check — [spec](${S}/02-plan/tickets/01-check.md) · [log](${S}/03-implement/01-check/commit-log.md)` },
      { mark: "⬜", num: "02", name: "flatten", links: [], line: "⬜ 02 flatten — y" }] } }]);
  const text = cli(dir, ["gather"]).stdout;
  assert.ok(text.includes(`    ✅ 01 check — [spec](${S}/02-plan/tickets/01-check.md)`), "the printed ticket line is ready to paste into details.tickets");
  assert.equal(g.last_tag, null);
  assert.equal(g.fragments_since_tag.length, 1);
});
