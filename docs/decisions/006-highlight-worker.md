# 006: A Worker script for highlights

## Decision

The `stv-site` Worker gains a script (`apps/blog/worker/`) beside its static assets. It runs first only on `/blog/api/*`, the post pages and `/blog[/en]/og/quote/*` (`run_worker_first` in `wrangler.jsonc`); every other path is served straight from the assets. It answers what a static file cannot:

- **Highlight cards.** A shared passage previews as its own card, so the image is drawn on request (satori and resvg-wasm, fonts subset per request by Google Fonts) and kept in the data center's cache.
- **Link previews.** A post opened with `?hl=` gets its `og:` tags rewritten (HTMLRewriter) to point at that card; crawlers do not run scripts.
- **Inline comments.** giscus's API answers browsers only from giscus.app, so the Worker reads the post's discussion through it and posts a reader's comment as the reader: it trades the giscus session the site already stores for the reader's token and calls GitHub.

Inline comments reuse giscus's sign-in and its undocumented endpoints (`/api/discussions`, `/api/oauth/token`) rather than a GitHub App of our own: readers sign in once for both, and the repository needs no new secrets.

## Consequences

The site is no longer purely static; the Worker's requests count against the account's Workers usage, and drawing a card takes CPU time beyond the free plan's limit. If giscus changes those endpoints, inline comments stop working while the giscus thread keeps working. The Worker pins satori 0.32 (aliased `satori-worker`): later releases compile HarfBuzz from bytes at run time, which Workers forbid. The build keeps current satori.
