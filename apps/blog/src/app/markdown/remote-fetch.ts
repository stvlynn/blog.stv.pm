/** Build-time HTTP for the markdown pipeline: a few requests at a time, each with a deadline and a size cap. */
const TIMEOUT_MS = 8_000;
const CONCURRENCY = 6;
const USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

let active = 0;
const waiting: Array<() => void> = [];

export function queued<T>(task: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const start = () => {
      active += 1;
      task().then(resolve, reject).finally(() => {
        active -= 1;
        waiting.shift()?.();
      });
    };
    if (active < CONCURRENCY) start();
    else waiting.push(start);
  });
}

export interface Fetched {
  bytes: Buffer;
  /** The URL after redirects. */
  url: string;
}

/** What a request adds to a plain GET: a JSON body to POST, extra headers. */
export interface RequestExtras {
  json?: unknown;
  headers?: Record<string, string>;
}

/** The body of a successful response, cut off at `limit` bytes; null for anything else. */
export async function fetchBytes(url: string, accept: string, limit: number, extras: RequestExtras = {}): Promise<Fetched | null> {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': USER_AGENT, accept, ...(extras.json === undefined ? {} : { 'content-type': 'application/json' }), ...extras.headers },
      ...(extras.json === undefined ? {} : { method: 'POST', body: JSON.stringify(extras.json) }),
    });
    if (!response.ok) return null;
    const bytes = await readCapped(response, limit);
    return bytes ? { bytes, url: response.url } : null;
  } catch {
    return null;
  }
}

async function readCapped(response: Response, max: number): Promise<Buffer | null> {
  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  return chunks.length ? Buffer.concat(chunks) : null;
}
