import { getCollection } from 'astro:content';
import { byNewest, type Post } from '../model/post';

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort(byNewest);
}
