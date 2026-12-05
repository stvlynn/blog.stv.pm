# Architecture

```text
content/       ─────► Astro collections ──► apps/blog (routes, shell, blog UI) ──► dist/ ──► stv-site Worker
apps/home/     ──────────────────────────► React homepage and photo snapshot
packages/design/ ────────────────────────► Shared typography, colors, motion and material tokens
```

The Astro application owns the shared document shell and all routes. `@stv/home` is a workspace package of React views, locale dictionaries, snapshot tooling, and the GitHub adapter for the notes and stories (read in the browser, expired by a scheduled job). The build itself makes no GitHub request. The Astro homepage route reads the same posts collection as the blog and passes serializable data into the React component. The photo updater writes a checked-in snapshot separately from the site build.

- [Homepage source and runtime](home.md)
- [Blog content model and routes](blog.md)
- [Cloudflare configuration](../operations/deployment.md)
- [Quality gates](../quality/testing.md)
