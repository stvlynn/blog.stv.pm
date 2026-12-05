/**
 * An inline comment is an ordinary comment in the post's giscus discussion.
 * It opens with the passage it is about, quoted for people reading the
 * thread under the post and linked back to the passage; at the end of that
 * line an empty link carries the passage for the site:
 *
 *     > [the quoted words](https://stv.pm/blog/posts/<id>/?hl=3.4-3.40)[](https://stv.pm/blog/posts/<id>/?hl=3.4-3.40)
 *
 *     What the reader wrote.
 *
 * The empty link is the comment's meta: GitHub keeps it in the rendered
 * HTML, which is all giscus returns, as an `<a>` with no text that no one
 * sees, while HTML comments, link definitions and `data-` attributes are
 * stripped. It sits in the quote's line, which the site writes, so nothing
 * the reader types can break it. Pure: the Worker writes and reads these.
 */
import { HIGHLIGHT_PARAM, parseAnchor, serializeAnchor, truncate, type Anchor } from './anchor';

/** Longest quote a comment repeats; longer passages are cut with an ellipsis. */
export const COMMENT_QUOTE_LENGTH = 280;
/** Longest comment a reader can leave beside a passage. */
export const COMMENT_TEXT_LENGTH = 2000;

/** The address of a post with a passage highlighted. */
export function highlightUrl(postUrl: string, anchor: Anchor): string {
  const url = new URL(postUrl);
  url.searchParams.set(HIGHLIGHT_PARAM, serializeAnchor(anchor));
  return url.href;
}

const escapeMarkdown = (text: string) => text.replace(/([\\`*_{}[\]()<>#+!|~])/g, '\\$1');

/** The markdown body of an inline comment. */
export function commentBody(quote: string, link: string, text: string): string {
  const line = truncate(quote.replace(/\s+/g, ' ').trim(), COMMENT_QUOTE_LENGTH);
  return `> [${escapeMarkdown(line)}](${link})[](${link})\n\n${text.trim()}`;
}

/** A link with no text, as GitHub renders `[](url)`. */
const EMPTY_LINK = /<a href="([^"]+)"[^>]*>\s*<\/a>/g;
/** The blockquote a comment opens with. */
const LEADING_QUOTE = /^\s*<blockquote>[\s\S]*?<\/blockquote>\s*/;

function passageLink(href: string, isPostUrl: (url: URL) => boolean): Anchor | undefined {
  let url: URL;
  try {
    url = new URL(href.replaceAll('&amp;', '&'));
  } catch {
    return undefined;
  }
  return isPostUrl(url) ? parseAnchor(url.searchParams.get(HIGHLIGHT_PARAM)) : undefined;
}

/**
 * The passage an inline comment is about and the HTML of what the reader
 * wrote, read from the comment's `bodyHTML`: the quote and the meta link are
 * left out, since the page shows the comment beside the passage itself.
 * `undefined` for a comment with no meta link to a passage of this post.
 */
export function parseCommentHtml(bodyHTML: string, isPostUrl: (url: URL) => boolean): { anchor: Anchor; html: string } | undefined {
  for (const meta of bodyHTML.matchAll(EMPTY_LINK)) {
    const anchor = passageLink(meta[1], isPostUrl);
    if (!anchor) continue;
    const quote = bodyHTML.match(LEADING_QUOTE);
    const html = quote?.[0].includes(meta[0]) ? bodyHTML.slice(quote[0].length) : bodyHTML.replace(meta[0], '');
    return { anchor, html: html.trim() };
  }
  return undefined;
}
