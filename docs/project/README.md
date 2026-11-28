# Project

Steven Lynn's personal blog, served at <https://blog.stv.pm>.

## Documents

- [`architecture.md`](architecture.md) — how content becomes the site, module boundaries, and data flow.

## What it is

- A static site built from markdown in [`content/`](../../content) and deployed as a Cloudflare Worker.
- Two locales: Chinese (default, no URL prefix) and English (`/en/`). The interface, titles and summaries are translated; post bodies keep the language they were written in (`lang` in frontmatter).
- Content was exported once from the Notion database "Steven Lynn's Blog". The repository is now the source of truth; see [`operations/notion-export.md`](../operations/notion-export.md).

## What it is not

- No backend, database or user accounts. The `backend/` and `deploy/` folders are untouched template scaffolding.
- Comments live in GitHub Discussions through giscus, loaded only when a reader scrolls to them. No analytics.

## Technology stack

| Concern | Choice |
| --- | --- |
| Runtime | Node.js 24 (`.nvmrc`), pnpm 9 |
| Framework | Astro 7, static output, client router with view transitions |
| Styling | Tailwind CSS 4; Sunbeam's structure (vendored, MIT) with the Navy Ink palette shared with stv.pm |
| Markdown | `unified` processor: GFM, math (KaTeX), directives, Shiki, client-side Mermaid |
| Search | Build-time JSON index, ranked in the browser |
| Hosting | Cloudflare Worker (`cf deploy`), custom domain `blog.stv.pm`, built from GitHub by Workers Builds |

## Boundaries

- Frontend follows [Feature-Sliced Design](../frontend/README.md); the project-specific layout is in [`frontend/structure.md`](../frontend/structure.md).
- Markdown authoring rules live in [`frontend/markdown.md`](../frontend/markdown.md).
