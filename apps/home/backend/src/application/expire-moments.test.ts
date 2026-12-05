import { describe, expect, it } from 'vitest'
import type { Moment, MomentRepository } from '../domain/moment/moment.ts'
import { expireMoments } from './expire-moments.ts'

const moment = (id: number, kind: Moment['kind'], expiresAt: string): Moment => ({
  id,
  kind,
  text: '',
  html: '',
  url: '',
  createdAt: '2026-12-01T00:00:00Z',
  expiresAt
})

describe('expireMoments', () => {
  it('closes each expired issue once, and keeps one that is still live in any kind', async () => {
    const closed: number[] = []
    const repository: MomentRepository = {
      listOpen: async () => [
        moment(1, 'note', '2026-12-02T00:00:00Z'),
        moment(1, 'story', '2026-12-02T00:00:00Z'),
        moment(2, 'note', '2026-12-04T00:00:00Z'),
        moment(3, 'note', '2026-12-02T00:00:00Z'),
        moment(3, 'story', '2026-12-04T00:00:00Z')
      ],
      close: async (id) => {
        closed.push(id)
      }
    }
    expect(await expireMoments(repository, new Date('2026-12-03T00:00:00Z'))).toEqual([1])
    expect(closed).toEqual([1])
  })
})
