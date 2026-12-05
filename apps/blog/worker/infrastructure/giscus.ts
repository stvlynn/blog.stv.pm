/**
 * giscus's own API at giscus.app. It answers browsers only from its own
 * origin, so the site reaches it through the Worker. The same endpoints the
 * giscus widget calls: reading a discussion (with the giscus app's token
 * when no reader token is given), trading a reader's giscus session for
 * their GitHub token, and creating a post's discussion.
 */
const GISCUS = 'https://giscus.app';

export class GiscusError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface DiscussionComment {
  id: string;
  url: string;
  createdAt: string;
  bodyHTML: string;
  deletedAt: string | null;
  isMinimized: boolean;
  replyCount: number;
  author: { login: string; avatarUrl: string; url: string } | null;
}

interface DiscussionPage {
  discussion: {
    id: string;
    url: string;
    locked: boolean;
    pageInfo: { hasNextPage: boolean; endCursor: string };
    comments: DiscussionComment[];
  };
}

export interface DiscussionQuery {
  repo: string;
  category: string;
  term: string;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${GISCUS}${path}`, init);
  const body = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new GiscusError(response.status, body.error ?? `giscus answered ${response.status}`);
  return body;
}

const bearer = (token?: string): Record<string, string> => (token ? { Authorization: `Bearer ${token}` } : {});

/** Most pages of comments read for one post: GitHub serves at most 100 a page. */
const MAX_PAGES = 5;

/** A post's discussion with all its comments, or `undefined` before anyone has commented. */
export async function getDiscussion(query: DiscussionQuery, token?: string) {
  let after: string | undefined;
  let discussion: DiscussionPage['discussion'] | undefined;
  const comments: DiscussionComment[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams({ ...query, strict: 'true', number: '0', first: '100', ...(after ? { after } : {}) });
    let result: DiscussionPage;
    try {
      result = await call<DiscussionPage>(`/api/discussions?${params}`, { headers: bearer(token) });
    } catch (error) {
      if (error instanceof GiscusError && error.status === 404) return undefined;
      throw error;
    }
    discussion = result.discussion;
    comments.push(...result.discussion.comments);
    if (!result.discussion.pageInfo.hasNextPage) break;
    after = result.discussion.pageInfo.endCursor;
  }
  return discussion && { id: discussion.id, url: discussion.url, locked: discussion.locked, comments };
}

/** The reader's GitHub token behind a giscus session. */
export async function sessionToken(session: string): Promise<string> {
  const { token } = await call<{ token: string }>('/api/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session }),
  });
  return token;
}

export interface NewDiscussion {
  repositoryId: string;
  categoryId: string;
  title: string;
  body: string;
}

/** Creates a post's discussion the way the widget does; giscus adds its lookup hash. */
export async function createDiscussion(token: string, repo: string, input: NewDiscussion): Promise<string> {
  const { id } = await call<{ id: string }>('/api/discussions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...bearer(token) },
    body: JSON.stringify({ repo, input }),
  });
  return id;
}
