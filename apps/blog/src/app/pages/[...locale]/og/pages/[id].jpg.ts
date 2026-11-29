import type { APIContext } from 'astro';
import { pageCard, renderOgImage } from '@app/og';
import { getInfoPages, type InfoPage } from '@entities/info-page';
import { localeParams, type Locale } from '@shared/i18n';

export async function getStaticPaths() {
  const pages = await getInfoPages();
  return localeParams().flatMap(({ params, props }) =>
    pages.map((page) => ({ params: { ...params, id: page.id }, props: { ...props, page } })),
  );
}

export async function GET({ props }: APIContext) {
  const { locale, page } = props as { locale: Locale; page: InfoPage };
  const image = await renderOgImage(pageCard(page, locale));
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
}
