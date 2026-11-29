import { describe, expect, it } from 'vitest'
import { ConfigurationError } from '../../domain/shared/errors'
import { readUnsplashSettings } from './env'

describe('readUnsplashSettings', () => {
  it('uses production endpoints by default', () => {
    expect(readUnsplashSettings({ UNSPLASH_ACCESS_KEY: 'key' })).toEqual({
      apiUrl: 'https://api.unsplash.com/',
      accessKey: 'key',
      username: 'stvlynn'
    })
  })

  it('requires an Unsplash access key', () => {
    expect(() => readUnsplashSettings({})).toThrow(ConfigurationError)
    expect(() => readUnsplashSettings({ UNSPLASH_ACCESS_KEY: '  ' })).toThrow(/UNSPLASH_ACCESS_KEY/)
  })

  it('rejects a relative endpoint override', () => {
    expect(() =>
      readUnsplashSettings({ UNSPLASH_ACCESS_KEY: 'key', UNSPLASH_API_URL: '/v1' })
    ).toThrow(/UNSPLASH_API_URL/)
  })
})
