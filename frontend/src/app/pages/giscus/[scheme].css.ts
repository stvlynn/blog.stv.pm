import type { APIContext } from 'astro';
import frauncesLatin from '@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2?url';
import frauncesRanges from '@fontsource-variable/fraunces/unicode.json';
import plexLatin from '@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2?url';
import plexRanges from '@fontsource-variable/ibm-plex-sans/unicode.json';
import cjk from '@app/styles/sunbeam/cjk.css?raw';
import { token, type Scheme } from '@app/styles/tokens';
import { giscusStylesheet, giscusThemePath, type GiscusScheme } from '@features/post-comments';

/**
 * The Sunbeam themes giscus loads at `giscusThemePath`. giscus fetches them
 * cross-origin, so they and the fonts they point at are served with CORS
 * (public/_headers).
 */
export function getStaticPaths() {
  return (Object.keys(giscusThemePath) as GiscusScheme[]).map((scheme) => ({ params: { scheme } }));
}

const fontFace = (family: string, url: URL, weights: string, ranges: string) =>
  `@font-face{font-family:${family};font-style:normal;font-display:swap;font-weight:${weights};src:url(${url}) format('woff2');unicode-range:${ranges}}`;

function siteStyles(scheme: Scheme, site: URL): string {
  const variables: Record<string, string> = {
    'font-sans': 'var(--font-stack-sans)',
    'font-display': 'var(--font-stack-display)',
    'focus-ring': `color-mix(in oklab, ${token(scheme, 'ring')} 40%, transparent)`,
    'card-shadow': token(scheme, 'shadow-1'),
  };
  for (const name of ['flat-face', 'flat-face-hover', 'flat-face-pressed', 'panel-edge', 'panel-face-from', 'panel-face-to', 'panel-highlight', 'panel-shadow']) {
    variables[name] = token(scheme, name);
  }
  return [
    fontFace(token(scheme, 'font-latin-display'), new URL(frauncesLatin, site), '100 900', frauncesRanges.latin),
    fontFace(token(scheme, 'font-latin-sans'), new URL(plexLatin, site), '100 700', plexRanges.latin),
    `:root{--font-latin-display:${token(scheme, 'font-latin-display')};--font-latin-sans:${token(scheme, 'font-latin-sans')}}`,
    cjk,
    `main{${Object.entries(variables).map(([name, value]) => `--sb-${name}:${value}`).join(';')}}`,
  ].join('\n');
}

export function GET({ params, site }: APIContext) {
  const scheme = params.scheme as GiscusScheme;
  return new Response(giscusStylesheet(scheme, siteStyles(scheme, site!)), { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
}
