import type { CollectionEntry } from 'astro:content';
import { postsBasePath } from '@shared/config';
import type { Topic } from '@entities/topic';

export type Post = CollectionEntry<'posts'>;

export const postPath = (slug: string) => `${postsBasePath}/${slug}/`;

const CJK = /[㐀-鿿豈-﫿぀-ヿ]/g;
const CJK_PER_MINUTE = 400;
const WORDS_PER_MINUTE = 220;

/** Minutes to read a markdown body, counting CJK characters and Latin words. */
export function readingMinutes(body: string): number {
  const prose = body.replace(/```[\s\S]*?```/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '');
  const cjk = prose.match(CJK)?.length ?? 0;
  const words = prose.replace(CJK, ' ').split(/\s+/).filter((word) => /\w/.test(word)).length;
  return Math.max(1, Math.round(cjk / CJK_PER_MINUTE + words / WORDS_PER_MINUTE));
}

export function byNewest(a: Post, b: Post): number {
  return b.data.date.getTime() - a.data.date.getTime();
}

export function groupByYear(posts: Post[]): [number, Post[]][] {
  const years = new Map<number, Post[]>();
  for (const post of posts) {
    const year = post.data.date.getUTCFullYear();
    years.set(year, [...(years.get(year) ?? []), post]);
  }
  return [...years].sort(([a], [b]) => b - a);
}

/** Posts per calendar month from the first post's month to the latest post's. */
export function monthlyCounts(posts: Post[]): { month: string; count: number }[] {
  const keys = posts.map((post) => post.data.date.toISOString().slice(0, 7)).sort();
  if (keys.length === 0) return [];
  const counts = new Map<string, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  const months: { month: string; count: number }[] = [];
  const [startYear, startMonth] = keys[0].split('-').map(Number);
  const [endYear, endMonth] = keys[keys.length - 1].split('-').map(Number);
  for (let y = startYear, m = startMonth; y < endYear || (y === endYear && m <= endMonth); m === 12 ? (y++, (m = 1)) : m++) {
    const month = `${y}-${String(m).padStart(2, '0')}`;
    months.push({ month, count: counts.get(month) ?? 0 });
  }
  return months;
}

export function withTopic(posts: Post[], topic: Topic): Post[] {
  return posts.filter((post) => post.data.topics.includes(topic));
}

/** The older and newer neighbours of a post in newest-first order. */
export function neighbours(posts: Post[], slug: string): { older?: Post; newer?: Post } {
  const index = posts.findIndex((post) => post.id === slug);
  return { newer: posts[index - 1], older: posts[index + 1] };
}
