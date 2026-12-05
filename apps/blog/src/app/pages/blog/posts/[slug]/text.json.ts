import type { APIContext } from 'astro';
import { fromHtml } from 'hast-util-from-html';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { getPosts, type Post } from '@entities/post';
import { TEXT_BLOCK_PROPERTY, type PostText } from '@entities/highlight';

/**
 * A post's text blocks, which the Worker reads to turn a highlight's anchor
 * back into words: for the shared link's card and an inline comment's quote.
 * Read from the rendered HTML the page is built from, so each block's text
 * is what the browser counts offsets in.
 */
export async function getStaticPaths() {
  return (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export function GET({ props }: APIContext) {
  const { post } = props as { post: Post };
  if (!post.rendered) throw new Error(`text.json: post "${post.id}" has no rendered HTML`);
  const blocks: string[] = [];
  visit(fromHtml(post.rendered.html, { fragment: true }), 'element', (node) => {
    const index = node.properties[TEXT_BLOCK_PROPERTY];
    if (index !== undefined) blocks[Number(index)] = toString(node);
  });
  const text: PostText = { title: post.data.title, summary: post.data.summary, blocks };
  return new Response(JSON.stringify(text), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
