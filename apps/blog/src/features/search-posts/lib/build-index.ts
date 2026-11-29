import { getPosts, postPath } from '@entities/post';
import { topicMessage } from '@entities/topic';
import { formatDate, locales, localizePath, t } from '@shared/i18n';
import type { SearchIndex } from '../model/types';

export async function buildSearchIndex(): Promise<SearchIndex> {
  const posts = await getPosts();
  return Object.fromEntries(
    locales.map((locale) => [
      locale,
      posts.map((post) => {
        const allText = locales.flatMap((l) => [post.data.title[l], post.data.summary[l], ...post.data.topics.map((topic) => t(l, topicMessage(topic)))]);
        return {
          url: localizePath(locale, postPath(post.id)),
          title: post.data.title[locale],
          summary: post.data.summary[locale],
          topics: post.data.topics.map((topic) => t(locale, topicMessage(topic))),
          date: formatDate(post.data.date, locale),
          haystack: [...allText, ...post.data.tags].join(' ').toLowerCase(),
        };
      }),
    ]),
  ) as SearchIndex;
}
