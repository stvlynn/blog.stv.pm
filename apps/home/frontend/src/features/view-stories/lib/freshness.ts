/**
 * GitHub serves images in issue bodies through signed links that expire five
 * minutes after the API answered. Moments older than this are read again
 * before a story is shown, so its picture has a fresh link.
 */
export const FRESH_FOR_MS = 4 * 60 * 1000

export function isStale(loadedAt: number, now: number): boolean {
  return now - loadedAt >= FRESH_FOR_MS
}
