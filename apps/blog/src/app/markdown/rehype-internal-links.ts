/**
 * Marks links between blog pages so the site can localize them for the reader's
 * locale, opens off-site links in a new tab, and prepends a cached site
 * favicon to inline external links.
 */
import type { Element, ElementContent, Root } from 'hast';
import { h } from 'hastscript';
import { toString } from 'hast-util-to-string';
import { SKIP, visit } from 'unist-util-visit';
import { postsBasePath } from '../../shared/config/site';
import { defaultLocale, localizePath } from '../../shared/i18n/locales';
import { siteFavicon } from './site-favicon';

function hasClass(node: Element, name: string): boolean {
  const value = node.properties.className;
  return Array.isArray(value) ? value.includes(name) : value === name;
}

function containsMedia(children: ElementContent[]): boolean {
  for (const child of children) {
    if (child.type !== 'element') continue;
    if (child.tagName === 'img' || child.tagName === 'svg' || child.tagName === 'picture') return true;
    if (containsMedia(child.children)) return true;
  }
  return false;
}

const postPage = new RegExp(`^${postsBasePath}/[^/]+/?$`);
const blogPage = /^\/(?:about|projects|friends|archive|topics(?:\/[^/]+)?)\/?$/;

export function rehypeInternalLinks() {
  return async (tree: Root) => {
    const external: Array<{ node: Element; href: string }> = [];

    visit(tree, 'element', (node) => {
      // Bookmarks and X embeds already render their own brand marks.
      if (hasClass(node, 'bookmark') || hasClass(node, 'x-post')) return SKIP;
      if (node.tagName !== 'a') return;

      const href = String(node.properties.href ?? '');
      const path = href.split(/[?#]/, 1)[0];
      if (postPage.test(path) || blogPage.test(path)) {
        const pagePath = path.endsWith('/') ? path : `${path}/`;
        const blogPath = `${pagePath}${href.slice(path.length)}`;
        node.properties.href = localizePath(defaultLocale, blogPath);
        node.properties.dataInternal = blogPath;
      } else if (path.startsWith(`${postsBasePath}/`)) {
        node.properties.href = localizePath(defaultLocale, href);
      } else if (/^https?:\/\//.test(href)) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener'];
        if (!containsMedia(node.children) && toString(node).trim().length > 0) {
          external.push({ node, href });
        }
      }
    });

    await Promise.all(
      external.map(async ({ node, href }) => {
        const icon = await siteFavicon(href);
        if (!icon) return;
        node.properties.dataFavicon = '';
        node.children.unshift(
          h('img', {
            className: ['link-favicon'],
            src: icon,
            width: 16,
            height: 16,
            alt: '',
            loading: 'lazy',
            decoding: 'async',
            ariaHidden: 'true',
          }),
        );
      }),
    );
  };
}
