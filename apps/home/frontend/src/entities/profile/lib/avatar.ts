import type { Avatar } from '../model/types'

const AVATARS = 'https://avatars.githubusercontent.com'

/**
 * A GitHub user's avatar, served by GitHub's avatar host by login at any
 * square size (`s`). No API call and no token: the page always shows the
 * current avatar, and the build never depends on GitHub.
 */
export function githubAvatar(login: string, size: number): Avatar {
  const at = (scale: number) => `${AVATARS}/${encodeURIComponent(login)}?s=${size * scale}`
  return {
    src: at(2),
    srcSet: [1, 2, 3].map((scale) => `${at(scale)} ${scale}x`).join(', ')
  }
}
