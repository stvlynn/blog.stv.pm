# @stv/home

The homepage, <https://stv.pm>: a short introduction, work, the blog's latest posts (read from `content/posts/`), photos from [Unsplash](https://unsplash.com/@stvlynn), a coffee-chat booking, links elsewhere, and a handwritten sign-off over the Pale Blue Dot. Next.js 16 (static export) with an FSD frontend (`frontend/`) and a DDD backend (`backend/`), styled with `@stv/design`.

From the repository root: `make dev-home`, `make build-home`, `pnpm deploy:home`. The build needs `UNSPLASH_ACCESS_KEY` (see `.env.example`).

Docs: [`docs/project/home.md`](../../docs/project/home.md), [`docs/frontend/structure.md`](../../docs/frontend/structure.md#homepage-appshome).
