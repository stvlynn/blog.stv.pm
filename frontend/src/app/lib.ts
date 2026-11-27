import { getPosts } from '@entities/post';

/** The year of the first post, which the footer counts from. */
export async function firstYear(): Promise<number> {
  const posts = await getPosts();
  return posts[posts.length - 1].data.date.getUTCFullYear();
}
