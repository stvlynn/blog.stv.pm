/** Serializable article data passed from Astro to the writing list. */
export interface Post {
  slug: string
  title: Record<'zh' | 'en', string>
  publishedAt: string
}
