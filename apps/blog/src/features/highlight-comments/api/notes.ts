import { NOTES_API_PATH, serializeAnchor, type Anchor, type Note, type NoteErrorCode } from '@entities/highlight';
import type { Locale } from '@shared/i18n';

interface Envelope<T> {
  success: boolean;
  data: T | null;
  error: { code: NoteErrorCode; message: string } | null;
}

/** The post's inline comments. */
export async function fetchNotes(postId: string): Promise<Note[]> {
  const response = await fetch(`${NOTES_API_PATH}?${new URLSearchParams({ post: postId })}`);
  const body = (await response.json()) as Envelope<{ notes: Note[] }>;
  if (!body.success || !body.data) throw new Error(`notes: ${body.error?.code ?? response.status}`);
  return body.data.notes;
}

export interface NewNote {
  postId: string;
  locale: Locale;
  anchor: Anchor;
  text: string;
  session: string;
}

/** Adds a comment on a passage as the signed-in reader. */
export async function postNote({ postId, locale, anchor, text, session }: NewNote): Promise<{ note: Note } | { error: NoteErrorCode }> {
  const response = await fetch(NOTES_API_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ post: postId, locale, anchor: serializeAnchor(anchor), text, session }),
  });
  const body = (await response.json()) as Envelope<{ note: Note }>;
  return body.success && body.data ? { note: body.data.note } : { error: body.error?.code ?? 'UPSTREAM_FAILED' };
}
