import type { ReactNode } from 'react'
import { LOCALE_META, type Locale } from '@/shared/i18n'
import { ThemeProvider } from './providers/theme-provider'
import './styles/globals.css'

/**
 * Document shell: theme provider and global styles (fonts come from
 * @stv/design). `lang` follows the page's locale so browsers pick Japanese or
 * Chinese glyphs and fonts.
 */
export function RootLayout({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      // next-themes writes the theme class before hydration.
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
