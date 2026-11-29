/**
 * Post-processing of markdown HTML:
 * - body headings move one level down, the page title is the only h1;
 * - a paragraph holding a single image becomes a figure, its alt text the caption.
 */
import type { Root, Element } from 'hast';
import { h } from 'hastscript';
import { visit } from 'unist-util-visit';

const isBlank = (node: Root['children'][number]) => node.type === 'text' && !node.value.trim();

export function rehypeFigures() {
  return (tree: Root) => {
    visit(tree, 'element', (node, index, parent) => {
      const level = /^h([1-6])$/.exec(node.tagName);
      if (level) {
        node.tagName = `h${Math.min(Number(level[1]) + 1, 6)}`;
        return;
      }
      if (node.tagName !== 'p' || !parent || index === undefined) return;
      const content = node.children.filter((child) => !isBlank(child));
      const image = content[0] as Element | undefined;
      if (content.length !== 1 || image?.type !== 'element' || image.tagName !== 'img') return;
      const caption = String(image.properties.alt ?? '').trim();
      parent.children[index] = h('figure', { className: ['figure'] }, [image, ...(caption ? [h('figcaption', caption)] : [])]);
    });
  };
}
