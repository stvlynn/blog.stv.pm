import { token } from '@app/styles/tokens';
import { site } from '@shared/config';
import { signatureArt } from '@shared/ui';

/**
 * What the Worker draws highlight cards with that only the build can read:
 * the light scheme's colors (link previews sit on surfaces the site does not
 * control, as with the other cards), the signature, and whose it is.
 */
const colors = ['background', 'foreground', 'muted-foreground', 'faint', 'border', 'signature-heart'] as const;

export function GET() {
  const kit = {
    colors: Object.fromEntries(colors.map((name) => [name, token('light', name)])),
    signature: signatureArt,
    author: site.author,
    host: new URL(site.url).host,
  };
  return new Response(JSON.stringify(kit), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
