/** The blog's languages: every post has a title in each. */
export type BlogLocale = 'zh' | 'en'

/** A published post on the blog (blog.stv.pm). */
export interface Post {
  /** The post's folder under `content/posts/`, which is also its URL slug. */
  readonly slug: string
  readonly title: Readonly<Record<BlogLocale, string>>
  /** The calendar day the post was published, at 00:00 UTC. */
  readonly publishedAt: Date
}

/** Port: where published posts come from. */
export interface PostRepository {
  listPublished(): Promise<Post[]>
}

/** Newest first; ties keep a stable order by slug so renders are deterministic. */
export function byNewest(a: Post, b: Post): number {
  const diff = b.publishedAt.getTime() - a.publishedAt.getTime()
  return diff !== 0 ? diff : a.slug.localeCompare(b.slug)
}
