# Notion export

The posts came from the Notion database "Steven Lynn's Blog" through the Notion MCP server. The export was a one-off; `content/` is now the source of truth.

## What was exported

- Every published post into `content/posts/<slug>/index.md` (slug = the Notion `slug` property), with English titles and summaries added in frontmatter.
- About, Projects and Friends into `content/pages/`. The "Experiment" page was skipped: it holds a third party's template content.
- Every file attachment and cover next to its post. `.notion-assets.tsv` in each post folder maps a Notion file id to the local file name, so a re-export resolves to the same files.

## Bringing over another post

1. Fetch the page with the Notion MCP `fetch` tool and write its markdown to `content/posts/<slug>/index.md` with the frontmatter from [`frontend/markdown.md`](../frontend/markdown.md).
2. Collect the `notion-file-block://…` references in the body and request signed URLs with `get-file-download-urls`. They expire after five minutes.
3. Download them, passing the shared credential parts once and one line per file:

   ```sh
   CRED=… DATE=… TOK=… apps/blog/scripts/notion/download-assets.sh content/posts/<slug> <<'LIST'
   <file id> <signature> <url-encoded name as in the S3 path>
   LIST
   ```

4. Run `make normalize`. It rewrites Notion tags (`<image>`, `<embed>`, `<bookmark>`, `<video>`, `<callout>`, `<columns>`, `<quote>`, colored spans) into the [markdown dialect](../frontend/markdown.md), resolves file references through `.notion-assets.tsv`, renames files with non-URL-safe names, and folds a gray caption paragraph into the media block above it. A Notion embed of a remote link becomes `::embed`, a Notion bookmark becomes `::bookmark`. It is idempotent.
5. `make check`.
