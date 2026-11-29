import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { ConfigurationError } from '../../domain/shared/errors'
import { readContentSourceConfig } from './env'

describe('readContentSourceConfig', () => {
  it('uses production endpoints by default', () => {
    expect(readContentSourceConfig({ UNSPLASH_ACCESS_KEY: 'key' })).toEqual({
      blogPostsDir: path.resolve('../../content/posts'),
      unsplash: { apiUrl: 'https://api.unsplash.com/', accessKey: 'key', username: 'stvlynn' }
    })
  })

  it('reads the blog posts from an override, made absolute', () => {
    expect(
      readContentSourceConfig({ UNSPLASH_ACCESS_KEY: 'key', BLOG_POSTS_DIR: 'fixtures/posts' })
        .blogPostsDir
    ).toBe(path.resolve('fixtures/posts'))
  })

  it('requires an Unsplash access key', () => {
    expect(() => readContentSourceConfig({})).toThrow(ConfigurationError)
    expect(() => readContentSourceConfig({ UNSPLASH_ACCESS_KEY: '  ' })).toThrow(
      /UNSPLASH_ACCESS_KEY/
    )
  })

  it('rejects a relative endpoint override', () => {
    expect(() =>
      readContentSourceConfig({ UNSPLASH_ACCESS_KEY: 'key', UNSPLASH_API_URL: '/v1' })
    ).toThrow(/UNSPLASH_API_URL/)
  })
})
