import { describe, expect, it } from 'vitest'
import type { Photo, PhotoRepository } from '../../domain/photo/photo'
import type { Post, PostRepository } from '../../domain/post/post'
import { getHome } from './get-home'

const post = (slug: string, day: string): Post => ({
  slug,
  title: { zh: `文章 ${slug}`, en: `Post ${slug}` },
  publishedAt: new Date(`${day}T00:00:00.000Z`)
})

const photo = (id: string): Photo => ({
  id,
  description: null,
  width: 100,
  height: 100,
  color: '#000000',
  imageUrl: `https://images.unsplash.com/${id}`,
  pageUrl: `https://unsplash.com/photos/${id}`
})

const postsFrom = (posts: Post[]): PostRepository => ({ listPublished: async () => posts })
const photosFrom = (photos: Photo[], seen: number[] = []): PhotoRepository => ({
  listLatest: async (limit) => {
    seen.push(limit)
    return photos.slice(0, limit)
  }
})

describe('getHome', () => {
  it('returns the newest posts first, capped at the post limit', async () => {
    const home = await getHome(
      postsFrom([post('a', '2026-01-01'), post('c', '2026-03-01'), post('b', '2026-02-01')]),
      photosFrom([]),
      { postLimit: 2, photoLimit: 1 }
    )
    expect(home.posts.map((p) => p.slug)).toEqual(['c', 'b'])
    expect(home.posts[0]).toEqual({
      slug: 'c',
      title: { zh: '文章 c', en: 'Post c' },
      publishedAt: '2026-03-01T00:00:00.000Z'
    })
  })

  it('asks the photo source for exactly the photo limit', async () => {
    const seen: number[] = []
    const home = await getHome(postsFrom([]), photosFrom([photo('1'), photo('2')], seen), {
      postLimit: 1,
      photoLimit: 1
    })
    expect(seen).toEqual([1])
    expect(home.photos.map((p) => p.id)).toEqual(['1'])
  })

  it('fails when either source fails', async () => {
    const brokenPosts: PostRepository = {
      listPublished: () => Promise.reject(new Error('bad post'))
    }
    await expect(
      getHome(brokenPosts, photosFrom([photo('1')]), { postLimit: 1, photoLimit: 1 })
    ).rejects.toThrow('bad post')
    const brokenPhotos: PhotoRepository = {
      listLatest: () => Promise.reject(new Error('unsplash down'))
    }
    await expect(
      getHome(postsFrom([]), brokenPhotos, { postLimit: 1, photoLimit: 1 })
    ).rejects.toThrow('unsplash down')
  })
})
