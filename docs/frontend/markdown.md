# Markdown dialect

Posts are CommonMark + GFM, with math and a few directives. The pipeline lives in `frontend/src/app/markdown/`.

## Frontmatter

```yaml
---
title: { zh: 标题, en: Title }
summary: { zh: 摘要, en: Summary }
date: 2026-08-07
topics: [agent-engineering, dev-practice]   # slugs from entities/topic
cover: ./cover.jpg                           # required, next to index.md
icon: 🛶                                     # optional
lang: zh                                     # language of the body
---
```

## Headings

Body headings start at `#`; the pipeline moves them one level down so the page title is the only `h1`.

## Images

`![caption](./image.png)` on its own line becomes a figure; non-empty alt text is the caption. Click to zoom.

## Embedded HTML

Put the document next to the post and embed it:

```md
::embed{src="./demo.html" title="Accessible name"}

:::embed{src="./demo.html"}
Caption, with **markdown**.
:::
```

Same-origin documents are scaled to fit the column (a demo designed on a 920px stage keeps its layout) and grow to their content's height. Remote pages work too: `::embed{src="https://…" ratio="16/9"}`.

Inline HTML can be embedded without a file:

````md
```html embed title="Bouncing ball"
<canvas></canvas><script>…</script>
```
````

A raw `<iframe>` in markdown is passed through unchanged.

## Other directives

| Syntax | Renders |
| --- | --- |
| `::bookmark{href="https://…"}` | link card; consecutive cards form a grid |
| `::video{src="./clip.mov"}` | native video |
| `:::callout{icon="🔥"}` … `:::` | aside |
| `::::columns` / `:::column{ratio="50"}` … `:::` / `::::` | side-by-side blocks |

Text such as `host:8080` stays text: unknown directives are restored verbatim.

## Code, math, diagrams

- Fenced code is highlighted by Shiki (light and dark themes).
- ` ```mermaid ` blocks render in the browser, themed from the current tokens.
- `$inline$` and `$$display$$` math renders with KaTeX.

## Links between posts

Write `/posts/<slug>`; the English page rewrites it to `/en/posts/<slug>/`.
