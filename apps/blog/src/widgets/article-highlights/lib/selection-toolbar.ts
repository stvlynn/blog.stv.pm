import { anchorFromRange, type Anchor } from '@entities/highlight';
import { isCoarsePointer, placeNear } from '@shared/lib';

/** A selection settles for this long before the toolbar shows: dragging fires many changes. */
const SETTLE = 120;

export interface ToolbarActions {
  comment(anchor: Anchor): void;
  share(anchor: Anchor, quote: string): void;
}

function edgeRect(range: Range, edge: 'first' | 'last'): DOMRect {
  const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
  return (edge === 'first' ? rects[0] : rects.at(-1)) ?? range.getBoundingClientRect();
}

/**
 * Shows the toolbar over text the reader selects in the article. It sits
 * above the selection, or below it on touch screens, where the system's own
 * selection menu takes the space above. The browser's context menu is left
 * alone. Returns a function that stops tracking.
 */
export function trackSelection(article: HTMLElement, toolbar: HTMLElement, actions: ToolbarActions): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  let current: { anchor: Anchor; quote: string } | undefined;
  let pressed = false;
  let timer = 0;

  const hide = () => {
    toolbar.hidden = true;
    current = undefined;
  };

  function update() {
    const selection = getSelection();
    if (pressed || !selection || selection.isCollapsed || !selection.rangeCount) return hide();
    const range = selection.getRangeAt(0);
    if (!article.contains(range.startContainer) || !article.contains(range.endContainer)) return hide();
    const anchor = anchorFromRange(article, range);
    if (!anchor) return hide();
    current = { anchor, quote: range.toString().trim() };
    const below = isCoarsePointer();
    toolbar.hidden = false;
    placeNear(toolbar, edgeRect(range, below ? 'last' : 'first'), below ? 'below' : 'above');
  }

  const schedule = () => {
    clearTimeout(timer);
    timer = window.setTimeout(update, SETTLE);
  };

  document.addEventListener('selectionchange', schedule, { signal });
  article.addEventListener('pointerdown', () => (pressed = true), { signal });
  document.addEventListener('pointerup', () => {
    if (!pressed) return;
    pressed = false;
    schedule();
  }, { signal });
  document.addEventListener('keydown', (event) => event.key === 'Escape' && hide(), { signal });
  // Pressing a button must not clear the selection it acts on.
  toolbar.addEventListener('pointerdown', (event) => event.preventDefault(), { signal });
  toolbar.addEventListener('click', (event) => {
    const action = (event.target as Element).closest<HTMLElement>('[data-action]')?.dataset.action;
    if (!current || !action) return;
    const { anchor, quote } = current;
    hide();
    if (action === 'comment') actions.comment(anchor);
    if (action === 'share') {
      getSelection()?.removeAllRanges();
      actions.share(anchor, quote);
    }
  }, { signal });

  return () => {
    controller.abort();
    clearTimeout(timer);
    hide();
  };
}
