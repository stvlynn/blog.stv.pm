import { HIGHLIGHT_PARAM, parseAnchor, rangeFromAnchor, wrapRange } from '@entities/highlight';

/**
 * A post opened from a shared link marks the shared passage, with the
 * article's own highlight (drawn on as it is read, `features/reveal-on-read`),
 * and brings it to the middle of the window. Call before the article's marks
 * are set up to be revealed.
 */
export function markSharedPassage(article: HTMLElement): void {
  const anchor = parseAnchor(new URL(location.href).searchParams.get(HIGHLIGHT_PARAM));
  const range = anchor && rangeFromAnchor(article, anchor);
  if (!range) return;
  const marks = wrapRange(article, range, () => {
    const mark = document.createElement('mark');
    mark.dataset.sharedPassage = '';
    return mark;
  });
  marks[0]?.scrollIntoView({ block: 'center' });
}
