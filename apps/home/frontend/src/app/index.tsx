import { HomePage, type HomePageProps } from '@/pages/home'

export { OWNER_AVATAR } from '@/entities/profile'
export { DEFAULT_LOCALE, getCopy, LOCALE_META, LOCALES, localePath } from '@/shared/i18n'
export { PALE_BLUE_DOT, SIGNATURE_HEART, SIGNATURE_SOLID, SIGNATURE_VIEWBOX } from '@/shared/assets'
export type { HomePageProps }

/**
 * The homepage island. Theme, footer and document chrome come from the Astro
 * route, the same ones the blog uses.
 */
export function Home(props: HomePageProps) {
  return <HomePage {...props} />
}
