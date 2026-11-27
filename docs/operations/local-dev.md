# Local Development

## Setup

```sh
nvm use            # Node 24
corepack enable    # pnpm 9
make install
make dev           # http://localhost:4321 (Chinese) and /en/ (English)
```

`make dev` installs frontend dependencies when `frontend/node_modules/.bin/astro` is missing. It then stops a dev server already running for this repo, including whatever is listening on port 4321, and starts a new one.

The dev server reads `../content` (allowed in `astro.config.ts` → `vite.server.fs.allow`) and serves embedded HTML and video from `/posts/<slug>/<file>` through the `post-assets` integration.

## Writing a post

1. Create `content/posts/<slug>/index.md` with the frontmatter in [`frontend/markdown.md`](../frontend/markdown.md).
2. Put `cover.jpg` or `cover.png` (16:10 works best; the file must be named `cover`) and any images, HTML demos or videos in the same folder.
3. `make check` validates the frontmatter against the schema in `frontend/src/app/content.config.ts`.

New topics need a slug in `frontend/src/entities/topic/model/topics.ts` and a name per locale in `frontend/src/shared/i18n/dictionaries/`.

## Quality gate

```sh
make check
make build
```

The first build optimizes every image (a few minutes); later builds reuse `frontend/node_modules/.astro`.

## Common issues

- **A change to a markdown plugin does not show up** — rendered bodies are cached. Delete `frontend/.astro/data-store.json` and `frontend/node_modules/.astro/data-store.json`, then restart.
- **Images return 500 in dev** — the file is outside `vite.server.fs.allow`; content must stay under `content/`.
- **`Cannot apply unknown utility class`** — a component `<style>` uses `@apply` without `@reference` to `app/styles/global.css`.
- **A module `astro` needs at runtime is not found during build** (`cookie`, `clsx`) — pnpm does not hoist Astro's own dependencies into the prerender bundle's reach, so they are direct dependencies of `frontend/package.json`.
