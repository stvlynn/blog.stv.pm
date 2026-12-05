import { describe, expect, it } from 'vitest'
import { githubAvatar } from './avatar'

describe('githubAvatar', () => {
  it('asks GitHub for the avatar at 1×, 2× and 3× the size', () => {
    expect(githubAvatar('stvlynn', 88)).toEqual({
      src: 'https://avatars.githubusercontent.com/stvlynn?s=176',
      srcSet:
        'https://avatars.githubusercontent.com/stvlynn?s=88 1x, https://avatars.githubusercontent.com/stvlynn?s=176 2x, https://avatars.githubusercontent.com/stvlynn?s=264 3x'
    })
  })
})
