import { buildSearchIndex } from '@features/search-posts';

export async function GET() {
  return new Response(JSON.stringify(await buildSearchIndex()), { headers: { 'Content-Type': 'application/json' } });
}
