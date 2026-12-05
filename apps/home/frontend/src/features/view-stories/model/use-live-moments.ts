'use client'

import { useEffect, useState } from 'react'
import { type LiveMoments, selectLive } from '@/entities/moment'
import { listMoments } from '../api/moments'

/**
 * The live note and stories, once GitHub has answered; null until then. If
 * the request fails the avatar stays plain and the error is reported in the
 * console.
 */
export function useLiveMoments(): LiveMoments | null {
  const [moments, setMoments] = useState<LiveMoments | null>(null)
  useEffect(() => {
    let current = true
    listMoments().then(
      (list) => {
        if (current) setMoments(selectLive(list, new Date()))
      },
      (error: unknown) => console.error('Could not load moments.', error)
    )
    return () => {
      current = false
    }
  }, [])
  return moments
}
