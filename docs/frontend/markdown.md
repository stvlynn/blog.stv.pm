# Markdown dialect

Posts are CommonMark + GFM, with math and a few directives. The pipeline lives in `apps/blog/src/app/markdown/`.

## Frontmatter

```yaml
---
title: { zh: 标题, en: Title }
summary: { zh: 摘要, en: Summary }
date: 2026-08-07
topics: [agent-engineering, dev-practice]   # slugs from entities/topic
cover: ./cover.jpg                           # required, named cover.<ext>, next to index.md
icon: 🛶                                     # optional
lang: zh                                     # language of the body
detailsAltered: true                         # optional, default false: names or details changed
aiAssisted: true                             # optional, default false: body polished with AI
---
```

Every post ends with the license notice. `detailsAltered: true` adds a line saying names, organizations or details were anonymized or changed; `aiAssisted: true` adds one saying the text was polished with AI.

The cover file must be named `cover` (`cover.jpg`, `cover.png`, …): the Open Graph card reads it from that path, because Astro does not expose an imported image's source file. A post whose cover has another name fails the build.

## Headings

Body headings start at `#`; the pipeline moves them one level down so the page title is the only `h1`.

## Images

`![caption](./image.png)` on its own line becomes a figure; non-empty alt text is the caption. Click to zoom.

A single figure stays in the text column and is capped at about half the screen's height, so portrait photos do not fill the page; zoom shows it full size.

Images on consecutive lines, with no blank line between them, form a gallery: they sit side by side at one shared height, each with its own caption, uncropped. A row holds up to three images; more wrap into balanced rows (4 → 2 + 2, 5 → 3 + 2). Gallery images must be files next to the post, since the build reads their size.

```md
![Left caption](./a.jpg)
![Right caption](./b.jpg)
```

Chinese body text (`lang: zh`) is justified, so lines that break before a Latin word keep a straight right edge.

A quote (`> …`) of a single short paragraph, about one line on a phone (44 half-width units, a Chinese character counting two), is a pull quote: centered between an opening and a closing quotation mark, in the heading face, a size up and in full text color. Longer quotes stay left-aligned and muted.

## Embedded HTML

Put the document next to the post and embed it:

```md
::embed{src="./demo.html" title="Accessible name"}

:::embed{src="./demo.html"}
Caption, with **markdown**.
:::
```

Same-origin documents are scaled to fit the column (a demo designed on a 920px stage keeps its layout) and grow to their content's height.

## Embedded links

`::embed` with a remote URL embeds what the link points to. The same link in `::bookmark` stays a link card.

```md
::embed{src="https://x.com/<user>/status/<id>"}
::embed{src="https://www.youtube.com/watch?v=<id>"}
::embed{src="https://example.com/demo" ratio="4/3"}
```

| Link | Renders |
| --- | --- |
| X post (`x.com`, `twitter.com`) | the post as static markup: author, text, images, the post it quotes. A video is its poster and plays on X. |
| YouTube, Bilibili, Vimeo video | the provider's player in a lazy iframe; YouTube through `youtube-nocookie.com`, Vimeo with `dnt=1` |
| any other page | a lazy, sandboxed iframe at 16:9 unless `ratio` is set |

Rules the pipeline follows (`embed-providers.ts`, `x-post.ts`):

- **No third-party script.** Nothing from the provider loads until a player iframe scrolls into view; an X post loads nothing from X at all.
- **X posts are fetched once, at build time.** The post is stored in `apps/blog/embeds/x/<id>.json` and its images in `apps/blog/public/embeds/x/`; commit both. Delete the JSON to fetch the post again.
- **A post X no longer serves** (deleted, protected, or X unreachable with no stored copy) renders as a link card, and the build prints a warning.
- **To add a provider**, map its URLs to a player URL in `embed-providers.ts`. Only add providers whose player is made to be framed.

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
| `::bookmark{href="https://…"}` | link card with the site's favicon; consecutive cards form a grid |

The favicon is fetched from the linked site at build time and cached in `apps/blog/public/favicons/`. Delete a file there to fetch it again. A site that has no icon shows its initial instead.
| `::video{src="./clip.mov"}` | native video |
| `:::callout{icon="🔥"}` … `:::` | aside |
| `::::columns` / `:::column{ratio="50"}` … `:::` / `::::` | side-by-side blocks |

Text such as `host:8080` stays text: unknown directives are restored verbatim.

## Code, math, diagrams

- Fenced code is highlighted by Shiki (light and dark themes).
- Static architecture, loop, pyramid, matrix, and pipeline diagrams are authored as `<figure class="fig" id="fig-...">` HTML blocks using the figure kit (`apps/blog/src/app/styles/figures.css` and `.agents/skills/blog-figures/SKILL.md`), with no blank lines inside `<figure>`.
- ` ```mermaid ` blocks render in the browser, themed from the current tokens.
- `$inline$` and `$$display$$` math renders with KaTeX.

## Links between posts

Write `/posts/<slug>`; the site links to `/blog/posts/<slug>/` in Chinese and `/blog/en/posts/<slug>/` in English.
