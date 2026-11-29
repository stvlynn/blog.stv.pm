import { site } from '@/shared/config'
import type { Locale } from '@/shared/i18n'
import type { Post } from '../model/types'

/** The blog edition a homepage language links to: its language and path prefix. */
export function blogEdition(locale: Locale) {
  return site.blog.editions[locale]
}

/** The post on the blog, in the edition for the reader's language. */
export function postUrl(post: Pick<Post, 'slug'>, locale: Locale): string {
  return `${site.blog.path}${blogEdition(locale).path}/posts/${post.slug}/`
}

/** The post's title in that edition's language. */
export function postTitle(post: Pick<Post, 'title'>, locale: Locale): string {
  return post.title[blogEdition(locale).lang]
}

/** The blog's home page in that edition. */
export function blogHomeUrl(locale: Locale): string {
  return `${site.blog.path}${blogEdition(locale).path}/`
}
