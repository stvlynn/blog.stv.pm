'use client'

import { motion, useReducedMotion } from 'motion/react'
import { useId } from 'react'
import { cn, EASE_OUT } from '@/shared/lib'

/** Whether the avatar has stories, and whether the reader has seen them all. */
export type StoryRing = 'none' | 'unseen' | 'seen'

/** Space between the photo and the ring, and the ring's weights. */
const GAP = 4
const STROKE = { unseen: 2.5, seen: 1.5 } as const

/**
 * A round profile photo. With stories it wears a ring and opens them when
 * pressed: a cornflower sweep while there is something new, a quiet hairline
 * once everything has been seen. The ring draws itself on when it appears.
 */
export function StoryAvatar({
  src,
  srcSet,
  alt,
  size,
  ring,
  openLabel,
  onOpen,
  className
}: {
  src: string
  srcSet: string
  alt: string
  /** Diameter of the photo in CSS pixels. */
  size: number
  ring: StoryRing
  /** Accessible name of the button the avatar becomes when it has stories. */
  openLabel: string
  onOpen: () => void
  className?: string
}) {
  const reduce = useReducedMotion()
  const gradient = useId()
  const outer = size + 2 * (GAP + STROKE.unseen)
  const photo = (
    <img
      src={src}
      srcSet={srcSet}
      alt={ring === 'none' ? alt : ''}
      width={size}
      height={size}
      decoding="async"
      className="rounded-full bg-muted outline -outline-offset-1 outline-[var(--image-outline)] select-none"
      style={{ width: size, height: size }}
    />
  )

  if (ring === 'none') {
    return (
      <span
        className={cn('grid place-items-center', className)}
        style={{ width: outer, height: outer }}
      >
        {photo}
      </span>
    )
  }

  const draw = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } }
    : {
        initial: { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity: 1 },
        transition: { pathLength: { duration: 0.9, ease: EASE_OUT }, opacity: { duration: 0.2 } }
      }

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={openLabel}
      className={cn('relative grid pressable place-items-center rounded-full', className)}
      style={{ width: outer, height: outer }}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${outer} ${outer}`}
        className="pointer-events-none absolute inset-0 -rotate-90"
      >
        <defs>
          <linearGradient id={gradient} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--story-ring-from)" />
            <stop offset="100%" stopColor="var(--story-ring-to)" />
          </linearGradient>
        </defs>
        {(['seen', 'unseen'] as const).map((state) => (
          <motion.circle
            key={state}
            cx={outer / 2}
            cy={outer / 2}
            r={(outer - STROKE.unseen) / 2}
            fill="none"
            stroke={state === 'unseen' ? `url(#${gradient})` : 'var(--story-ring-seen)'}
            strokeWidth={STROKE[state]}
            strokeLinecap="round"
            {...draw}
            animate={{ ...draw.animate, opacity: ring === state ? 1 : 0 }}
          />
        ))}
      </svg>
      {photo}
    </button>
  )
}
