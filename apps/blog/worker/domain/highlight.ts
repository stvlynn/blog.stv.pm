/**
 * The Worker's view of highlights. The rules are the browser's own
 * (`src/entities/highlight/model`, pure TypeScript), so an anchor means the
 * same passage on both sides.
 */
export {
  HIGHLIGHT_PARAM,
  parseAnchor,
  passageOf,
  postTextPath,
  quoteCardPath,
  serializeAnchor,
  truncate,
  type Anchor,
  type Passage,
  type PostText,
  type QuoteCardLayout,
} from '../../src/entities/highlight/model/anchor';
export { COMMENT_TEXT_LENGTH, commentBody, highlightUrl, parseCommentHtml } from '../../src/entities/highlight/model/comment';
import { blogBasePath, postsBasePath, site } from '../../src/shared/config/site';

export { site, blogBasePath };

export type Locale = 'zh' | 'en';

/** A post id as the site writes them; anything else is not a post. */
export const isPostId = (value: string) => /^[a-z0-9][a-z0-9-]{0,80}$/.test(value);

export const localeBase = (locale: Locale) => (locale === 'zh' ? blogBasePath : `${blogBasePath}/${locale}`);

/** The public address of a post in a locale. */
export const postUrl = (locale: Locale, id: string) => new URL(`${localeBase(locale)}${postsBasePath}/${id}/`, site.url).href;

/** Whether a URL is the post's page, in either locale. */
export function isPostPage(url: URL, id: string): boolean {
  if (url.host !== new URL(site.url).host) return false;
  return url.pathname === `${blogBasePath}${postsBasePath}/${id}/` || url.pathname === `${blogBasePath}/en${postsBasePath}/${id}/`;
}

export type { Note } from '../../src/entities/highlight/model/note';
export { NOTES_API_PATH } from '../../src/entities/highlight/model/note';
