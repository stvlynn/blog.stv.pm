import { parseAnchor, rangeFromAnchor, unwrap, wrapRange, type Note } from '@entities/highlight';
import { placeNear } from '@shared/lib';

/** The rail beside the column: its width and its distance from the text. */
const RAIL = { width: 200, gap: 32, edge: 12 };
/** Space between stacked cards in the rail. */
const CARD_GAP = 10;

export interface NotesViewParts {
  rail: HTMLElement;
  popover: HTMLElement;
  template: HTMLTemplateElement;
  /** The reply count's wording, with `{n}` for the count. */
  repliesLabel: string;
  /** BCP 47 tag the dates are written in. */
  lang: string;
}

export interface NotesView {
  /** Draws these notes over the ones already shown. */
  add(notes: readonly Note[]): void;
  /** Lays the rail out again, after the column moved. */
  layout(): void;
  destroy(): void;
}

/**
 * Comments beside the passages they are about. Each commented passage gets
 * a dashed underline. Where the window leaves room beside the column, the
 * comments stand in a rail next to their passages, stacked so none
 * overlaps; elsewhere a passage opens its comments in a popover.
 */
export function createNotesView(article: HTMLElement, parts: NotesViewParts): NotesView {
  const { rail, popover, template } = parts;
  const controller = new AbortController();
  const { signal } = controller;
  const marks = new Map<string, HTMLElement[]>();
  const cards = new Map<string, HTMLElement>();
  const notes: Note[] = [];
  const dates = new Intl.DateTimeFormat(parts.lang, { dateStyle: 'medium' });

  const hasRoom = () => article.getBoundingClientRect().left - RAIL.gap - RAIL.width >= RAIL.edge;

  function card(note: Note): HTMLElement {
    const fragment = template.content.cloneNode(true) as DocumentFragment;
    const element = fragment.firstElementChild as HTMLElement;
    element.dataset.note = note.id;
    const avatar = element.querySelector<HTMLImageElement>('[data-note-avatar]')!;
    avatar.src = `${note.author.avatarUrl}${note.author.avatarUrl.includes('?') ? '&' : '?'}s=40`;
    const login = element.querySelector<HTMLAnchorElement>('[data-note-login]')!;
    login.href = note.author.url;
    login.textContent = note.author.login;
    element.querySelector<HTMLAnchorElement>('[data-note-date]')!.href = note.url;
    const time = element.querySelector<HTMLTimeElement>('[data-note-time]')!;
    time.dateTime = note.createdAt;
    time.textContent = dates.format(new Date(note.createdAt));
    // GitHub renders and sanitizes comment bodies; the API passes that HTML on.
    element.querySelector<HTMLElement>('[data-note-body]')!.innerHTML = note.html;
    element.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
      link.target = '_blank';
      link.rel = 'noopener';
    });
    if (note.replies > 0) {
      const replies = element.querySelector<HTMLAnchorElement>('[data-note-replies]')!;
      replies.hidden = false;
      replies.href = note.url;
      replies.target = '_blank';
      replies.rel = 'noopener';
      replies.textContent = parts.repliesLabel.replace('{n}', String(note.replies));
    }
    return element;
  }

  const setActive = (id: string, active: boolean) => {
    for (const element of [...(marks.get(id) ?? []), cards.get(id)]) element?.toggleAttribute('data-active', active);
  };

  function mark(note: Note): boolean {
    const anchor = parseAnchor(note.anchor);
    const range = anchor && rangeFromAnchor(article, anchor);
    if (!range) return false;
    const spans = wrapRange(article, range, () => {
      const span = document.createElement('span');
      span.className = 'note-mark';
      span.dataset.note = note.id;
      return span;
    });
    if (!spans.length) return false;
    // The first piece takes focus; the rest are the same passage.
    spans[0].tabIndex = 0;
    spans[0].setAttribute('role', 'button');
    spans[0].setAttribute('aria-haspopup', 'dialog');
    marks.set(note.id, spans);
    return true;
  }

  function layout() {
    const room = hasRoom() && notes.length > 0;
    rail.hidden = !room;
    if (!room) return;
    rail.style.left = `${Math.round(article.getBoundingClientRect().left + scrollX - RAIL.gap - RAIL.width)}px`;
    const placed = notes
      .map((note) => ({ note, top: marks.get(note.id)![0].getBoundingClientRect().top + scrollY }))
      .sort((a, b) => a.top - b.top);
    let floor = 0;
    for (const { note, top } of placed) {
      const element = cards.get(note.id)!;
      const y = Math.max(top - 10, floor);
      element.style.top = `${Math.round(y)}px`;
      floor = y + element.offsetHeight + CARD_GAP;
    }
  }

  /** The notes a mark belongs to, the innermost first: passages can overlap. */
  const notesAt = (target: Element) => {
    const ids: string[] = [];
    for (let element = target.closest<HTMLElement>('.note-mark'); element; element = element.parentElement?.closest<HTMLElement>('.note-mark') ?? null) {
      ids.push(element.dataset.note!);
    }
    return ids;
  };

  function closePopover() {
    popover.hidden = true;
    popover.replaceChildren();
  }

  function openPopover(target: HTMLElement, ids: string[]) {
    popover.replaceChildren(...ids.map((id) => card(notes.find((note) => note.id === id)!)));
    popover.hidden = false;
    placeNear(popover, target.getBoundingClientRect(), 'below');
  }

  function activate(target: HTMLElement) {
    const ids = notesAt(target);
    if (!ids.length) return;
    if (!rail.hidden) {
      const element = cards.get(ids[0])!;
      element.focus({ preventScroll: true });
      setActive(ids[0], true);
      return;
    }
    openPopover(target, ids);
  }

  article.addEventListener('click', (event) => {
    const target = (event.target as Element).closest<HTMLElement>('.note-mark');
    // A click that ends a selection is the reader selecting, not opening comments.
    if (!target || !getSelection()?.isCollapsed) return;
    activate(target);
  }, { signal });
  article.addEventListener('keydown', (event) => {
    const target = (event.target as Element).closest<HTMLElement>('.note-mark');
    if (!target || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    activate(target);
  }, { signal });
  for (const type of ['pointerover', 'pointerout'] as const) {
    const handler = (event: PointerEvent) => {
      const id = (event.target as Element).closest<HTMLElement>('.note-mark, .note')?.dataset.note;
      if (id) setActive(id, type === 'pointerover');
    };
    article.addEventListener(type, handler, { signal });
    rail.addEventListener(type, handler, { signal });
  }
  rail.addEventListener('focusout', (event) => {
    const id = (event.target as HTMLElement).dataset.note;
    if (id) setActive(id, false);
  }, { signal });
  document.addEventListener('pointerdown', (event) => {
    if (!popover.hidden && !popover.contains(event.target as Node) && !(event.target as Element).closest('.note-mark')) closePopover();
  }, { signal });
  document.addEventListener('keydown', (event) => event.key === 'Escape' && !popover.hidden && closePopover(), { signal });

  const resize = new ResizeObserver(() => layout());
  resize.observe(article);
  addEventListener('resize', () => layout(), { signal });

  return {
    add(added) {
      for (const note of added) {
        if (cards.has(note.id) || !mark(note)) continue;
        notes.push(note);
        const element = card(note);
        cards.set(note.id, element);
        rail.append(element);
      }
      layout();
    },
    layout,
    destroy() {
      controller.abort();
      resize.disconnect();
      closePopover();
      for (const spans of marks.values()) unwrap(spans);
      rail.replaceChildren();
    },
  };
}
