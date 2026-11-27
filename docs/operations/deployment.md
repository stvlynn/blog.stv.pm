# Deployment

## Target

- Cloudflare Worker `blog-stv-pm`, an assets-only Worker. `frontend/cloudflare.config.ts` sets the name, asset routing, and the custom domain `blog.stv.pm`. Response headers come from `frontend/public/_headers` (CORS for the giscus theme and fonts).
- A push to `main` builds and deploys through Workers Builds. The production build command is `pnpm install --frozen-lockfile && pnpm build`, and the deploy command is `pnpm exec cf deploy dist`, both from `frontend/`.

## One-time setup

1. `cf auth login` on an account that can edit the `stv.pm` zone.
2. `pnpm --dir frontend install`, then `pnpm --dir frontend build`.
3. `pnpm --dir frontend exec cf deploy dist` uploads `frontend/dist` and publishes `blog.stv.pm`.
4. Workers Builds watches `stvlynn/blog.stv.pm` on `main`. The Cloudflare GitHub App must be installed on that repository.

`cf` is a frontend devDependency so the local deploy and the Workers Builds deploy use the same release.

## Manual deploy

From the repository root, after `make build`:

```sh
pnpm --dir frontend exec cf deploy dist
```

This skips the Astro build and uploads the directory that already exists.

## Build token recovery

If a production build stops during initialization because its API token is invalid, open `blog-stv-pm` in Cloudflare and go to **Settings → Builds → API token**. Select or create a token owned by a current account member, then retry the failed build. Check the **Workers Builds: blog-stv-pm** status on the commit to confirm the deployment.

## Rollback

Redeploy a previous commit from `main`, or run `cf deploy dist` from a checkout of that commit. Workers Builds keeps the build log for each push.
