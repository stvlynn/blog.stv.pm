/** A reader's comment beside a passage, as the API serves it and the page draws it. */
export interface Note {
  id: string;
  /** The comment on GitHub. */
  url: string;
  /** The passage, as `serializeAnchor` writes it. */
  anchor: string;
  author: { login: string; avatarUrl: string; url: string };
  createdAt: string;
  /** What the reader wrote, as GitHub rendered and sanitized it. */
  html: string;
  replies: number;
}

/** Where the inline comments API lives (the Worker, `worker/interfaces/http`). */
export const NOTES_API_PATH = '/blog/api/v1/highlights';

/** Why the API turned a new comment down, as its `error.code` says. */
export type NoteErrorCode = 'SESSION_INVALID' | 'ANCHOR_STALE' | 'DISCUSSION_LOCKED' | 'TEXT_INVALID' | 'POST_NOT_FOUND' | 'UPSTREAM_FAILED';
