/** Canonical addresses and handles. Copy lives in `shared/i18n`, not here. */
export const site = {
  /**
   * The blog is published in Chinese (at `/`) and English (at `/en/`). Each
   * homepage language links to one edition and shows its titles; the blog
   * has no Japanese edition, so Japanese readers get the English one.
   */
  blog: {
    path: '/blog',
    editions: {
      en: { lang: 'en', path: '/en' },
      ja: { lang: 'en', path: '/en' },
      zh: { lang: 'zh', path: '' }
    }
  },
  social: {
    x: { href: 'https://x.com/stv_lynn', handle: '@stv_lynn' },
    telegram: { href: 'https://t.me/stvlynn', handle: '@stvlynn' },
    github: { href: 'https://github.com/stvlynn', handle: 'stvlynn' },
    unsplash: {
      href: 'https://unsplash.com/@stvlynn?utm_source=stv.pm&utm_medium=referral',
      handle: '@stvlynn'
    }
  },
  /** Coffee chat booking (Feishu / Lark Scheduler): full page and inline embed. */
  coffeeChat: {
    href: 'https://astrafoundry.feishu.cn/scheduler/723c3c81f9126023',
    embedUrl: 'https://astrafoundry.feishu.cn/scheduler/embed/723c3c81f9126023',
    widgetScript: 'https://astrafoundry.feishu.cn/scheduler/embed/scheduler-widget.js'
  },
  /**
   * The avatar's note and stories are moments: issues this account opens on
   * this repository (backend/src/domain/moment/moment.ts).
   */
  moments: { author: 'stvlynn', repository: 'stvlynn/stv' },
  work: {
    tencent: { href: 'https://www.tencent.com/en-us/' },
    dify: { href: 'https://dify.ai' }
  }
} as const

export type SocialId = keyof typeof site.social
export type CompanyId = keyof typeof site.work
