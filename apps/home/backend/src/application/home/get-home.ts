import type { Photo, PhotoRepository } from '../../domain/photo/photo'
import { byNewest, type Post, type PostRepository } from '../../domain/post/post'
import type { HomeDto, PhotoDto, PostDto } from './dto'

export interface GetHomeOptions {
  postLimit: number
  photoLimit: number
}

/**
 * Use case: gather everything the homepage shows: the blog's latest posts
 * and the latest photos on Unsplash, loaded in parallel. Either source
 * failing fails the whole build, so the deployed page is never a silently
 * partial one.
 */
export async function getHome(
  posts: PostRepository,
  photos: PhotoRepository,
  { postLimit, photoLimit }: GetHomeOptions
): Promise<HomeDto> {
  const [published, latestPhotos] = await Promise.all([
    posts.listPublished(),
    photos.listLatest(photoLimit)
  ])
  return {
    posts: [...published].sort(byNewest).slice(0, postLimit).map(toPostDto),
    photos: latestPhotos.map(toPhotoDto)
  }
}

function toPostDto(post: Post): PostDto {
  return {
    slug: post.slug,
    title: { ...post.title },
    publishedAt: post.publishedAt.toISOString()
  }
}

function toPhotoDto(photo: Photo): PhotoDto {
  return {
    id: photo.id,
    description: photo.description,
    width: photo.width,
    height: photo.height,
    color: photo.color,
    imageUrl: photo.imageUrl,
    pageUrl: photo.pageUrl
  }
}
