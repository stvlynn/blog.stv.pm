import { describe, expect, it } from 'vitest';
import { decode, readHead } from './link-preview';

describe('readHead', () => {
  it('prefers Open Graph over the title and meta description', () => {
    const html = `<html><head><title>Plain</title>
      <meta name="description" content="Meta">
      <meta property="og:title" content="Rich &amp; full">
      <meta property="og:description" content="  Spread
        over lines ">
    </head><body><title>ignored</title></body></html>`;
    expect(readHead(html)).toEqual({ title: 'Rich & full', description: 'Spread over lines' });
  });

  it('falls back to the title and meta description, and skips empty values', () => {
    const html = '<head><title> Page </title><meta property="og:title" content=" "><meta name="description" content="About"></head>';
    expect(readHead(html)).toEqual({ title: 'Page', description: 'About' });
  });

  it('returns nulls for a page that says nothing', () => {
    expect(readHead('<p>hi</p>')).toEqual({ title: null, description: null });
  });

  it('cuts a long description at a character boundary', () => {
    const html = `<meta name="description" content="${'字'.repeat(400)}">`;
    const { description } = readHead(html);
    expect([...description!]).toHaveLength(320);
    expect(description!.endsWith('…')).toBe(true);
  });
});

describe('decode', () => {
  it('reads the charset the page declares', () => {
    const gbk = Buffer.concat([Buffer.from('<meta charset="gbk"><title>'), Buffer.from([0xc4, 0xe3, 0xba, 0xc3]), Buffer.from('</title>')]);
    expect(readHead(decode(gbk)).title).toBe('你好');
  });
});
