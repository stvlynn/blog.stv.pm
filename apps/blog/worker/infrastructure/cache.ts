/** The data center's cache, keyed by request URL. */
const cache = () => (caches as unknown as { default: Cache }).default;

export async function cached(key: string, ttlSeconds: number, produce: () => Promise<Response>, ctx: ExecutionContext): Promise<Response> {
  const request = new Request(key);
  const hit = await cache().match(request);
  if (hit) return hit;
  const response = await produce();
  if (response.ok) {
    const stored = new Response(response.clone().body, response);
    stored.headers.set('Cache-Control', `public, max-age=${ttlSeconds}`);
    ctx.waitUntil(cache().put(request, stored));
  }
  return response;
}

export const forget = (key: string) => cache().delete(new Request(key));
