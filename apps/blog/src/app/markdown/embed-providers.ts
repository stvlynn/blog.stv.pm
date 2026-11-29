/**
 * What a remote `::embed` URL turns into.
 *
 *   post    an X post, rendered from its data at build time
 *   player  a provider's own player page, in an iframe
 *   page    any other page, in a sandboxed iframe
 */
export type RemoteEmbed =
  | { kind: 'post'; id: string }
  | { kind: 'player'; src: string }
  | { kind: 'page'; src: string };

const bare = (host: string) => host.replace(/^(www|m|mobile)\./, '');

/** Seconds from `90`, `90s` or `1m30s`. */
function seconds(value: string | null): number {
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value);
  const match = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  return match ? Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0) : 0;
}

function youtube(url: URL, host: string): string | null {
  const id =
    host === 'youtu.be'
      ? url.pathname.slice(1)
      : url.pathname === '/watch'
        ? url.searchParams.get('v')
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
  if (!id || !/^[\w-]{6,}$/.test(id)) return null;
  const start = seconds(url.searchParams.get('t') ?? url.searchParams.get('start'));
  return `https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${start}` : ''}`;
}

function bilibili(url: URL): string | null {
  const id = url.pathname.match(/^\/video\/(BV[0-9A-Za-z]+)/)?.[1];
  if (!id) return null;
  const page = Number(url.searchParams.get('p') ?? 1);
  return `https://player.bilibili.com/player.html?bvid=${id}&p=${page}&autoplay=0`;
}

function vimeo(url: URL): string | null {
  const id = url.pathname.match(/^\/(\d+)/)?.[1];
  return id ? `https://player.vimeo.com/video/${id}?dnt=1` : null;
}

export function resolveRemoteEmbed(src: string): RemoteEmbed {
  const url = new URL(src);
  const host = bare(url.hostname);
  if (host === 'x.com' || host === 'twitter.com') {
    const id = url.pathname.match(/^\/[^/]+\/status(?:es)?\/(\d+)/)?.[1];
    if (id) return { kind: 'post', id };
  }
  const player =
    host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com'
      ? youtube(url, host)
      : host === 'bilibili.com'
        ? bilibili(url)
        : host === 'vimeo.com'
          ? vimeo(url)
          : null;
  return player ? { kind: 'player', src: player } : { kind: 'page', src };
}
