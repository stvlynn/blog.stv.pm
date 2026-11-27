/**
 * Favicon for a bookmark, fetched once from the site and stored in
 * `public/favicons`. Later builds reuse the file; delete it to fetch again.
 * Returns the public URL, or null when the site has no icon.
 */
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { fetchBytes, queued } from './remote-fetch';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '../../../public/favicons');
const MISSES_FILE = join(dirname(fileURLToPath(import.meta.url)), '../../../.astro/favicon-misses.json');
const HTML_LIMIT = 300_000;
const ICON_LIMIT = 800_000;
const SIZE = 80;

const jobs = new Map<string, Promise<string | null>>();
const misses = loadMisses();

function loadMisses(): Set<string> {
  try {
    return new Set(JSON.parse(readFileSync(MISSES_FILE, 'utf8')) as string[]);
  } catch {
    return new Set();
  }
}

async function recordMiss(host: string): Promise<void> {
  if (misses.has(host)) return;
  misses.add(host);
  try {
    await mkdir(dirname(MISSES_FILE), { recursive: true });
    const temporary = `${MISSES_FILE}.${process.pid}.tmp`;
    await writeFile(temporary, JSON.stringify([...misses].sort(), null, 2));
    await rename(temporary, MISSES_FILE);
  } catch {
    // Non-fatal: the in-memory set still prevents duplicate work in this run.
  }
}

type Kind = 'png' | 'jpeg' | 'gif' | 'webp' | 'svg' | 'ico' | 'html';

function hostOf(pageUrl: string): string | null {
  try {
    const url = new URL(pageUrl);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    return /^[a-z0-9.-]+$/.test(host) && !host.includes('..') ? host : null;
  } catch {
    return null;
  }
}

function cached(host: string): string | null {
  return existsSync(join(DIR, `${host}.png`)) ? `/favicons/${host}.png` : null;
}

export function siteFavicon(pageUrl: string): Promise<string | null> {
  const host = hostOf(pageUrl);
  if (!host) return Promise.resolve(null);
  const found = cached(host);
  if (found) return Promise.resolve(found);
  if (misses.has(host)) return Promise.resolve(null);
  const running = jobs.get(host);
  if (running) return running;
  const job = queued(() => load(host, pageUrl));
  jobs.set(host, job);
  return job;
}

async function load(host: string, pageUrl: string): Promise<string | null> {
  const found = cached(host);
  if (found) return found;
  try {
    const image = await download(pageUrl);
    if (!image) {
      console.warn(`favicon: no icon for ${host}`);
      await recordMiss(host);
      return null;
    }
    await mkdir(DIR, { recursive: true });
    const target = join(DIR, `${host}.png`);
    const temporary = `${target}.${process.pid}.tmp`;
    await writeFile(temporary, image);
    await rename(temporary, target);
    return `/favicons/${host}.png`;
  } catch (error) {
    console.warn(`favicon: ${host}: ${error instanceof Error ? error.message : error}`);
    await recordMiss(host);
    return null;
  }
}

async function download(pageUrl: string): Promise<Buffer | null> {
  const page = await fetchPage(pageUrl);
  const base = page?.finalUrl ?? pageUrl;
  const candidates = page ? iconsIn(page.html, base) : [];
  const origin = new URL(base).origin;
  if (!candidates.includes(`${origin}/favicon.ico`)) candidates.push(`${origin}/favicon.ico`);
  for (const url of candidates.slice(0, 5)) {
    const bytes = await readIcon(url);
    if (!bytes) continue;
    const image = await rasterize(bytes);
    if (image) return image;
  }
  return null;
}

async function fetchPage(pageUrl: string): Promise<{ html: string; finalUrl: string } | null> {
  const page = await fetchBytes(pageUrl, 'text/html,application/xhtml+xml', HTML_LIMIT);
  return page ? { html: page.bytes.toString('utf8'), finalUrl: page.url } : null;
}

/** Icon URLs from `<link rel>`, best first. */
function iconsIn(html: string, base: string): string[] {
  const ranked: Array<{ url: string; score: number }> = [];
  for (const tag of html.matchAll(/<link\b[^>]*>/gi)) {
    const attr = attributes(tag[0]);
    const rel = (attr.rel ?? '').toLowerCase().split(/\s+/);
    const icon = rel.includes('icon') || rel.includes('apple-touch-icon') || rel.includes('apple-touch-icon-precomposed');
    if (!icon || !attr.href) continue;
    const url = resolveIconUrl(attr.href, base);
    if (!url) continue;
    ranked.push({ url, score: score(rel, attr.sizes ?? '', attr.type ?? '', url) });
  }
  ranked.sort((a, b) => b.score - a.score);
  return [...new Set(ranked.map(({ url }) => url))];
}

function score(rel: string[], sizes: string, type: string, url: string): number {
  const size = Math.max(0, ...[...sizes.matchAll(/\d+/g)].map((match) => Number(match[0])));
  let value = Math.min(size, 192) / 4;
  if (rel.includes('apple-touch-icon') || rel.includes('apple-touch-icon-precomposed')) value += 40;
  if (type.includes('png') || url.includes('.png')) value += 30;
  else if (type.includes('svg') || url.includes('.svg')) value += 24;
  else if (type.includes('webp') || url.includes('.webp')) value += 18;
  else if (type.includes('jpeg') || type.includes('jpg')) value += 10;
  return value;
}

function attributes(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const match of tag.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g)) {
    out[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return out;
}

function resolveIconUrl(href: string, base: string): string | null {
  if (href.startsWith('data:image/')) return href;
  try {
    const url = new URL(href, base);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

async function readIcon(url: string): Promise<Buffer | null> {
  if (url.startsWith('data:')) {
    const match = url.match(/^data:image\/[a-z0-9.+-]+;base64,([a-z0-9+/=\s]+)$/i);
    if (!match) return null;
    const bytes = Buffer.from(match[1], 'base64');
    return bytes.length > 0 && bytes.length <= ICON_LIMIT ? bytes : null;
  }
  return (await fetchBytes(url, 'image/png,image/svg+xml,image/webp,image/*,*/*;q=0.8', ICON_LIMIT))?.bytes ?? null;
}

function sniff(bytes: Buffer): Kind | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'jpeg';
  if (bytes.subarray(0, 3).toString() === 'GIF') return 'gif';
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP') return 'webp';
  if (bytes.length >= 4 && bytes[0] === 0 && bytes[1] === 0 && bytes[2] === 1 && bytes[3] === 0) return 'ico';
  const head = bytes.subarray(0, 300).toString('utf8').trimStart().toLowerCase();
  if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return 'svg';
  if (head.startsWith('<!doctype') || head.startsWith('<html') || head.startsWith('<head')) return 'html';
  return null;
}

interface RawImage {
  png: boolean;
  data: Buffer;
  width: number;
  height: number;
}

/** The largest frame of an ICO. PNG frames stay compressed; DIB frames are RGBA. */
function decodeIco(bytes: Buffer): RawImage | null {
  const count = bytes.readUInt16LE(4);
  let best: (RawImage & { score: number }) | null = null;
  for (let index = 0; index < count; index += 1) {
    const entry = 6 + index * 16;
    if (entry + 16 > bytes.length) break;
    const width = bytes[entry] || 256;
    const height = bytes[entry + 1] || 256;
    const size = bytes.readUInt32LE(entry + 8);
    const offset = bytes.readUInt32LE(entry + 12);
    if (offset + size > bytes.length) continue;
    const image = bytes.subarray(offset, offset + size);
    const png = image.length >= 8 && image[0] === 0x89 && image[1] === 0x50 && image[2] === 0x4e && image[3] === 0x47;
    const frame: RawImage | null = png ? { png: true, data: Buffer.from(image), width, height } : decodeDib(image);
    if (!frame) continue;
    const score = width * height + (png ? 1 : 0);
    if (!best || score > best.score) best = { ...frame, score };
  }
  return best;
}

function decodeDib(dib: Buffer): RawImage | null {
  if (dib.length < 40 || dib.readUInt32LE(0) !== 40) return null;
  const width = dib.readInt32LE(4);
  const storedHeight = dib.readInt32LE(8);
  const height = Math.floor(storedHeight / 2);
  const depth = dib.readUInt16LE(14);
  if (width <= 0 || height <= 0 || width > 1024 || height > 1024 || dib.readUInt16LE(12) !== 1 || dib.readUInt32LE(16) !== 0) return null;
  if (depth !== 1 && depth !== 4 && depth !== 8 && depth !== 24 && depth !== 32) return null;
  const colors = dib.readUInt32LE(32);
  const paletteCount = depth <= 8 ? colors || 1 << depth : 0;
  const pixelsAt = 40 + paletteCount * 4;
  const stride = Math.floor((width * depth + 31) / 32) * 4;
  if (pixelsAt + stride * height > dib.length) return null;
  const pixels = dib.subarray(pixelsAt);
  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const row = (height - 1 - y) * stride;
    for (let x = 0; x < width; x += 1) {
      const dest = (y * width + x) * 4;
      const color = colorAt(dib, pixels, row, x, depth);
      if (!color) return null;
      out.set(color, dest);
    }
  }
  let masked = depth !== 32;
  if (depth === 32) {
    masked = true;
    for (let index = 3; index < out.length; index += 4) {
      if (out[index] !== 0) {
        masked = false;
        break;
      }
    }
    if (masked) for (let index = 3; index < out.length; index += 4) out[index] = 255;
  }
  const maskStride = Math.floor((width + 31) / 32) * 4;
  const maskAt = pixelsAt + stride * height;
  if (masked && maskAt + maskStride * height <= dib.length) {
    const mask = dib.subarray(maskAt);
    for (let y = 0; y < height; y += 1) {
      const row = (height - 1 - y) * maskStride;
      for (let x = 0; x < width; x += 1) {
        if ((mask[row + (x >> 3)] >> (7 - (x & 7))) & 1) out[(y * width + x) * 4 + 3] = 0;
      }
    }
  }
  return { png: false, data: out, width, height };
}

function colorAt(dib: Buffer, pixels: Buffer, row: number, x: number, depth: number): [number, number, number, number] | null {
  if (depth === 32) {
    const index = row + x * 4;
    return [pixels[index + 2], pixels[index + 1], pixels[index], pixels[index + 3]];
  }
  if (depth === 24) {
    const index = row + x * 3;
    return [pixels[index + 2], pixels[index + 1], pixels[index], 255];
  }
  const index = depth === 8 ? pixels[row + x] : depth === 4 ? nibble(pixels[row + (x >> 1)], x) : (pixels[row + (x >> 3)] >> (7 - (x & 7))) & 1;
  const color = 40 + index * 4;
  if (color + 2 >= dib.length) return null;
  return [dib[color + 2], dib[color + 1], dib[color], 255];
}

function nibble(byte: number, x: number): number {
  return x % 2 === 0 ? byte >> 4 : byte & 0x0f;
}

async function rasterize(bytes: Buffer): Promise<Buffer | null> {
  const kind = sniff(bytes);
  if (!kind || kind === 'html') return null;
  try {
    if (kind === 'ico') {
      const frame = decodeIco(bytes);
      if (!frame) return null;
      const source = frame.png ? sharp(frame.data) : sharp(frame.data, { raw: { width: frame.width, height: frame.height, channels: 4 } });
      return await source.resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    }
    return await sharp(bytes, { density: 384 })
      .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
  } catch {
    return null;
  }
}
