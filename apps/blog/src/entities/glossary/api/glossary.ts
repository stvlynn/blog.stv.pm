import { getEntry, type CollectionEntry } from 'astro:content';

export type GlossaryTerm = CollectionEntry<'glossary'>;

/** The glossary entries for these ids, in order. The markdown pipeline only lets through ids that have a file. */
export async function getTerms(ids: readonly string[]): Promise<GlossaryTerm[]> {
  return Promise.all(
    ids.map(async (id) => {
      const entry = await getEntry('glossary', id);
      if (!entry) throw new Error(`glossary: no entry "${id}"`);
      return entry;
    }),
  );
}
