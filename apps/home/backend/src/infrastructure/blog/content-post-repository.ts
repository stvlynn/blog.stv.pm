import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { parse } from 'yaml'
import type { Post, PostRepository } from '../../domain/post/post'
import { UpstreamError } from '../../domain/shared/errors'
import { isRecord, requireString } from '../http'

const SOURCE = 'blog content'
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/
const CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/

/**
 * Reads the blog's posts from this repository's `content/posts/` at build
 * time, by the blog's own rules: a post is a folder with an `index.md`, and
 * it is published unless its frontmatter says `draft: true`. Only the
 * frontmatter is read; the blog's schema (`apps/blog/src/app/content.config.ts`)
 * stays the authority, and this adapter fails on anything it cannot map.
 */
export class ContentPostRepository implements PostRepository {
  constructor(private readonly postsDir: string) {}

  async listPublished(): Promise<Post[]> {
    const folders = await readdir(this.postsDir, { withFileTypes: true })
    const posts = await Promise.all(
      folders
        .filter((entry) => entry.isDirectory())
        .map(async (entry) => {
          const folder = path.join(this.postsDir, entry.name)
          if (!(await readdir(folder)).includes('index.md')) return null
          return toPost(entry.name, await readFile(path.join(folder, 'index.md'), 'utf8'))
        })
    )
    return posts.filter((post): post is Post => post !== null)
  }
}

/** Maps a post's markdown to a `Post`, or `null` for a draft. */
export function toPost(slug: string, markdown: string): Post | null {
  const block = FRONTMATTER.exec(markdown)
  if (!block) throw new UpstreamError(SOURCE, `${slug}: no frontmatter`)
  const data: unknown = parse(block[1] ?? '')
  if (!isRecord(data)) throw new UpstreamError(SOURCE, `${slug}: frontmatter is not a mapping`)

  if (data.draft !== undefined && typeof data.draft !== 'boolean') {
    throw new UpstreamError(SOURCE, `${slug}: "draft" must be true or false`)
  }
  if (data.draft === true) return null

  if (!isRecord(data.title)) throw new UpstreamError(SOURCE, `${slug}: "title" must have zh and en`)
  const day = requireString(SOURCE, data, 'date')
  const publishedAt = new Date(`${day}T00:00:00.000Z`)
  if (!CALENDAR_DAY.test(day) || Number.isNaN(publishedAt.getTime())) {
    throw new UpstreamError(SOURCE, `${slug}: "date" must be a YYYY-MM-DD day, got "${day}"`)
  }

  return {
    slug,
    title: {
      zh: requireString(SOURCE, data.title, 'zh'),
      en: requireString(SOURCE, data.title, 'en')
    },
    publishedAt
  }
}
