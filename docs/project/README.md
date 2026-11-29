# Project

Steven Lynn's two sites, built from one repository on one design:

| Site | App | What it is |
| --- | --- | --- |
| <https://stv.pm> | [`apps/home`](../../apps/home) | The homepage: one page with a short introduction, work, the blog's latest posts, photos from Unsplash, a coffee-chat booking and a sign-off over the Pale Blue Dot. English, Japanese and Chinese. |
| <https://blog.stv.pm> | [`apps/blog`](../../apps/blog) | The blog: essays and notes written in markdown under [`content/`](../../content). Chinese and English. |

Both take their colors, type, materials and motion from [`packages/design`](../../packages/design) (`@stv/design`), so they read as one: Navy Ink colors, Sunbeam's raised and flat materials, Fraunces for display, IBM Plex Sans for text.

## Documents

- [`architecture.md`](architecture.md) — how the repository is laid out, what each part may depend on, and how the sites are built.
- [`blog.md`](blog.md) — the blog: content model, routing, module boundaries, cross-cutting concerns.
- [`home.md`](home.md) — the homepage: page contents, data flow, module boundaries, cross-cutting concerns.

## What it is not

- No servers at runtime. Both sites are static files on Cloudflare Workers Static Assets; the homepage reads Unsplash only while it builds.
- No database, user accounts or analytics. Blog comments live in this repository's GitHub Discussions through giscus.
- The `deploy/` folder is untouched template scaffolding.

## Technology stack

| Concern | Homepage (`apps/home`) | Blog (`apps/blog`) |
| --- | --- | --- |
| Framework | Next.js 16 App Router, static export, React 19, Motion | Astro 7, static output, client router with view transitions |
| Styling | Tailwind CSS 4 on `@stv/design` | Tailwind CSS 4 on `@stv/design` |
| Data | `content/posts/` frontmatter and the Unsplash API, at build time, through a DDD backend (`apps/home/backend`) | Markdown content collections from `content/` |
| Checks | ESLint (FSD/DDD boundaries), Prettier, `tsc`, Vitest | `astro check`, the build |
| Hosting | Cloudflare Worker `stv-pm` (`wrangler`) | Cloudflare Worker `blog-stv-pm` (`cf`) |

Shared: Node.js 24 (`.nvmrc`), one pnpm 9 workspace and lockfile.

## Boundaries

- Frontend code in both apps follows [Feature-Sliced Design](../frontend/README.md); where each app keeps its layers is in [`frontend/structure.md`](../frontend/structure.md).
- The homepage's backend follows [Domain-Driven Design](../backend/README.md).
- Design tokens and shared utilities live only in `@stv/design`; see [`frontend/design-system.md`](../frontend/design-system.md).
- Markdown authoring rules for the blog live in [`frontend/markdown.md`](../frontend/markdown.md).
