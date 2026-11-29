/**
 * An X post as static markup. Its data comes from X's public syndication
 * endpoint once, at build time; the post and its images are then kept in
 * `apps/blog/embeds/x` and `apps/blog/public/embeds/x`, so the page asks X for
 * nothing. Delete `<id>.json` to fetch a post again.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Element, ElementContent } from 'hast';
import { h } from 'hastscript';
import sharp, { type Sharp } from 'sharp';
import { siX } from 'simple-icons';
import { fetchBytes, queued } from './remote-fetch';

const FRONTEND = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const DATA_DIR = join(FRONTEND, 'embeds/x');
const MEDIA_DIR = join(FRONTEND, 'public/embeds/x');
const MEDIA_URL = '/embeds/x';
const JSON_LIMIT = 400_000;
const IMAGE_LIMIT = 6_000_000;
const MEDIA_WIDTH = 1120;
const AVATAR_SIZE = 96;

type Segment = { text: string; href?: string };

interface Media {
  src: string;
  width: number;
  height: number;
  alt: string;
  video: boolean;
}

export interface XPost {
  id: string;
  url: string;
  lang: string;
  createdAt: string;
  author: { name: string; handle: string; avatar: string | null };
  text: Segment[];
  media: Media[];
  quoted?: XPost;
}

/** The slice of the syndication payload this module reads. */
interface Indexed {
  indices: [number, number];
}
interface Payload {
  __typename?: string;
  id_str: string;
  lang?: string;
  created_at: string;
  text: string;
  display_text_range?: [number, number];
  user: { id_str: string; name: string; screen_name: string; profile_image_url_https?: string };
  entities?: {
    urls?: Array<Indexed & { expanded_url: string; display_url: string }>;
    user_mentions?: Array<Indexed & { screen_name: string }>;
    hashtags?: Array<Indexed & { text: string }>;
    symbols?: Array<Indexed & { text: string }>;
    media?: Indexed[];
  };
  mediaDetails?: Array<{
    type: 'photo' | 'video' | 'animated_gif';
    media_url_https: string;
    ext_alt_text?: string;
    original_info?: { width: number; height: number };
  }>;
  quoted_tweet?: Payload;
}

const jobs = new Map<string, Promise<XPost | null>>();

/** The post, or null when X does not serve it (deleted, protected, unreachable). */
export function loadXPost(id: string): Promise<XPost | null> {
  const running = jobs.get(id);
  if (running) return running;
  const job = queued(() => load(id));
  jobs.set(id, job);
  return job;
}

async function load(id: string): Promise<XPost | null> {
  const file = join(DATA_DIR, `${id}.json`);
  if (existsSync(file)) return JSON.parse(await readFile(file, 'utf8')) as XPost;
  // The endpoint wants a token derived from the id, as X's own embed script computes it.
  const token = ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
  const response = await fetchBytes(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=${token}`, 'application/json', JSON_LIMIT);
  if (!response) {
    console.warn(`x-post: ${id} could not be fetched`);
    return null;
  }
  const payload = JSON.parse(response.bytes.toString('utf8')) as Payload;
  if (payload.__typename !== 'Tweet') {
    console.warn(`x-post: ${id} is not available (${payload.__typename})`);
    return null;
  }
  const post = await toPost(payload);
  await mkdir(DATA_DIR, { recursive: true });
  await writeAtomic(file, Buffer.from(`${JSON.stringify(post, null, 2)}\n`));
  return post;
}

async function toPost(payload: Payload): Promise<XPost> {
  const { user } = payload;
  const media = await Promise.all((payload.mediaDetails ?? []).map((detail, index) => storeMedia(payload.id_str, index, detail)));
  return {
    id: payload.id_str,
    url: `https://x.com/${user.screen_name}/status/${payload.id_str}`,
    lang: payload.lang ?? 'und',
    createdAt: payload.created_at,
    author: { name: user.name, handle: user.screen_name, avatar: await storeAvatar(user) },
    text: segments(payload),
    media: media.filter((item): item is Media => item !== null),
    ...(payload.quoted_tweet ? { quoted: await toPost(payload.quoted_tweet) } : {}),
  };
}

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const decode = (text: string) => text.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity]);

/** The visible text as runs of plain text and links. Entity indices count code points. */
function segments(payload: Payload): Segment[] {
  const chars = Array.from(payload.text);
  const [from, to] = payload.display_text_range ?? [0, chars.length];
  const entities = payload.entities ?? {};
  const marks: Array<Indexed & { text?: string; href?: string }> = [
    ...(entities.urls ?? []).map((url) => ({ indices: url.indices, text: url.display_url, href: url.expanded_url })),
    ...(entities.user_mentions ?? []).map((mention) => ({ indices: mention.indices, href: `https://x.com/${mention.screen_name}` })),
    ...(entities.hashtags ?? []).map((tag) => ({ indices: tag.indices, href: `https://x.com/hashtag/${encodeURIComponent(tag.text)}` })),
    ...(entities.symbols ?? []).map((symbol) => ({ indices: symbol.indices, href: `https://x.com/search?q=${encodeURIComponent(`$${symbol.text}`)}` })),
    // A media link stands for the media shown below the text.
    ...(entities.media ?? []).map((media) => ({ indices: media.indices, text: '' })),
  ]
    .filter(({ indices }) => indices[0] >= from && indices[1] <= to)
    .sort((a, b) => a.indices[0] - b.indices[0]);

  const out: Segment[] = [];
  const plain = (start: number, end: number) => {
    const text = decode(chars.slice(start, end).join(''));
    if (text) out.push({ text });
  };
  let at = from;
  for (const { indices, text, href } of marks) {
    if (indices[0] < at) continue;
    plain(at, indices[0]);
    const label = text ?? decode(chars.slice(indices[0], indices[1]).join(''));
    if (label) out.push({ text: label, ...(href ? { href } : {}) });
    at = indices[1];
  }
  plain(at, to);
  const last = out.at(-1);
  if (last && !last.href) last.text = last.text.trimEnd();
  return out.filter(({ text }) => text);
}

async function storeAvatar(user: Payload['user']): Promise<string | null> {
  if (!user.profile_image_url_https) return null;
  const name = `avatar-${user.id_str}.webp`;
  const large = user.profile_image_url_https.replace(/_normal(\.\w+)$/, '_200x200$1');
  const stored = await storeImage(name, [large, user.profile_image_url_https], (image) => image.resize(AVATAR_SIZE, AVATAR_SIZE, { fit: 'cover' }));
  return stored ? stored.src : null;
}

async function storeMedia(id: string, index: number, detail: NonNullable<Payload['mediaDetails']>[number]): Promise<Media | null> {
  const stored = await storeImage(`${id}-${index + 1}.webp`, [detail.media_url_https], (image) => image.resize({ width: MEDIA_WIDTH, withoutEnlargement: true }));
  if (!stored) return null;
  return { ...stored, alt: detail.ext_alt_text ?? '', video: detail.type !== 'photo' };
}

async function storeImage(name: string, urls: string[], shape: (image: Sharp) => Sharp): Promise<{ src: string; width: number; height: number } | null> {
  for (const url of urls) {
    const response = await fetchBytes(url, 'image/*', IMAGE_LIMIT);
    if (!response) continue;
    try {
      const { data, info } = await shape(sharp(response.bytes).rotate()).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
      await mkdir(MEDIA_DIR, { recursive: true });
      await writeAtomic(join(MEDIA_DIR, name), data);
      return { src: `${MEDIA_URL}/${name}`, width: info.width, height: info.height };
    } catch {
      continue;
    }
  }
  console.warn(`x-post: image ${urls[0]} could not be stored`);
  return null;
}

async function writeAtomic(file: string, data: Buffer) {
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, data);
  await rename(temporary, file);
}

const external = { target: '_blank', rel: ['noopener'] };

const logo = () => h('svg', { viewBox: '0 0 24 24', ariaHidden: 'true', className: ['x-post-logo'] }, [h('path', { d: siX.path })]);

const playMark = () =>
  h('span', { className: ['x-post-play'], ariaHidden: 'true' }, [h('svg', { viewBox: '0 0 24 24' }, [h('path', { d: 'M8 5.5v13l11-6.5z' })])]);

function mediaElement(post: XPost): ElementContent[] {
  if (!post.media.length) return [];
  const items = post.media.map(({ src, width, height, alt, video }) => {
    const image = h('img', { src, width, height, alt, loading: 'lazy', decoding: 'async' });
    // A video plays on X; here it is its poster.
    return video
      ? h('a', { className: ['x-post-medium'], href: post.url, ariaLabel: post.url.replace('https://', ''), ...external }, [image, playMark()])
      : h('span', { className: ['x-post-medium'] }, [image]);
  });
  return [h('div', { className: ['x-post-media'], dataCount: Math.min(post.media.length, 4) }, items)];
}

function body(post: XPost, quoted: boolean): ElementContent[] {
  const { author } = post;
  const text = post.text.map(({ text, href }) => (href ? h('a', { href, ...external }, text) : { type: 'text' as const, value: text }));
  return [
    h('header', { className: ['x-post-head'] }, [
      ...(author.avatar ? [h('img', { className: ['x-post-avatar'], src: author.avatar, width: AVATAR_SIZE, height: AVATAR_SIZE, alt: '', loading: 'lazy' })] : []),
      h('span', { className: ['x-post-author'] }, [
        h('span', { className: ['x-post-name'] }, author.name),
        h('span', { className: ['x-post-handle'] }, `@${author.handle}`),
      ]),
      ...(quoted ? [] : [h('a', { className: ['x-post-source'], href: post.url, ariaLabel: siX.title, ...external }, [logo()])]),
    ]),
    ...(text.length ? [h('p', { className: ['x-post-text'], lang: post.lang === 'und' ? undefined : post.lang }, text)] : []),
    ...mediaElement(post),
  ];
}

/** `<article class="x-post">`: author, text, media, the post it quotes, and its date linking to X. */
export function xPostElement(post: XPost): Element {
  const date = post.createdAt.slice(0, 10);
  return h('article', { className: ['x-post'] }, [
    ...body(post, false),
    ...(post.quoted ? [h('div', { className: ['x-post-quoted'] }, body(post.quoted, true))] : []),
    h('footer', { className: ['x-post-foot'] }, [h('a', { href: post.url, ...external }, [h('time', { dateTime: post.createdAt }, date)])]),
  ]);
}
