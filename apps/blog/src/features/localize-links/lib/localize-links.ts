import { localizePath, type Locale } from '@shared/i18n';

/**
 * Markdown is rendered once and links to blog pages by their
 * locale-independent path; this points those links at the reader's locale.
 */
export function localizeInternalLinks(root: ParentNode, locale: Locale): void {
  for (const link of root.querySelectorAll<HTMLAnchorElement>('a[data-internal]')) {
    link.setAttribute('href', localizePath(locale, link.dataset.internal!));
  }
}
