import { describe, expect, it } from 'vitest'
import type { Moment } from '../model/types'
import { selectLive } from './select'

const moment = (
  id: number,
  kind: Moment['kind'],
  createdAt: string,
  expiresAt: string
): Moment => ({
  id,
  kind,
  text: String(id),
  html: '',
  url: '',
  createdAt,
  expiresAt
})

describe('selectLive', () => {
  it('shows the newest live note and the live stories oldest first', () => {
    const now = new Date('2026-12-03T00:00:00Z')
    const live = selectLive(
      [
        moment(5, 'story', '2026-12-02T12:00:00Z', '2026-12-04T00:00:00Z'),
        moment(4, 'note', '2026-12-02T10:00:00Z', '2026-12-04T00:00:00Z'),
        moment(3, 'story', '2026-12-02T08:00:00Z', '2026-12-04T00:00:00Z'),
        moment(2, 'note', '2026-12-01T10:00:00Z', '2026-12-04T00:00:00Z'),
        moment(1, 'story', '2026-12-01T00:00:00Z', '2026-12-02T00:00:00Z')
      ],
      now
    )
    expect(live.note?.id).toBe(4)
    expect(live.stories.map(({ id }) => id)).toEqual([3, 5])
  })
})
