'use client'

import { motion, useReducedMotion } from 'motion/react'
import type { Avatar } from '@/entities/profile'
import { MomentsAvatar } from '@/features/view-stories'
import { getCopy, type Locale } from '@/shared/i18n'
import { EASE_OUT } from '@/shared/lib'
import { TextReveal } from '@/shared/ui/motion'

/**
 * The avatar, with whatever note or stories are live, then the name in the
 * display face the blog titles its pages with, and a one-line bio. The
 * avatar settles in first and the words follow.
 */
export function Intro({ locale, avatar }: { locale: Locale; avatar: Avatar }) {
  const copy = getCopy(locale)
  const reduce = useReducedMotion()
  return (
    <div className="text-[1.0625rem] leading-relaxed">
      <motion.div
        className="mb-6 -ml-[7px]"
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE_OUT }}
        style={{ transformOrigin: 'left center' }}
      >
        <MomentsAvatar avatar={avatar} name={copy.intro.name} locale={locale} />
      </motion.div>
      <TextReveal
        as="h1"
        text={copy.intro.name}
        delay={0.1}
        className="display-face text-[2.75rem] sm:text-5xl"
      />
      <TextReveal
        as="p"
        text={copy.intro.bio}
        delay={0.25}
        className="mt-5 text-pretty text-muted-foreground [&>span:first-child]:text-foreground"
      />
    </div>
  )
}
