import { LanguageSwitch } from '@/features/switch-language'
import { ThemeToggle } from '@/features/toggle-theme'
import type { Locale } from '@/shared/i18n'

/**
 * The page's chrome is one raised capsule, the same one the blog's header
 * floats in: the languages, with a thumb under the current one, and the
 * theme toggle.
 */
export function SiteHeader({ locale }: { locale: Locale }) {
  return (
    <header className="mx-auto flex h-20 w-full max-w-2xl items-center justify-end px-5 sm:px-6">
      <div data-material="raised" className="flex items-center gap-0.5 capsule p-1">
        <LanguageSwitch locale={locale} />
        <ThemeToggle locale={locale} />
      </div>
    </header>
  )
}
