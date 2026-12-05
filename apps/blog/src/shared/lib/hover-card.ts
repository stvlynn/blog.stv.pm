import { placeNear } from './float';

export interface HoverCardSource {
  /** The elements inside the root that open the card. */
  selector: string;
  /** The card's content for this element; null when it has nothing to show. */
  render(trigger: HTMLElement): Node | null;
  /** Whether a tap opens the card as well. A link leaves taps to the link. */
  opensOnTap?: boolean;
}

/** How long the pointer rests on an element before its card opens, and how long it may wander off before the card closes. */
const OPEN_DELAY = 450;
const CLOSE_DELAY = 220;
/** Moving from one element to the next while a card is open, or just closed, opens the next almost at once. */
const WARM_DELAY = 70;
const WARM_FOR = 400;

/**
 * One floating card (`card`, shown while it has `data-open`) for elements in `root`, opened by resting the pointer on
 * one, by focusing it from the keyboard, or, for sources that allow it, by
 * tapping it. The card stays open while the pointer is over it, and closes
 * on Escape, when text is being selected, or when the window resizes.
 * Returns the cleanup.
 */
export function hoverCards(root: HTMLElement, card: HTMLElement, sources: readonly HoverCardSource[]): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const selector = sources.map((source) => source.selector).join(',');
  let current: HTMLElement | null = null;
  /** The element whose card is about to open. */
  let pending: HTMLElement | null = null;
  let timer = 0;
  let closedAt = 0;
  let pointerType = '';

  const sourceOf = (trigger: HTMLElement) => sources.find((source) => trigger.matches(source.selector))!;
  const triggerAt = (target: EventTarget | null) =>
    target instanceof Element ? (target.closest<HTMLElement>(selector) ?? null) : null;
  const isWarm = () => current !== null || performance.now() - closedAt < WARM_FOR;
  const later = (run: () => void, delay: number, next: HTMLElement | null = null) => {
    clearTimeout(timer);
    pending = next;
    timer = window.setTimeout(() => {
      pending = null;
      run();
    }, delay);
  };
  const cancel = () => {
    clearTimeout(timer);
    pending = null;
  };

  /** The line of the element nearest the pointer: a link may wrap onto two lines. */
  function anchorRect(trigger: HTMLElement, y?: number): DOMRect {
    const rects = [...trigger.getClientRects()];
    return (y === undefined ? undefined : rects.find((rect) => y >= rect.top && y <= rect.bottom)) ?? rects[0] ?? trigger.getBoundingClientRect();
  }

  function open(trigger: HTMLElement, y?: number) {
    cancel();
    const content = sourceOf(trigger).render(trigger);
    if (!content) return;
    current?.removeAttribute('data-card-open');
    card.replaceChildren(content);
    // The card repeats what the page already offers; keyboard and screen reader users reach that instead.
    card.querySelectorAll<HTMLElement>('a, button').forEach((element) => (element.tabIndex = -1));
    card.toggleAttribute('data-open', true);
    placeNear(card, anchorRect(trigger, y), 'below', 8);
    trigger.setAttribute('data-card-open', '');
    current = trigger;
  }

  function close() {
    cancel();
    if (!current) return;
    current.removeAttribute('data-card-open');
    current = null;
    card.removeAttribute('data-open');
    closedAt = performance.now();
  }

  root.addEventListener(
    'pointerover',
    (event) => {
      if (event.pointerType === 'touch' || event.buttons) return;
      const trigger = triggerAt(event.target);
      if (!trigger) return;
      if (trigger === current) return cancel();
      if (trigger === pending || !getSelection()?.isCollapsed) return;
      const y = event.clientY;
      later(() => open(trigger, y), isWarm() ? WARM_DELAY : OPEN_DELAY, trigger);
    },
    { signal },
  );
  root.addEventListener(
    'pointerout',
    (event) => {
      if (event.pointerType === 'touch') return;
      const trigger = triggerAt(event.target);
      if (!trigger || trigger.contains(event.relatedTarget as Node | null)) return;
      if (card.contains(event.relatedTarget as Node | null)) return cancel();
      if (current) later(close, CLOSE_DELAY);
      else cancel();
    },
    { signal },
  );
  card.addEventListener('pointerenter', cancel, { signal });
  card.addEventListener(
    'pointerleave',
    (event) => {
      if (current && !current.contains(event.relatedTarget as Node | null)) later(close, CLOSE_DELAY);
    },
    { signal },
  );

  root.addEventListener(
    'focusin',
    (event) => {
      const trigger = triggerAt(event.target);
      if (trigger && trigger.matches(':focus-visible')) open(trigger);
    },
    { signal },
  );
  root.addEventListener(
    'focusout',
    (event) => {
      if (current && triggerAt(event.target) === current && current.matches(':focus-visible')) close();
    },
    { signal },
  );

  document.addEventListener(
    'pointerdown',
    (event) => {
      pointerType = event.pointerType;
      const target = event.target as Node;
      if (current && !card.contains(target) && !current.contains(target)) close();
    },
    { signal },
  );
  root.addEventListener(
    'click',
    (event) => {
      const trigger = triggerAt(event.target);
      if (!trigger) return;
      if (!sourceOf(trigger).opensOnTap) return close();
      // A click that ends a selection is the reader selecting.
      if (!getSelection()?.isCollapsed) return;
      if (trigger === current && pointerType === 'touch') return close();
      open(trigger, event.clientY || undefined);
    },
    { signal },
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && current) close();
    },
    { signal },
  );
  document.addEventListener(
    'selectionchange',
    () => {
      if (!getSelection()?.isCollapsed) close();
    },
    { signal },
  );
  addEventListener('resize', close, { signal });

  return () => {
    controller.abort();
    close();
  };
}
