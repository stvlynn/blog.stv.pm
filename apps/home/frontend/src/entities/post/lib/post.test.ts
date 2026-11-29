import { describe, expect, it } from 'vitest'
import { formatPostDate } from './format-date'
import { blogHomeUrl, postTitle, postUrl } from './post-link'

const post = { slug: 'hello', title: { zh: '你好', en: 'Hello' } }

describe('post links', () => {
  it('links Chinese readers to the Chinese edition', () => {
    expect(postUrl(post, 'zh')).toBe('https://blog.stv.pm/posts/hello/')
    expect(postTitle(post, 'zh')).toBe('你好')
    expect(blogHomeUrl('zh')).toBe('https://blog.stv.pm/')
  })

  it('links English and Japanese readers to the English edition', () => {
    for (const locale of ['en', 'ja'] as const) {
      expect(postUrl(post, locale)).toBe('https://blog.stv.pm/en/posts/hello/')
      expect(postTitle(post, locale)).toBe('Hello')
      expect(blogHomeUrl(locale)).toBe('https://blog.stv.pm/en/')
    }
  })
})

describe('formatPostDate', () => {
  const iso = '2026-09-09T00:00:00.000Z'

  it('keeps the calendar day in every language', () => {
    expect(formatPostDate(iso, 'en')).toBe('Sep 9, 2026')
    expect(formatPostDate(iso, 'ja')).toBe('2026年9月9日')
    expect(formatPostDate(iso, 'zh')).toBe('2026年9月9日')
  })
})
