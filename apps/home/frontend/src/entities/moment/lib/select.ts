import { isLive } from '@backend/domain/moment/moment'
import type { Moment } from '../model/types'

/** What the avatar shows: the newest live note, and the live stories in the order they were posted. */
export interface LiveMoments {
  note: Moment | null
  stories: Moment[]
}

export function selectLive(moments: readonly Moment[], now: Date): LiveMoments {
  const live = moments.filter((moment) => isLive(moment, now))
  const byCreated = (a: Moment, b: Moment) => Date.parse(a.createdAt) - Date.parse(b.createdAt)
  const notes = live.filter(({ kind }) => kind === 'note').sort(byCreated)
  return {
    note: notes.at(-1) ?? null,
    stories: live.filter(({ kind }) => kind === 'story').sort(byCreated)
  }
}
