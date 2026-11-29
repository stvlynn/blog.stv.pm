# Operations

## Documents

- [`local-dev.md`](local-dev.md) — run and check either site locally.
- [`deployment.md`](deployment.md) — the two Cloudflare Workers and their Workers Builds settings.
- [`notion-export.md`](notion-export.md) — how blog content was exported from Notion, and how to bring more over.

## Environment

- Node.js 24 (`.nvmrc`; Astro 7 needs ≥ 22.23.4) and pnpm 9 (`packageManager` in `package.json`). One workspace, one lockfile: install from the root.
- The homepage's build needs `UNSPLASH_ACCESS_KEY` (see [`local-dev.md`](local-dev.md#homepage-environment-variables)). The blog needs no variables, services or secrets.

## Commands

Run from the repository root:

```sh
make install     # pnpm install (the whole workspace)
make dev-blog    # blog on http://localhost:4321 (make dev does the same)
make dev-home    # homepage on http://localhost:3000
make check       # blog: astro check; homepage: typecheck, lint, test
make build-blog  # apps/blog/dist
make build-home  # apps/home/frontend/out (needs UNSPLASH_ACCESS_KEY)
make preview     # serve apps/blog/dist
make normalize   # convert Notion markup left in content/
```

The same tasks are root `package.json` scripts (`pnpm dev:blog`, `pnpm build:home`, `pnpm deploy:blog` …). Inside an app, its own scripts run with `pnpm --filter @stv/blog <script>` or `pnpm --filter @stv/home <script>`.
