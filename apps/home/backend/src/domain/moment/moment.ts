/**
 * A moment: something short-lived the site owner posts by opening an issue
 * on the site's repository. It is one of two kinds, named by a label:
 *
 *   note   a line of text in a bubble over the avatar ("Obsessed with…").
 *          The newest live note is the one shown.
 *   story  a slide in the story viewer the avatar opens. While any story is
 *          live, the avatar wears a story ring.
 *
 * An issue labelled both is both. A moment lives for the time a lifetime
 * label gives (`ttl:12h`, `ttl:3d`, `ttl:2w`), counted from when the issue was
 * opened, or for DEFAULT_LIFETIME_MS without one. With several lifetime
 * labels the longest wins. Once a moment's time is up the site stops showing
 * it, and a scheduled job closes its issue.
 */
export type MomentKind = 'note' | 'story'

export const MOMENT_KINDS: readonly MomentKind[] = ['note', 'story']

export interface Moment {
  /** The issue's number, unique within the repository. */
  readonly id: number
  readonly kind: MomentKind
  /** The issue's title: the note's line, or the story's caption. */
  readonly text: string
  /** The issue's body as GitHub renders and sanitizes it; empty without one. */
  readonly html: string
  /** The issue's page. */
  readonly url: string
  /** ISO 8601 timestamps. */
  readonly createdAt: string
  readonly expiresAt: string
}

const HOUR_MS = 60 * 60 * 1000
const UNIT_MS = { h: HOUR_MS, d: 24 * HOUR_MS, w: 7 * 24 * HOUR_MS } as const

/** Instagram's lifetime for notes and stories. */
export const DEFAULT_LIFETIME_MS = 24 * HOUR_MS

const LIFETIME_LABEL = /^ttl:([1-9]\d*)([hdw])$/

/** The kinds an issue's labels make it; none for an issue that is not a moment. */
export function momentKinds(labels: readonly string[]): MomentKind[] {
  return MOMENT_KINDS.filter((kind) => labels.includes(kind))
}

/** How long a moment with these labels lives, in milliseconds. */
export function lifetimeMs(labels: readonly string[]): number {
  const lifetimes = labels.flatMap((label) => {
    const match = LIFETIME_LABEL.exec(label)
    if (!match) return []
    const [, count, unit] = match as unknown as [string, string, keyof typeof UNIT_MS]
    return [Number(count) * UNIT_MS[unit]]
  })
  return lifetimes.length > 0 ? Math.max(...lifetimes) : DEFAULT_LIFETIME_MS
}

/** When a moment opened at `createdAt` with these labels stops being shown. */
export function expiresAt(createdAt: string, labels: readonly string[]): string {
  return new Date(Date.parse(createdAt) + lifetimeMs(labels)).toISOString()
}

export function isLive(moment: Pick<Moment, 'expiresAt'>, now: Date): boolean {
  return Date.parse(moment.expiresAt) > now.getTime()
}

/** Port: the owner's open moments, newest first, and closing one that expired. */
export interface MomentRepository {
  listOpen(): Promise<Moment[]>
  close(id: number): Promise<void>
}
