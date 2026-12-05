/**
 * What a linked page says about itself (Open Graph, else its `<title>` and
 * meta description), read once at build time for the hover card on a link.
 * Each page is kept in `apps/blog/embeds/links/<key>.json`, so later builds
 * ask nobody; delete the file to read the page again. A page that answered
 * with nothing to show is kept too, empty. A page that could not be reached
 * is tried again on the next build.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Element, Root } from 'hast';
import { fromHtml } from 'hast-util-from-html';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { fetchBytes, queued } from './remote-fetch';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '../../../embeds/links');
const HTML_LIMIT = 400_000;
const TITLE_MAX = 160;
const DESCRIPTION_MAX = 320;

export interface LinkPreview {
  url: string;
  title: string | null;
  description: string | null;
}

const jobs = new Map<string, Promise<LinkPreview | null>>();

const fileFor = (url: string) => join(DIR, `${createHash('sha1').update(url).digest('hex').slice(0, 16)}.json`);

/** The preview for `url`, or null when the page could not be reached. */
export function linkPreview(url: string): Promise<LinkPreview | null> {
  const running = jobs.get(url);
  if (running) return running;
  const job = load(url);
  jobs.set(url, job);
  return job;
}

async function load(url: string): Promise<LinkPreview | null> {
  const file = fileFor(url);
  if (existsSync(file)) return JSON.parse(await readFile(file, 'utf8')) as LinkPreview;
  const page = await queued(() => fetchBytes(url, 'text/html,application/xhtml+xml', HTML_LIMIT));
  if (!page) {
    console.warn(`link preview: ${url} could not be reached`);
    return null;
  }
  const preview = { url, ...readHead(decode(page.bytes)) };
  await mkdir(DIR, { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(preview, null, 2)}\n`);
  await rename(temporary, file);
  return preview;
}

/** The page's text in the charset its `<meta>` declares; UTF-8 when it declares none the platform knows. */
export function decode(bytes: Buffer): string {
  const head = bytes.subarray(0, 4096).toString('latin1');
  const label = head.match(/<meta[^>]+charset\s*=\s*["']?\s*([\w-]+)/i)?.[1];
  if (label) {
    try {
      return new TextDecoder(label).decode(bytes);
    } catch {
      // An unknown label: the HTML standard reads the page with the default encoding.
    }
  }
  return new TextDecoder('utf-8').decode(bytes);
}

export function readHead(html: string): Omit<LinkPreview, 'url'> {
  const end = html.search(/<\/head>|<body[\s>]/i);
  const tree: Root = fromHtml(end > 0 ? html.slice(0, end) : html);
  const meta = new Map<string, string>();
  let title = '';
  visit(tree, 'element', (node: Element) => {
    if (node.tagName === 'title' && !title) title = toString(node);
    if (node.tagName !== 'meta') return;
    const key = String(node.properties.property ?? node.properties.name ?? '').toLowerCase();
    const content = node.properties.content;
    if (key && typeof content === 'string' && !meta.has(key)) meta.set(key, content);
  });
  const pick = (...keys: string[]) => keys.map((key) => meta.get(key)).find((value) => value && clean(value));
  return {
    title: cap(pick('og:title', 'twitter:title') ?? title, TITLE_MAX),
    description: cap(pick('og:description', 'twitter:description', 'description') ?? '', DESCRIPTION_MAX),
  };
}

const clean = (text: string) => text.replace(/\s+/g, ' ').trim();

function cap(text: string, max: number): string | null {
  const value = clean(text);
  if (!value) return null;
  const chars = [...value];
  return chars.length <= max ? value : `${chars.slice(0, max - 1).join('').trimEnd()}…`;
}
