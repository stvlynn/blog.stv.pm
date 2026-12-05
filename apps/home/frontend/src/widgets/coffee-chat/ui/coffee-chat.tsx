import { useEffect, useRef } from 'react'
import { site } from '@/shared/config'
import { getCopy, type Locale } from '@/shared/i18n'
import { QuietLink, Section } from '@/shared/ui/section'

/**
 * An open invitation to talk with the booking calendar right on the page:
 * Feishu's (Lark) Scheduler inline embed. Its script finds the
 * `scheduler-inline-widget` element and fills it with the scheduler iframe.
 * The script loads after hydration, so React never sees the injected iframe.
 *
 * The widget only fills its box; nothing tells the page how tall the
 * scheduler is. The box takes the scheduler's own height so its first step
 * (date and time) shows whole, without scrolling inside the embed. From
 * 576px wide the scheduler is two columns in an 800px card; narrower, it is
 * one column, about 840px with three time slots, so it gets 880px there.
 */
export function CoffeeChat({ locale }: { locale: Locale }) {
  const copy = getCopy(locale)
  const { href, embedUrl, widgetScript } = site.coffeeChat
  const widget = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const container = widget.current
    if (!container) return
    const script = document.createElement('script')
    script.src = widgetScript
    script.async = true
    container.after(script)
    return () => script.remove()
  }, [widgetScript])

  return (
    <Section
      id="coffee-chat"
      title={copy.coffeeChat.title}
      action={
        <QuietLink href={href} newTab>
          {copy.coffeeChat.openInNewTab}
        </QuietLink>
      }
    >
      <p className="mb-4 text-pretty">{copy.coffeeChat.note}</p>
      <div className="@container overflow-hidden rounded-xl border border-border bg-embed-surface">
        <div
          ref={widget}
          className="scheduler-inline-widget h-[880px] w-full @min-[36rem]:h-[800px]"
          data-url={embedUrl}
        />
      </div>
    </Section>
  )
}
