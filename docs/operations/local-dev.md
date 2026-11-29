# Local development

```sh
nvm use
corepack enable
make dev
```

Open `http://localhost:4321/` for the homepage, `/ja/` and `/zh/` for its translations, and `/blog/` or `/blog/en/` for the blog. Astro serves embedded HTML, PDF and video at `/blog/posts/<slug>/<file>`.

`make dev` installs workspace dependencies, stops the project's existing Astro dev server, and starts a fresh one. After installing, use `pnpm dev` to start Astro directly.

## Writing

1. Create `content/posts/<slug>/index.md` with the frontmatter in [the Markdown guide](../frontend/markdown.md).
2. Put `cover.jpg` or `cover.png`, and any images, HTML demos or videos, in the same directory.
3. Use `pnpm check` to validate the content schema. New topics require a slug in `apps/blog/src/entities/topic/model/topics.ts` and a name in both blog dictionaries.

The first build optimizes every image. Later builds reuse `apps/blog/node_modules/.astro`. If a Markdown plugin change appears stale, restart after removing the data-store cache under `apps/blog/.astro` and `apps/blog/node_modules/.astro`.

## Updating the gallery

Export `UNSPLASH_ACCESS_KEY` and run `pnpm refresh:photos`. Review and commit the resulting `apps/home/photos.json` with the update. The command validates every returned photo and replaces the snapshot only after a successful fetch. `UNSPLASH_USERNAME` and `UNSPLASH_API_URL` can point to another profile or a local test stub. Ordinary builds read the checked-in snapshot.

## Checking the build

```sh
pnpm check
pnpm build
pnpm test:build
pnpm preview
```

Use desktop and phone widths to check both surfaces and both themes when changing UI.
