# meterlab: rules for agents

meterlab reads a lab instrument on 64-bit Windows. The product is Windows only.

- Commit in small steps. Don't push unless the user asks.
- `crates/probe` is a 32-bit (i686) test helper; CI builds and tests it on i686.

## Where things live

| Path | What |
|---|---|
| `crates/core` | Parsing of instrument frames (portable) |
| `crates/win` | Windows serial-port access (`cfg(windows)`) |
| `crates/probe` | i686 test helper |
| `.github/workflows/ci.yml` | CI: everything on every push |
