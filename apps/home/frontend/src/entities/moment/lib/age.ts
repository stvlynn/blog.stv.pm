const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['week', 7 * 24 * 60 * 60_000],
  ['day', 24 * 60 * 60_000],
  ['hour', 60 * 60_000],
  ['minute', 60_000]
]

/** How long ago a moment was posted, as briefly as the locale allows ("3h ago", "3 小时前"). */
export function formatMomentAge(createdAt: string, now: Date, intlLocale: string): string {
  const elapsed = Math.max(0, now.getTime() - Date.parse(createdAt))
  const format = new Intl.RelativeTimeFormat(intlLocale, { style: 'narrow', numeric: 'auto' })
  for (const [unit, size] of UNITS) {
    if (elapsed >= size) return format.format(-Math.floor(elapsed / size), unit)
  }
  return format.format(0, 'minute')
}
