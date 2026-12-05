import type { Profile, ProfileRepository } from '../../domain/profile/profile.ts'
import { UpstreamError } from '../../domain/shared/errors.ts'
import { getJson, isRecord, requireString } from '../http.ts'
import { GITHUB_API, githubHeaders } from './github-api.ts'

const SOURCE = 'github'

/** Reads a user's public profile from GitHub's REST API. */
export class GitHubProfileRepository implements ProfileRepository {
  async get(login: string): Promise<Profile> {
    const url = `${GITHUB_API}/users/${encodeURIComponent(login)}`
    const body = await getJson(SOURCE, url, githubHeaders())
    if (!isRecord(body)) throw new UpstreamError(SOURCE, `${url} did not return a user`)
    return {
      login: requireString(SOURCE, body, 'login'),
      avatarUrl: requireString(SOURCE, body, 'avatar_url')
    }
  }
}

/** GitHub serves avatars at any square size through the `s` parameter. */
export function avatarAtSize(avatarUrl: string, size: number): string {
  const url = new URL(avatarUrl)
  url.searchParams.set('s', String(size))
  return url.toString()
}
