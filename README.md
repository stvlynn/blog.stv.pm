# Steven Lynn's sites

One repository for both sites, on one design:

- [`apps/home`](apps/home) — the homepage, <https://stv.pm>. Next.js, static export.
- [`apps/blog`](apps/blog) — the blog, <https://blog.stv.pm>. Astro, static output.
- [`packages/design`](packages/design) — `@stv/design`: Navy Ink colors, Sunbeam's materials, the shared type, radii and motion.
- [`content/`](content) — the blog's posts (`posts/<slug>/index.md` with their images, covers and HTML demos) and pages.

```sh
make install       # the whole pnpm workspace
make dev-blog      # http://localhost:4321
make dev-home      # http://localhost:3000 (needs UNSPLASH_ACCESS_KEY)
make check
make build-blog
```

Writing a post: [`docs/frontend/markdown.md`](docs/frontend/markdown.md). Everything else: [`docs/`](docs/README.md).

Agents start with [`AGENTS.md`](AGENTS.md).

The Sunbeam files in `packages/design/src/sunbeam/` are © AstraFoundry, MIT License.
