# 001 — Astro static site with a markdown content folder

## Status

Accepted

## Context

The blog lived in Notion (rendered by NotionNext). The goals were: content owned in Git, two locales, HTML demos embedded in posts, and a carefully designed reading experience with rich transitions — without running a server.

## Decision

- Export Notion content once to markdown in `content/`, with assets beside each post.
- Build the site with Astro 7 (static output) in `frontend/` (now `apps/blog/`, see [ADR 004](004-monorepo.md)), organised with Feature-Sliced Design.
- Keep the `unified` markdown processor (`@astrojs/markdown-remark`) instead of Astro 7's default Sätteri, because the dialect relies on remark/rehype plugins (directives, math, figures).
- Use Astro's client router for view transitions; enhance in the browser only where the build cannot (theme, search, embed fitting, zoom).
- Style with the Sunbeam design system from AstraFoundry/design, vendored under its MIT license. Its colors were later replaced by Navy Ink ([ADR 002](002-navy-ink-palette.md)).
- Deploy to GitHub Pages with GitHub Actions.

## Alternatives considered

- **Keep Notion as the CMS** — no Git ownership, slow pages, and HTML embeds depend on Notion's hosting.
- **Next.js** — needs a server or static export workarounds for the same result; heavier client runtime.
- **Sätteri processor** — faster, but the custom plugins would have to be rewritten for its plugin API.

## Consequences

- Writing a post means editing markdown and committing; there is no editor UI.
- Post bodies are rendered once for both locales, so links between posts are localized in the browser.
- The first build optimizes every image and takes minutes; CI caches the results.
