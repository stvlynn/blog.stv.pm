'use client'

import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'stories-seen'

function read(): Set<number> {
  const stored = localStorage.getItem(STORAGE_KEY)
  return new Set(stored ? (JSON.parse(stored) as number[]) : [])
}

/**
 * Which stories this browser has watched, kept in localStorage by issue
 * number. Only ids of stories that are still live are kept.
 */
export function useSeenStories(liveIds: readonly number[]) {
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set())
  useEffect(() => setSeen(read()), [])

  const markSeen = useCallback(
    (id: number) => {
      setSeen((previous) => {
        if (previous.has(id)) return previous
        const next = new Set([...previous, id].filter((value) => liveIds.includes(value)))
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
        return next
      })
    },
    [liveIds]
  )

  return { seen, markSeen }
}
