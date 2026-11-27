#!/usr/bin/env node
// Converts Notion-flavoured markup left in exported posts into the blog's
// markdown dialect (CommonMark + GFM + math + generic directives).
//
// Idempotent: running it again on an already normalized tree is a no-op.
//
//   node scripts/notion/normalize.mjs content/posts content/pages
//
// Asset references (`notion-file-block://<block>/<file>?…`) are resolved via
// the `.notion-assets.tsv` manifest that download-assets.sh writes next to
// every post. Files with names that are not URL-safe are renamed and the
// manifest is rewritten so later runs stay consistent.

import { readFileSync, writeFileSync, readdirSync, existsSync, renameSync, statSync } from 'node:fs';
import { join, extname, basename } from 'node:path';

const roots = process.argv.slice(2);
if (roots.length === 0) throw new Error('usage: normalize.mjs <content-dir>...');
const MANIFEST = '.notion-assets.tsv';
const SAFE_NAME = /^[A-Za-z0-9._-]+$/;

const decodeEntities = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const attr = (value) => `"${value.replace(/"/g, '&quot;')}"`;

const escapeAlt = (s) => s.replace(/([[\]])/g, '\\$1');

function safeName(name, fileId, taken) {
  const ext = extname(name);
  const stem = basename(name, ext).replace(/[^A-Za-z0-9._-]+/g, '').replace(/^[-_.]+/, '');
  let candidate = (stem || fileId.slice(0, 8)) + ext.toLowerCase();
  if (taken.has(candidate)) candidate = `${fileId.slice(0, 8)}-${candidate}`;
  return candidate;
}

function loadManifest(dir) {
  const path = join(dir, MANIFEST);
  if (!existsSync(path)) return new Map();
  const map = new Map();
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    const [fileId, localName] = line.split('\t');
    map.set(fileId, localName);
  }
  const taken = new Set(map.values());
  let changed = false;
  for (const [fileId, localName] of map) {
    if (SAFE_NAME.test(localName)) continue;
    taken.delete(localName);
    const next = safeName(localName, fileId, taken);
    renameSync(join(dir, localName), join(dir, next));
    taken.add(next);
    map.set(fileId, next);
    changed = true;
  }
  if (changed) {
    writeFileSync(path, [...map].map(([id, name]) => `${id}\t${name}`).join('\n') + '\n');
  }
  return map;
}

function resolveSource(source, manifest, slug) {
  const ref = /^notion-file-block:\/\/[^/]+\/([0-9a-f-]{36})/.exec(source);
  if (!ref) return decodeEntities(source);
  const local = manifest.get(ref[1]);
  if (!local) throw new Error(`${slug}: no downloaded asset for ${ref[1]}`);
  return `./${local}`;
}

// A paragraph that only holds a gray span directly after a media block is that
// block's caption in Notion's export.
const CAPTION_AFTER = /^\n\n<span color="gray">([\s\S]*?)<\/span>(?=\n|$)/;

function takeCaption(rest) {
  const m = CAPTION_AFTER.exec(rest);
  return m ? { caption: m[1].trim(), consumed: m[0].length } : { caption: '', consumed: 0 };
}

function transformProse(text, ctx) {
  let out = '';
  let rest = text;
  const media = /<(image|embed|video|bookmark)\s+source="([^"]*)"\s*(?:\/>|>([\s\S]*?)<\/\1>)/;
  for (let m = media.exec(rest); m; m = media.exec(rest)) {
    out += rest.slice(0, m.index);
    rest = rest.slice(m.index + m[0].length);
    const [, tag, rawSource, inner = ''] = m;
    const label = inner.trim();
    const source = resolveSource(rawSource, ctx.manifest, ctx.slug);
    if (tag === 'bookmark' || (tag === 'embed' && /^https?:/.test(source))) {
      out += `::bookmark{href=${attr(source)}}`;
    } else if (tag === 'video') {
      out += `::video{src=${attr(source)}}`;
    } else if (tag === 'image') {
      const { caption, consumed } = label ? { caption: label, consumed: 0 } : takeCaption(rest);
      rest = rest.slice(consumed);
      out += `![${escapeAlt(caption)}](${source})`;
    } else {
      const { caption, consumed } = takeCaption(rest);
      rest = rest.slice(consumed);
      const title = label ? ` title=${attr(label)}` : '';
      out += caption
        ? `:::embed{src=${attr(source)}${title}}\n${caption}\n:::`
        : `::embed{src=${attr(source)}${title}}`;
    }
  }
  out += rest;

  return out
    .replace(/<callout icon="([^"]*)">\n?([\s\S]*?)\n?<\/callout>/g, (_, icon, body) => `:::callout{icon=${attr(icon)}}\n${body.trim()}\n:::`)
    .replace(/<columns>/g, '::::columns')
    .replace(/<\/columns>/g, '::::')
    .replace(/<column ratio="([^"]*)">/g, (_, ratio) => `:::column{ratio=${attr(ratio)}}`)
    .replace(/<\/column>/g, ':::')
    .replace(/<quote>\n?([\s\S]*?)\n?<\/quote>/g, (_, body) =>
      body.trim().split('\n').map((line) => (line ? `> ${line}` : '>')).join('\n'))
    .replace(/<span color="yellow_bg">([\s\S]*?)<\/span>/g, '<mark>$1</mark>')
    .replace(/<span color="gray">([\s\S]*?)<\/span>/g, '<span class="muted">$1</span>')
    .replace(/<code>([^`<]*?)<\/code>/g, (_, code) => `\`${decodeEntities(code)}\``)
    .replace(/^<p \/>\n?/gm, '')
    .replace(/\n{3,}/g, '\n\n');
}

// Leave fenced code and display math untouched.
function normalize(body, ctx) {
  const parts = body.split(/(^```[\s\S]*?^```[^\n]*$|^\$\$[\s\S]*?^\$\$$)/m);
  return parts.map((part, i) => (i % 2 ? part : transformProse(part, ctx))).join('');
}

let touched = 0;
for (const root of roots) for (const name of readdirSync(root)) {
  const path = join(root, name);
  const isPostDir = statSync(path).isDirectory();
  const file = isPostDir ? join(path, 'index.md') : path;
  if (extname(file) !== '.md' || !existsSync(file)) continue;
  const slug = isPostDir ? name : basename(name, '.md');
  const source = readFileSync(file, 'utf8');
  const [, frontmatter, body] = /^(---\n[\s\S]*?\n---\n)([\s\S]*)$/.exec(source);
  const manifest = isPostDir ? loadManifest(path) : new Map();
  const next = frontmatter + normalize(body, { slug, manifest });
  if (next !== source) {
    writeFileSync(file, next);
    touched += 1;
    console.log(`normalized ${slug}`);
  }
}
console.log(`${touched} file(s) changed`);
