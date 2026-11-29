import type { Locale } from '@shared/i18n';

export const GISCUS_ORIGIN = 'https://giscus.app';

/** giscus's name for each of the site's locales. */
export const giscusLanguage: Record<Locale, string> = { zh: 'zh-CN', en: 'en' };

/** Site paths of the Sunbeam stylesheets giscus loads into its iframe. */
export const giscusThemePath = { light: '/blog/giscus/light.css', dark: '/blog/giscus/dark.css' } as const;

export type GiscusScheme = keyof typeof giscusThemePath;
