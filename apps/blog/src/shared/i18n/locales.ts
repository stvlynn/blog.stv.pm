import { blogBasePath } from '../config/site';

export const locales = ['zh', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'zh';

/** BCP 47 tags for `lang` attributes and date formatting. */
export const languageTags: Record<Locale, string> = { zh: 'zh-CN', en: 'en' };

/** Static paths for `[...locale]` routes: the default locale has no prefix. */
export function localeParams() {
  return locales.map((locale) => ({
    params: { locale: locale === defaultLocale ? undefined : locale },
    props: { locale },
  }));
}

export function isLocale(value: string | undefined): value is Locale {
  return (locales as readonly string[]).includes(value ?? '');
}

export function localeFromParam(param: string | undefined): Locale {
  if (param === undefined) return defaultLocale;
  if (!isLocale(param)) throw new Error(`Unknown locale "${param}"`);
  return param;
}

/** Builds the public URL path for a locale-independent blog route. */
export function localizePath(locale: Locale, path: string): string {
  const prefix = locale === defaultLocale ? blogBasePath : `${blogBasePath}/${locale}`;
  return `${prefix}${path}`;
}

/** The locale-independent part of a pathname. */
export function stripLocale(pathname: string): string {
  if (!pathname.startsWith(`${blogBasePath}/`)) return '/';
  const path = pathname.slice(blogBasePath.length);
  const [, first, ...rest] = path.split('/');
  return first === 'en' ? `/${rest.join('/')}` : path;
}

export function localeOfPath(pathname: string): Locale {
  const first = pathname.split('/')[2];
  return isLocale(first) ? first : defaultLocale;
}
