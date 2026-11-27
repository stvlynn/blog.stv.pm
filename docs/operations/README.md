# Operations

## Documents

- [`local-dev.md`](local-dev.md) — run and check the site locally.
- [`deployment.md`](deployment.md) — Cloudflare Worker deployment.
- [`notion-export.md`](notion-export.md) — how content was exported from Notion, and how to bring more over.

## Environment

- Node.js 24 (`.nvmrc`; Astro 7 needs ≥ 22.23.4) and pnpm 9 (`packageManager` in `package.json`).
- No environment variables, services or secrets.

## Commands

Run from the repository root (each forwards to `frontend/`):

```sh
make install     # pnpm --dir frontend install
make dev         # install if needed, stop a server already on port 4321, then start it
make check       # astro check: TypeScript, Astro components, content schemas
make build       # static site in frontend/dist
make preview     # serve frontend/dist
make normalize   # convert Notion markup left in content/
```
