/**
 * Marks links between posts so the article can localize them for the reader's
 * locale, and opens off-site links in a new tab.
 */
import type { Root } from 'hast';
import { visit } from 'unist-util-visit';
import { postsBasePath } from '../../shared/config/site';

export function rehypeInternalLinks() {
  return (tree: Root) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'a') return;
      const href = String(node.properties.href ?? '');
      if (href.startsWith(`${postsBasePath}/`)) {
        node.properties.href = href.endsWith('/') ? href : `${href}/`;
        node.properties.dataInternal = '';
      } else if (/^https?:\/\//.test(href)) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener'];
      }
    });
  };
}
