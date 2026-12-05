export {
  CONTEXT_LENGTH,
  HIGHLIGHT_PARAM,
  TEXT_BLOCK_ATTRIBUTE,
  TEXT_BLOCK_PROPERTY,
  TEXT_BLOCK_TAGS,
  parseAnchor,
  passageOf,
  postTextPath,
  quoteCardPath,
  serializeAnchor,
  truncate,
  type Anchor,
  type Passage,
  type Position,
  type PostText,
  type QuoteCardLayout,
} from './model/anchor';
export { COMMENT_QUOTE_LENGTH, COMMENT_TEXT_LENGTH, commentBody, highlightUrl, parseCommentHtml } from './model/comment';
export { NOTES_API_PATH, type Note, type NoteErrorCode } from './model/note';
export { anchorFromRange, rangeFromAnchor, unwrap, wrapRange } from './lib/dom';
