import { ConfigurationError } from '../../domain/shared/errors.ts'
import type { UnsplashSettings } from '../unsplash/unsplash-photo-repository.ts'

/** Settings are required only when refreshing the checked-in photo snapshot. */
export function readUnsplashSettings(
  env: Record<string, string | undefined> = process.env
): UnsplashSettings {
  const accessKey = env.UNSPLASH_ACCESS_KEY?.trim()
  if (!accessKey) throw new ConfigurationError('UNSPLASH_ACCESS_KEY is required to refresh photos.')

  const endpoint = env.UNSPLASH_API_URL ?? 'https://api.unsplash.com'
  let apiUrl: string
  try {
    apiUrl = new URL(endpoint).toString()
  } catch (cause) {
    throw new ConfigurationError(`UNSPLASH_API_URL must be an absolute URL, got "${endpoint}".`, {
      cause
    })
  }

  return { apiUrl, accessKey, username: env.UNSPLASH_USERNAME ?? 'stvlynn' }
}
