import type { APIContext } from 'astro';
import { renderOgImage, siteCard } from '@app/og';
import { localeFromParam, localeParams } from '@shared/i18n';

export const getStaticPaths = localeParams;

export async function GET({ params }: APIContext) {
  const image = await renderOgImage(siteCard(localeFromParam(params.locale)));
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
}
