import type { Env } from '../env';

/** A JSON file of the built site, or `undefined` when the site has no such file. */
export async function readSiteJson<T>(env: Env, origin: string, path: string): Promise<T | undefined> {
  const response = await env.ASSETS.fetch(new Request(new URL(path, origin)));
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`assets: ${path} answered ${response.status}`);
  return response.json<T>();
}

/** A page of the built site, as it would be served. */
export const sitePage = (env: Env, request: Request) => env.ASSETS.fetch(request);
