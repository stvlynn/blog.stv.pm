/** GitHub's GraphQL API, called with the reader's own token. */
const GRAPHQL = 'https://api.github.com/graphql';

export class GitHubError extends Error {}

const ADD_COMMENT = `
  mutation($discussionId: ID!, $body: String!) {
    addDiscussionComment(input: { discussionId: $discussionId, body: $body }) {
      comment {
        id
        url
        createdAt
        bodyHTML
        author { login avatarUrl url }
      }
    }
  }`;

export interface AddedComment {
  id: string;
  url: string;
  createdAt: string;
  bodyHTML: string;
  author: { login: string; avatarUrl: string; url: string };
}

export async function addDiscussionComment(token: string, discussionId: string, body: string): Promise<AddedComment> {
  const response = await fetch(GRAPHQL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'stv-site' },
    body: JSON.stringify({ query: ADD_COMMENT, variables: { discussionId, body } }),
  });
  const result = (await response.json()) as {
    data?: { addDiscussionComment: { comment: AddedComment } };
    errors?: Array<{ message: string }>;
    message?: string;
  };
  const comment = result.data?.addDiscussionComment.comment;
  if (!comment) throw new GitHubError(result.errors?.map(({ message }) => message).join('. ') ?? result.message ?? `GitHub answered ${response.status}`);
  return comment;
}
