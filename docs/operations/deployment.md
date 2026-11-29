# Deployment

Each site is its own assets-only Cloudflare Worker, with its own custom domain, and no server runtime, bindings or runtime secrets: `stv-pm` serves stv.pm and `blog-stv-pm` serves blog.stv.pm. Both are connected to this one repository through Workers Builds (Cloudflare's monorepo setup: one Worker per app, each with its own root directory and build watch paths) and deploy independently on a push to `main` when their watch paths change.

## Workers Builds settings

| Setting | Homepage (`stv-pm`) | Blog (`blog-stv-pm`) |
| --- | --- | --- |
| Custom domain | `stv.pm` (Worker → Settings → Domains & Routes) | `blog.stv.pm` (`apps/blog/cloudflare.config.ts`) |
| Root directory | `apps/home` | `apps/blog` |
| Build command | `pnpm install --frozen-lockfile && pnpm build` | `pnpm install --frozen-lockfile && pnpm build` |
| Deploy command | `pnpm deploy:worker` (`wrangler deploy`) | `pnpm deploy:worker` (`cf deploy dist`) |
| Preview command | `pnpm exec wrangler versions upload` | — |
| Build watch paths (include) | `apps/home/*`, `content/posts/*`, `packages/*`, `pnpm-lock.yaml` | `apps/blog/*`, `content/*`, `packages/*`, `pnpm-lock.yaml` |
| Build secret | `UNSPLASH_ACCESS_KEY` | — |

- `pnpm install` run inside an app installs the whole workspace from the root lockfile, so the design package is there for either build.
- A new post triggers both Workers. They build in parallel from the same commit, so for the minute between the two deploys the homepage can link to a post the blog has not published yet.
- Workers Builds reads `packageManager` (pnpm 9) from the top-level `package.json`. It reads `.nvmrc` only from the root directory; the build image's default Node.js 24 matches the repository's `.nvmrc`. Set the `NODE_VERSION` build variable if that default ever moves.
- The Cloudflare GitHub App must be installed on this repository. After the repository is renamed, check that both Workers still point at it under **Settings → Builds**.

## Homepage (stv.pm)

- `apps/home/wrangler.jsonc` uploads `apps/home/frontend/out` as static assets to `stv-pm`, with `404-page` not-found handling. Its presence also stops Workers Builds from migrating the project to OpenNext automatically.
- `pnpm build` (`apps/home/scripts/build.mjs`) clears Next.js' persisted fetch cache, fetches the Unsplash photos, renders the three locales and exports HTML, CSS, JavaScript and metadata. `images.unoptimized: true` makes `next/image` reference the exported files directly, since static hosting has no `/_next/image` endpoint.
- The Unsplash key is only used while building and is not in the public assets. A failed fetch fails the build, and the previous deployment stays online.
- Content changes only when a new build is deployed. Visitors receive precompiled files; gallery images load from Unsplash's CDN.

Manual deploy, from the root: `UNSPLASH_ACCESS_KEY=… pnpm build:home && pnpm deploy:home`. `pnpm --filter @stv/home preview:worker` previews the export locally.

## Blog (blog.stv.pm)

- `apps/blog/cloudflare.config.ts` sets the name, asset routing (`auto-trailing-slash`, `404-page`) and the custom domain `blog.stv.pm`. Response headers come from `apps/blog/public/_headers` (CORS for the giscus theme and fonts).
- `cf` is a devDependency of `@stv/blog`, so local and Workers Builds deploys use the same release. The first local deploy needs `cf auth login` on an account that can edit the `stv.pm` zone.

Manual deploy, from the root: `pnpm build:blog && pnpm deploy:blog`. `pnpm deploy:blog` alone uploads the `apps/blog/dist` that already exists.

## Build token recovery

If a production build stops during initialization because its API token is invalid, open the Worker in Cloudflare and go to **Settings → Builds → API token**. Select or create a token owned by a current account member, then retry the failed build. Check the **Workers Builds** status on the commit to confirm the deployment.

## Rollback

Redeploy a previous commit from `main`, or promote a previous deployment in Cloudflare. Neither site has application state to migrate.
