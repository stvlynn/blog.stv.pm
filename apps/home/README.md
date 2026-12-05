# @stv/home

The React and Motion components for <https://stv.pm/>. Astro prerenders and hydrates them from `apps/blog`. The photo refresh script uses the Unsplash adapter under `backend/src`, while site builds read `photos.json`. See [local development](../../docs/operations/local-dev.md#updating-the-gallery). The avatar comes from GitHub's avatar host by login; notes and stories are GitHub issues read in the browser and closed by `pnpm expire:moments` once expired. See [the homepage](../../docs/project/home.md#notes-and-stories).
