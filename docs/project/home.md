# Homepage

`apps/blog/src/app/pages/[...homeLocale].astro` generates English at `/`, Japanese at `/ja/` and Chinese at `/zh/`. The Astro route resolves metadata and published articles, then prerenders and hydrates `@stv/home` as a React island. Japanese links to the English blog edition.

`apps/home/frontend/src` retains the homepage components and dictionaries. The homepage uses the common document shell and design package. Its theme switch and the blog's theme switch share the `theme` preference on `stv.pm`. The homepage keeps its drawer, signature artwork, photo viewer, and Motion transitions. The Feishu scheduler script loads after React hydration.

The gallery images and attribution are read from `apps/home/photos.json`. The snapshot was initially taken from the live stv.pm homepage. The optional update command uses the Unsplash adapter to refresh the metadata. Photos are served directly by Unsplash's CDN, while the Pale Blue Dot and signature files are built locally. [Refresh procedure](../operations/local-dev.md#updating-the-gallery)
