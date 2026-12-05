import { site } from '@/shared/config'
import { AVATAR_SIZE } from './config/avatar'
import { githubAvatar } from './lib/avatar'

export { AVATAR_SIZE } from './config/avatar'
export type { Avatar } from './model/types'

/** The owner's GitHub avatar at the size the intro shows it. */
export const OWNER_AVATAR = githubAvatar(site.social.github.handle, AVATAR_SIZE)
