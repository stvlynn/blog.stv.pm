# Local Development

## Setup

```sh
nvm use            # Node 24
corepack enable    # pnpm 9
make install       # the whole workspace, from the root
```

## Blog

```sh
make dev-blog      # http://localhost:4321 (Chinese) and /en/ (English)
```

`make dev-blog` (`apps/blog/scripts/dev.sh`) installs the workspace when `apps/blog/node_modules/.bin/astro` is missing. It then stops a blog dev server already running, including whatever is listening on port 4321, and starts a new one.

The dev server reads `../../content` (allowed in `apps/blog/astro.config.ts` → `vite.server.fs.allow`) and serves embedded HTML and video from `/posts/<slug>/<file>` through the `post-assets` integration.

### Writing a post

1. Create `content/posts/<slug>/index.md` with the frontmatter in [`frontend/markdown.md`](../frontend/markdown.md).
2. Put `cover.jpg` or `cover.png` (16:10 works best; the file must be named `cover`) and any images, HTML demos or videos in the same folder.
3. `make check` validates the frontmatter against the schema in `apps/blog/src/app/content.config.ts`.

New topics need a slug in `apps/blog/src/entities/topic/model/topics.ts` and a name per locale in `apps/blog/src/shared/i18n/dictionaries/`.

The first build optimizes every image (a few minutes); later builds reuse `apps/blog/node_modules/.astro`.

## Homepage

```sh
cp apps/home/.env.example apps/home/frontend/.env.local   # set UNSPLASH_ACCESS_KEY
make dev-home      # http://localhost:3000, /ja, /zh
```

Next.js reads `.env.local` from `apps/home/frontend/`; exporting the variables in your shell works too.

### Homepage environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `UNSPLASH_ACCESS_KEY` | yes | Unsplash API access key (https://unsplash.com/oauth/applications). Missing → `ConfigurationError` and the page does not render. |
| `UNSPLASH_API_URL` | no | Unsplash API base. Defaults to `https://api.unsplash.com`. |
| `UNSPLASH_USERNAME` | no | Whose photos to show. Defaults to `stvlynn`. |
| `BLOG_POSTS_DIR` | no | Where the blog's posts are read from, relative to `apps/home`. Defaults to `../../content/posts`. |

`UNSPLASH_API_URL` exists to point the build at a local stub, for example when working offline or checking a design change without a key. A stub serves `GET /users/:username/photos` with Unsplash photo objects (`id`, `width`, `height`, `color`, `alt_description`, `urls.raw`, `links.html`); `urls.raw` can point at any image the stub serves.

Inside `apps/home`: `pnpm lint` (ESLint, including FSD/DDD import boundaries), `pnpm format` (Prettier with the Tailwind class sorter), `pnpm test` (Vitest).

## Quality gate

```sh
make check
make build-blog
```

UI changes also need a look in the browser at desktop and phone widths, in light and dark themes; for the homepage, build it against the stub above.

## Common issues

- **Blog: a change to a markdown plugin does not show up** — rendered bodies are cached. Delete `apps/blog/.astro/data-store.json` and `apps/blog/node_modules/.astro/data-store.json`, then restart.
- **Blog: images return 500 in dev** — the file is outside `vite.server.fs.allow`; content must stay under `content/`.
- **`Cannot apply unknown utility class`** — a blog component `<style>` uses `@apply` without `@reference` to `app/styles/global.css`.
- **Blog: a module `astro` needs at runtime is not found during build** (`cookie`, `clsx`) — pnpm does not hoist Astro's own dependencies into the prerender bundle's reach, so they are direct dependencies of `apps/blog/package.json`.
- **Homepage: `UNSPLASH_ACCESS_KEY is not set`** — the variable is not visible to `next`; see the homepage setup above.
- **`Could not load the "sharp" module`** (`libvips-cpp.so … cannot open`) after changing dependencies — reinstall from the lockfile: `rm -rf node_modules apps/*/node_modules packages/*/node_modules && pnpm install --frozen-lockfile`.
