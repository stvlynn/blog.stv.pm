import { describe, expect, it } from 'vitest'
import { DEFAULT_LIFETIME_MS, expiresAt, isLive, lifetimeMs, momentKinds } from './moment.ts'

const HOUR = 60 * 60 * 1000

describe('momentKinds', () => {
  it('reads the kind labels, in a fixed order', () => {
    expect(momentKinds(['story', 'ttl:3d', 'note'])).toEqual(['note', 'story'])
    expect(momentKinds(['bug'])).toEqual([])
  })
})

describe('lifetimeMs', () => {
  it('reads hours, days and weeks', () => {
    expect(lifetimeMs(['ttl:12h'])).toBe(12 * HOUR)
    expect(lifetimeMs(['ttl:3d'])).toBe(72 * HOUR)
    expect(lifetimeMs(['ttl:2w'])).toBe(14 * 24 * HOUR)
  })

  it('lives a day without a lifetime label, ignoring malformed ones', () => {
    expect(lifetimeMs(['note'])).toBe(DEFAULT_LIFETIME_MS)
    expect(lifetimeMs(['ttl:0h', 'ttl:3m', 'ttl:1.5d'])).toBe(DEFAULT_LIFETIME_MS)
  })

  it('takes the longest of several', () => {
    expect(lifetimeMs(['ttl:6h', 'ttl:2d'])).toBe(48 * HOUR)
  })
})

describe('expiry', () => {
  it('counts from when the issue was opened', () => {
    const end = expiresAt('2026-12-01T10:00:00Z', ['ttl:6h'])
    expect(end).toBe('2026-12-01T16:00:00.000Z')
    expect(isLive({ expiresAt: end }, new Date('2026-12-01T15:59:59Z'))).toBe(true)
    expect(isLive({ expiresAt: end }, new Date('2026-12-01T16:00:00Z'))).toBe(false)
  })
})
