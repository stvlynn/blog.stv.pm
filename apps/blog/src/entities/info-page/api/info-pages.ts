import { getCollection, type CollectionEntry } from 'astro:content';

export type InfoPage = CollectionEntry<'pages'>;

export const infoPagePath = (id: string) => `/${id}/`;

/** Standalone pages (about, projects, friends) in navigation order. */
export async function getInfoPages(): Promise<InfoPage[]> {
  const pages = await getCollection('pages');
  return pages.sort((a, b) => a.data.order - b.data.order);
}
