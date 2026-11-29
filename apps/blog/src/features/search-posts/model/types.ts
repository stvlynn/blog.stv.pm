import type { Locale } from '@shared/i18n';

/** One searchable post, localized for a single locale. */
export interface SearchRecord {
  url: string;
  title: string;
  summary: string;
  topics: string[];
  date: string;
  /** Lower-cased text the query is matched against, in every locale. */
  haystack: string;
}

export type SearchIndex = Record<Locale, SearchRecord[]>;

export const SEARCH_INDEX_PATH = '/blog/search-index.json';
