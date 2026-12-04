/**
 * Post-processing of markdown HTML:
 * - body headings move one level down, the page title is the only h1;
 * - a paragraph holding a single image becomes a figure, its alt text the caption;
 * - a paragraph holding several images (one per line, no blank line between)
 *   becomes a gallery: rows of images side by side at a shared height, each
 *   with its own caption.
 */
import type { Root, Element, ElementContent } from 'hast';
import type { VFile } from 'vfile';
import { dirname, resolve } from 'node:path';
import { h } from 'hastscript';
import sharp from 'sharp';
import { visit } from 'unist-util-visit';

/** Most images a gallery row holds before it wraps. */
const ROW_MAX = 3;

const isBlank = (node: ElementContent) =>
  (node.type === 'text' && !node.value.trim()) || (node.type === 'element' && node.tagName === 'br');

const isImage = (node: ElementContent | undefined): node is Element => node?.type === 'element' && node.tagName === 'img';

function caption(image: Element): Element[] {
  const text = String(image.properties.alt ?? '').trim();
  return text ? [h('figcaption', text)] : [];
}

/** Splits n images into rows of at most ROW_MAX, as even as possible (4 → 2 + 2, 5 → 3 + 2). */
function rowSizes(count: number): number[] {
  const rows = Math.ceil(count / ROW_MAX);
  const base = Math.floor(count / rows);
  return Array.from({ length: rows }, (_, row) => base + (row < count % rows ? 1 : 0));
}

/** Width over height of a post-relative image, read from the file. */
async function aspectRatio(image: Element, file: VFile): Promise<number> {
  const src = String(image.properties.src ?? '');
  if (!src.startsWith('./') || !file.path) file.fail(`gallery image ${src} must be a file next to the post`);
  const { width, height, orientation } = await sharp(resolve(dirname(file.path), src)).metadata();
  if (!width || !height) file.fail(`cannot read the size of gallery image ${src}`);
  return orientation && orientation >= 5 ? height / width : width / height;
}

async function gallery(images: Element[], file: VFile): Promise<Element> {
  const ratios = await Promise.all(images.map((image) => aspectRatio(image, file)));
  const rows: Element[] = [];
  let start = 0;
  for (const size of rowSizes(images.length)) {
    const items = images.slice(start, start + size).map((image, offset) =>
      h('figure', { className: ['gallery-item'], style: `--ratio:${ratios[start + offset].toFixed(4)}` }, [image, ...caption(image)]));
    rows.push(h('div', { className: ['gallery-row'] }, items));
    start += size;
  }
  return h('div', { className: ['gallery'] }, rows);
}

export function rehypeFigures() {
  return async (tree: Root, file: VFile) => {
    const galleries: { parent: Element | Root; index: number; images: Element[] }[] = [];
    visit(tree, 'element', (node, index, parent) => {
      const level = /^h([1-6])$/.exec(node.tagName);
      if (level) {
        node.tagName = `h${Math.min(Number(level[1]) + 1, 6)}`;
        return;
      }
      if (node.tagName !== 'p' || !parent || index === undefined) return;
      const content = node.children.filter((child) => !isBlank(child));
      if (!content.length || !content.every(isImage)) return;
      if (content.length === 1) {
        parent.children[index] = h('figure', { className: ['figure'] }, [content[0], ...caption(content[0])]);
        return;
      }
      galleries.push({ parent, index, images: content });
    });
    await Promise.all(galleries.map(async ({ parent, index, images }) => {
      parent.children[index] = await gallery(images, file);
    }));
  };
}
