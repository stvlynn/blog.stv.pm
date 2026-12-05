'use client'

import { useMemo, useRef, useState } from 'react'
import { AVATAR_SIZE, type Avatar } from '@/entities/profile'
import { getCopy, type Locale } from '@/shared/i18n'
import { NoteBubble, StoryAvatar, type StoryRing } from '@/shared/ui/avatar'
import { useLiveMoments } from '../model/use-live-moments'
import { useSeenStories } from '../model/seen-stories'
import { StoryViewer } from './story-viewer'

/**
 * The owner's avatar with what they have posted lately: the newest note in
 * a bubble over it, and a ring when there are stories, which the avatar then
 * opens. Both arrive after the page has loaded, straight from GitHub.
 */
export function MomentsAvatar({
  avatar,
  name,
  locale
}: {
  avatar: Avatar
  name: string
  locale: Locale
}) {
  const copy = getCopy(locale).stories
  const { moments, refreshIfStale } = useLiveMoments()
  const stories = useMemo(() => moments?.stories ?? [], [moments])
  const liveIds = useMemo(() => stories.map(({ id }) => id), [stories])
  const { seen, markSeen } = useSeenStories(liveIds)
  // The open story is kept by id, so it stays open across a refresh that
  // reorders or drops stories; it closes if its story has gone.
  const [openId, setOpenId] = useState<number | null>(null)
  const openIndex = openId === null ? -1 : stories.findIndex(({ id }) => id === openId)
  const index = openIndex === -1 ? null : openIndex
  const [origin, setOrigin] = useState({ x: 0, y: 0 })
  const frame = useRef<HTMLDivElement>(null)

  const ring: StoryRing =
    stories.length === 0 ? 'none' : stories.every(({ id }) => seen.has(id)) ? 'seen' : 'unseen'

  const open = () => {
    const rect = frame.current?.getBoundingClientRect()
    if (rect) setOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
    const firstUnseen = stories.find(({ id }) => !seen.has(id)) ?? stories[0]
    setOpenId(firstUnseen?.id ?? null)
    // Opened long after the page loaded, the pictures' links have expired.
    refreshIfStale()
  }

  return (
    <div ref={frame} className="relative inline-block">
      <StoryAvatar
        src={avatar.src}
        srcSet={avatar.srcSet}
        alt={name}
        size={AVATAR_SIZE}
        ring={ring}
        openLabel={copy.open}
        onOpen={open}
      />
      {moments?.note && (
        <NoteBubble
          key={moments.note.id}
          text={moments.note.text}
          label={copy.note}
          className="bottom-[calc(100%-1.125rem)] left-[calc(100%-0.25rem)]"
        />
      )}
      <StoryViewer
        stories={stories}
        index={index}
        onIndexChange={(next) => setOpenId(next === null ? null : (stories[next]?.id ?? null))}
        onSeen={markSeen}
        origin={origin}
        avatar={avatar}
        name={name}
        locale={locale}
      />
    </div>
  )
}
