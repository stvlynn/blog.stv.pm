import type { SearchRecord } from '../model/types';

/** Ranks records by how many query terms they contain, titles first. */
export function rank(records: SearchRecord[], query: string, limit = 8): SearchRecord[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return records.slice(0, limit);
  return records
    .map((record) => {
      const title = record.title.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (!record.haystack.includes(term)) return { record, score: -1 };
        score += title.includes(term) ? 3 : 1;
      }
      return { record, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ record }) => record);
}
