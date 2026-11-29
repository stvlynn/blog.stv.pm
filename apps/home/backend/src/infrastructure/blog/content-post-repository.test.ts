import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { UpstreamError } from '../../domain/shared/errors'
import { ContentPostRepository, toPost } from './content-post-repository'

const frontmatter = (lines: string) => `---\n${lines}\n---\n\nBody.\n`
const valid = frontmatter('title:\n  zh: 你好\n  en: "Hello: world"\ndate: 2026-09-09\nlang: zh')

describe('toPost', () => {
  it('maps the frontmatter', () => {
    expect(toPost('hello', valid)).toEqual({
      slug: 'hello',
      title: { zh: '你好', en: 'Hello: world' },
      publishedAt: new Date('2026-09-09T00:00:00.000Z')
    })
  })

  it('leaves out a draft', () => {
    expect(
      toPost('wip', frontmatter('title: { zh: a, en: b }\ndate: 2026-01-01\ndraft: true'))
    ).toBeNull()
  })

  it('keeps a post marked draft: false', () => {
    expect(
      toPost('ok', frontmatter('title: { zh: a, en: b }\ndate: 2026-01-01\ndraft: false'))
    ).not.toBeNull()
  })

  it.each([
    ['no frontmatter', '# Just a heading\n'],
    ['a missing English title', frontmatter('title: { zh: a }\ndate: 2026-01-01')],
    ['a missing date', frontmatter('title: { zh: a, en: b }')],
    ['a date that is not a day', frontmatter('title: { zh: a, en: b }\ndate: next week')],
    [
      'a draft flag that is not a boolean',
      frontmatter('title: { zh: a, en: b }\ndate: 2026-01-01\ndraft: yes please')
    ]
  ])('rejects %s', (_case, markdown) => {
    expect(() => toPost('broken', markdown)).toThrow(UpstreamError)
  })
})

describe('ContentPostRepository', () => {
  it('reads every post folder with an index.md and skips drafts', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'posts-'))
    const post = async (slug: string, markdown?: string) => {
      await mkdir(path.join(dir, slug))
      if (markdown) await writeFile(path.join(dir, slug, 'index.md'), markdown)
    }
    await post('published', valid)
    await post('draft', frontmatter('title: { zh: a, en: b }\ndate: 2026-01-01\ndraft: true'))
    await post('assets-only')

    const posts = await new ContentPostRepository(dir).listPublished()
    expect(posts.map((p) => p.slug)).toEqual(['published'])
  })
})

describe("this repository's posts", () => {
  // CI does not build the homepage (it needs the Unsplash key), so this is
  // where a post the homepage cannot read is caught before a deploy.
  it('all map, and at least one is published', async () => {
    const posts = await new ContentPostRepository(
      path.resolve('../../content/posts')
    ).listPublished()
    expect(posts.length).toBeGreaterThan(0)
  })
})
