import type { Env } from '../env';
import {
  COMMENT_TEXT_LENGTH,
  commentBody,
  highlightUrl,
  isPostPage,
  parseCommentHtml,
  passageOf,
  postUrl,
  serializeAnchor,
  site,
  type Anchor,
  type Locale,
  type Note,
} from '../domain/highlight';
import { addDiscussionComment } from '../infrastructure/github';
import { createDiscussion, getDiscussion, sessionToken, type DiscussionComment } from '../infrastructure/giscus';
import { readPostText } from './post-text';

const discussionQuery = (id: string) => ({ repo: site.comments.repo, category: site.comments.category, term: id });

function toNote(id: string, comment: Pick<DiscussionComment, 'id' | 'url' | 'createdAt' | 'bodyHTML' | 'author'>, replies: number): Note | undefined {
  if (!comment.author) return undefined;
  const parsed = parseCommentHtml(comment.bodyHTML, (url) => isPostPage(url, id));
  return (
    parsed && {
      id: comment.id,
      url: comment.url,
      anchor: serializeAnchor(parsed.anchor),
      author: comment.author,
      createdAt: comment.createdAt,
      html: parsed.html,
      replies,
    }
  );
}

/** Inline comments on a post: those of its discussion that open with a passage of it. */
export async function listNotes(id: string): Promise<Note[]> {
  const discussion = await getDiscussion(discussionQuery(id));
  if (!discussion) return [];
  return discussion.comments
    .filter((comment) => !comment.deletedAt && !comment.isMinimized)
    .map((comment) => toNote(id, comment, comment.replyCount))
    .filter((note): note is Note => note !== undefined);
}

export type AddNoteError = 'POST_NOT_FOUND' | 'ANCHOR_STALE' | 'TEXT_INVALID' | 'DISCUSSION_LOCKED';

export interface AddNoteInput {
  id: string;
  locale: Locale;
  anchor: Anchor;
  text: string;
  /** The reader's giscus session, from the site's `localStorage`. */
  session: string;
}

/**
 * Adds a reader's comment on a passage to the post's discussion, as the
 * reader, creating the discussion first when the post has none yet (as the
 * giscus widget would on a first comment).
 */
export async function addNote(env: Env, origin: string, input: AddNoteInput): Promise<Note | AddNoteError> {
  const text = input.text.trim();
  if (!text || [...text].length > COMMENT_TEXT_LENGTH) return 'TEXT_INVALID';
  const post = await readPostText(env, origin, input.id);
  if (!post) return 'POST_NOT_FOUND';
  const passage = passageOf(post.blocks, input.anchor);
  if (!passage) return 'ANCHOR_STALE';

  const token = await sessionToken(input.session);
  const page = postUrl(input.locale, input.id);
  const existing = await getDiscussion(discussionQuery(input.id), token);
  if (existing?.locked) return 'DISCUSSION_LOCKED';
  const discussionId =
    existing?.id ??
    (await createDiscussion(token, site.comments.repo, {
      repositoryId: site.comments.repoId,
      categoryId: site.comments.categoryId,
      title: input.id,
      body: `# ${input.id}\n\n${post.summary[input.locale]}\n\n${page}`,
    }));

  const comment = await addDiscussionComment(token, discussionId, commentBody(passage.quote, highlightUrl(page, input.anchor), text));
  const note = toNote(input.id, comment, 0);
  if (!note) throw new Error('highlights: GitHub rendered the new comment without its quote');
  return note;
}
