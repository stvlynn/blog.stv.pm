import type { BlogLocale } from '../../domain/post/post'

/**
 * Serialisable shapes that cross from the backend into React Server
 * Components. Dates travel as ISO strings.
 */
export interface PostDto {
  slug: string
  title: Record<BlogLocale, string>
  publishedAt: string
}

export interface PhotoDto {
  id: string
  description: string | null
  width: number
  height: number
  color: string
  imageUrl: string
  pageUrl: string
}

export interface HomeDto {
  posts: PostDto[]
  photos: PhotoDto[]
}
