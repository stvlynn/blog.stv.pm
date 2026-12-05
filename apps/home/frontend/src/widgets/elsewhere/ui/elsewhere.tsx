import { ArrowUpRight } from 'lucide-react'
import { site, type SocialId } from '@/shared/config'
import { getCopy, type Locale } from '@/shared/i18n'
import { SocialIcon } from '@/shared/ui/brand'
import { Section } from '@/shared/ui/section'

const ORDER: readonly SocialId[] = ['x', 'telegram', 'github', 'unsplash']

export function Elsewhere({ locale }: { locale: Locale }) {
  const copy = getCopy(locale)
  return (
    <Section id="elsewhere" title={copy.elsewhere.title}>
      <ul>
        {ORDER.map((id) => (
          <li key={id}>
            <a
              href={site.social[id].href}
              rel="me noopener"
              target="_blank"
              className="list-row flex items-center gap-3"
            >
              <SocialIcon id={id} className="text-muted-foreground" />
              <span className="w-24 shrink-0">{copy.elsewhere.links[id]}</span>
              <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                {site.social[id].handle}
              </span>
              <ArrowUpRight aria-hidden="true" className="size-4 text-faint" />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}
