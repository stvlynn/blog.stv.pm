import { ThemeProvider } from './providers/theme-provider'
import { HomePage, type HomePageProps } from '@/pages/home'

export { DEFAULT_LOCALE, getCopy, LOCALE_META, LOCALES, localePath } from '@/shared/i18n'
export {
  PALE_BLUE_DOT,
  SIGNATURE_HEART,
  SIGNATURE_IMAGE,
  SIGNATURE_SOLID,
  SIGNATURE_VIEWBOX
} from '@/shared/assets'
export type { HomePageProps }

export function Home(props: HomePageProps) {
  return (
    <ThemeProvider>
      <HomePage {...props} />
    </ThemeProvider>
  )
}
