import { localizePath, type Locale } from '@shared/i18n';

/**
 * Post bodies are rendered once and link to other posts by their
 * locale-independent path; this points those links at the reader's locale.
 */
export function localizeInternalLinks(root: ParentNode, locale: Locale): void {
  for (const link of root.querySelectorAll<HTMLAnchorElement>('a[data-internal]')) {
    link.setAttribute('href', localizePath(locale, link.getAttribute('href')!));
  }
}
