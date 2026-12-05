import type { Env } from '../env';
import { highlightUrl, localeBase, passageOf, postUrl, quoteCardPath, serializeAnchor, site, truncate, type Anchor, type Locale } from '../domain/highlight';
import { CARD_LAYOUTS } from '../domain/quote-card';
import { sitePage } from '../infrastructure/assets';
import { readPostText } from './post-text';

/** Longest quote a link preview's description carries. */
const DESCRIPTION_LENGTH = 160;

/**
 * A post opened from a shared highlight: the same page, with link-preview
 * metadata for the passage, so a chat or a timeline shows its card instead
 * of the post's. The page finds and marks the passage itself.
 */
export async function sharePage(env: Env, request: Request, locale: Locale, id: string, anchor: Anchor): Promise<Response> {
  const origin = new URL(request.url).origin;
  const [page, text] = await Promise.all([sitePage(env, request), readPostText(env, origin, id)]);
  const passage = text && passageOf(text.blocks, anchor);
  if (!page.ok || !passage) return page;

  const quote = truncate(passage.quote.replace(/\s+/g, ' '), DESCRIPTION_LENGTH);
  const image = new URL(quoteCardPath(localeBase(locale), 'og', id, anchor), site.url).href;
  const content: Record<string, string> = {
    'og:image': image,
    'og:image:type': 'image/png',
    'og:image:width': String(CARD_LAYOUTS.og.width),
    'og:image:height': String(CARD_LAYOUTS.og.height),
    'og:image:alt': quote,
    'og:description': quote,
    'og:url': highlightUrl(postUrl(locale, id), anchor),
  };
  const rewritten = new HTMLRewriter()
    .on('meta[property]', {
      element(element) {
        const value = content[element.getAttribute('property') ?? ''];
        if (value !== undefined) element.setAttribute('content', value);
      },
    })
    .transform(page);
  const response = new Response(rewritten.body, rewritten);
  response.headers.set('Vary', 'Accept-Encoding');
  response.headers.set('X-Highlight', serializeAnchor(anchor));
  return response;
}
