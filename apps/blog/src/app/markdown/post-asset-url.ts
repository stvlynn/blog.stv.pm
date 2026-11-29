import type { VFile } from 'vfile';
import { basename, dirname } from 'node:path';
import { blogBasePath, postsBasePath } from '../../shared/config/site';

/** Slug of the post a markdown file belongs to (`content/posts/<slug>/index.md`). */
export function postSlugOf(file: VFile): string | undefined {
  const path = file.path;
  if (!path || basename(path) !== 'index.md') return undefined;
  return basename(dirname(path));
}

/** Maps a post-relative asset path (`./demo.html`) to its public URL. */
export function resolvePostAsset(src: string, file: VFile): string {
  if (!src.startsWith('./')) return src;
  const slug = postSlugOf(file);
  if (!slug) file.fail(`relative asset ${src} outside a post folder`);
  return `${blogBasePath}${postsBasePath}/${slug}/${src.slice(2)}`;
}
