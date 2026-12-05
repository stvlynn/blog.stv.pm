# Deployment

The Astro build emits one static site in `apps/blog/dist`. Cloudflare Worker `stv-site` serves the whole site at `stv.pm`: Static Assets serve `dist/`, and a script (`apps/blog/worker/index.ts`) runs first on the paths `run_worker_first` lists in `apps/blog/wrangler.jsonc` (highlight cards, shared-highlight pages, the inline comments API; see [ADR 006](../decisions/006-highlight-worker.md)). The script needs no secrets or bindings beyond `ASSETS`. Drawing a card takes more CPU time than the Workers free plan allows per request. The legacy host `blog.stv.pm` is a proxied redirect in the same Cloudflare zone.

## Workers Builds

Configure the existing `stv-site` Worker in **Workers & Pages → stv-site → Settings → Builds**.

| Setting | Value |
| --- | --- |
| Git repository | `stvlynn/stv` |
| Production branch | `main` after merging the unified site |
| Root directory | `apps/blog` |
| Build command | `pnpm install --frozen-lockfile && pnpm build && pnpm test:build` |
| Deploy command | `pnpm deploy:worker` |
| Preview command | `pnpm exec wrangler versions upload` if using Version URLs |
| Build variables | `SKIP_DEPENDENCY_INSTALL=1`, `NODE_VERSION=24` |
| Build watch paths | `apps/blog/*`, `apps/home/*`, `packages/*`, `content/*`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.nvmrc` |

pnpm resolves the shared workspace and root lockfile from `apps/blog`. The homepage reads a versioned snapshot and the build needs no Unsplash secret. Dependency autoinstall is disabled because the build command already installs the workspace from the lockfile.

Manual deployment from an authenticated checkout is `pnpm build && pnpm test:build && pnpm deploy`. The deploy command uploads the existing output. Use `pnpm preview` to test the asset routing and headers with Wrangler first.

For the initial transition, see [migrating to stv.pm](site-migration.md). For routine rollbacks after migration, select a previous **unified** deployment in the Cloudflare dashboard. [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [Worker rollbacks](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
