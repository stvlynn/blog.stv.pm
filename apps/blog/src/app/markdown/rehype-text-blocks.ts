/**
 * Numbers the article's text blocks so a passage can be named by position:
 * a highlight is "block 12, character 4 to block 14, character 20"
 * (`entities/highlight`). A block is a leaf among the tags below: a list item
 * holding paragraphs is not one, its paragraphs are. Code, embedded frames
 * and drawings are left out; the browser adds controls to some of them,
 * which would shift the offsets.
 */
import type { Element, ElementContent, Root, RootContent } from 'hast';
import { TEXT_BLOCK_PROPERTY, TEXT_BLOCK_TAGS } from '../../entities/highlight/model/anchor';

const tags = new Set<string>(TEXT_BLOCK_TAGS);
const skipped = new Set(['pre', 'iframe', 'svg', 'template']);

function containsBlock(node: Element): boolean {
  return node.children.some((child) => child.type === 'element' && (tags.has(child.tagName) || containsBlock(child)));
}

export function rehypeTextBlocks() {
  return (tree: Root) => {
    let index = 0;
    const walk = (nodes: Array<RootContent | ElementContent>) => {
      for (const node of nodes) {
        if (node.type !== 'element' || skipped.has(node.tagName)) continue;
        if (tags.has(node.tagName) && !containsBlock(node)) {
          node.properties[TEXT_BLOCK_PROPERTY] = String(index++);
          continue;
        }
        walk(node.children);
      }
    };
    walk(tree.children);
  };
}
