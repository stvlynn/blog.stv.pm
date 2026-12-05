'use client'

import { motion, useReducedMotion } from 'motion/react'
import { cn, SPRING_PRESS } from '@/shared/lib'

/**
 * A thought bubble over an avatar, the way a note sits over a profile photo
 * on Instagram: a raised bubble with two trailing dots that point back at
 * the photo. It pops in dot by dot, smallest first. Place it inside a
 * positioned box around the avatar; it rises from its lower-left corner.
 */
export function NoteBubble({
  text,
  label,
  className
}: {
  text: string
  /** Read before the text by assistive technology, e.g. "Note". */
  label: string
  className?: string
}) {
  const reduce = useReducedMotion()
  const pop = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2, delay } }
      : {
          initial: { opacity: 0, scale: 0.4 },
          animate: { opacity: 1, scale: 1 },
          transition: { ...SPRING_PRESS, delay }
        }

  return (
    <div className={cn('pointer-events-none absolute', className)}>
      <motion.span
        aria-hidden="true"
        className="absolute -bottom-4 left-1 size-[7px] rounded-full note-face"
        {...pop(0.05)}
      />
      <motion.span
        aria-hidden="true"
        className="absolute -bottom-2 left-3 size-3 rounded-full note-face"
        {...pop(0.12)}
      />
      <motion.p
        className="pointer-events-auto relative w-max max-w-[13.5rem] origin-bottom-left rounded-[20px] note-face px-3.5 py-2 text-sm leading-snug text-pretty"
        {...pop(0.2)}
      >
        <span className="visually-hidden">{label}: </span>
        <span className="line-clamp-3">{text}</span>
      </motion.p>
    </div>
  )
}
