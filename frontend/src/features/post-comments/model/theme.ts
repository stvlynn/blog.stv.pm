import components from '../theme/components.css?raw';
import dark from '../theme/dark.css?raw';
import light from '../theme/light.css?raw';
import type { GiscusScheme } from './giscus';

const palettes: Record<GiscusScheme, string> = { light, dark };

/**
 * The stylesheet giscus loads into its iframe for a scheme. The iframe
 * cannot read the site's styles, so the caller passes in what the rules
 * build on: the fonts, the font stacks, and these `--sb-*` values from the
 * design tokens (the `main` element holds them):
 * `--sb-font-sans`, `--sb-font-display`, `--sb-flat-face`, `--sb-flat-face-hover`,
 * `--sb-flat-face-pressed`, `--sb-panel-edge`, `--sb-panel-face-from`,
 * `--sb-panel-face-to`, `--sb-panel-highlight`, `--sb-panel-shadow`,
 * `--sb-card-shadow`, `--sb-focus-ring`.
 */
export const giscusStylesheet = (scheme: GiscusScheme, siteStyles: string) => [siteStyles, palettes[scheme], components].join('\n');
