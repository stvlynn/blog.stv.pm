import { describe, expect, it } from 'vitest'
import { FRESH_FOR_MS, isStale } from './freshness'

describe('isStale', () => {
  it('keeps moments read in the last four minutes, before GitHub image links expire at five', () => {
    expect(isStale(0, FRESH_FOR_MS - 1)).toBe(false)
    expect(isStale(0, FRESH_FOR_MS)).toBe(true)
    expect(FRESH_FOR_MS).toBeLessThan(5 * 60 * 1000)
  })
})
