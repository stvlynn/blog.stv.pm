import { rangeFromAnchor, truncate, unwrap, wrapRange, type Anchor, type NoteErrorCode } from '@entities/highlight';
import type { Locale } from '@shared/i18n';
import { placeNear } from '@shared/lib';
import { fetchNotes, postNote } from '../api/notes';
import { captureSession, forgetSession, readSession, saveDraft, signInUrl, takeDraft } from '../model/session';
import { createNotesView } from './notes-view';

/** Characters of the passage the composer repeats above the field. */
const EXCERPT_LENGTH = 140;

export interface HighlightComments {
  /** Opens the composer for a passage the reader selected. */
  compose(anchor: Anchor): void;
  destroy(): void;
}

export interface CommentsContext {
  postId: string;
  locale: Locale;
}

type ErrorKey = 'session' | 'stale' | 'locked' | 'failed';
const errorKeys: Partial<Record<NoteErrorCode, ErrorKey>> = {
  SESSION_INVALID: 'session',
  ANCHOR_STALE: 'stale',
  DISCUSSION_LOCKED: 'locked',
};

/**
 * Inline comments: the post's comments that quote a passage, drawn beside it,
 * and a composer for new ones. Comments go to the post's giscus discussion
 * as the reader, through the Worker; the reader signs in through giscus.
 */
export function createHighlightComments(article: HTMLElement, root: HTMLElement, { postId, locale }: CommentsContext): HighlightComments {
  captureSession();

  const controller = new AbortController();
  const { signal } = controller;
  const labels = root.dataset;
  const composer = root.querySelector<HTMLFormElement>('[data-note-composer]')!;
  const quote = composer.querySelector<HTMLElement>('[data-composer-quote]')!;
  const field = composer.querySelector<HTMLTextAreaElement>('[data-composer-text]')!;
  const error = composer.querySelector<HTMLElement>('[data-composer-error]')!;
  const submit = composer.querySelector<HTMLButtonElement>('[data-composer-submit]')!;
  const signIn = composer.querySelector<HTMLButtonElement>('[data-composer-sign-in]')!;
  const rail = root.querySelector<HTMLElement>('[data-notes-rail]')!;
  const popover = root.querySelector<HTMLElement>('[data-notes-popover]')!;

  // Floating parts are placed in page coordinates, so they live on the page itself.
  const floating = [rail, popover, composer];
  document.body.append(...floating);

  const view = createNotesView(article, {
    rail,
    popover,
    template: root.querySelector<HTMLTemplateElement>('[data-note-template]')!,
    repliesLabel: labels.labelReplies!,
    lang: labels.lang!,
  });

  let current: { anchor: Anchor; pending: HTMLElement[] } | undefined;

  const showError = (key: ErrorKey | undefined) => {
    error.hidden = !key;
    error.textContent = key ? labels[`error${key[0].toUpperCase()}${key.slice(1)}`]! : '';
  };

  const showSignedIn = () => {
    const signedIn = Boolean(readSession());
    submit.hidden = !signedIn;
    signIn.hidden = signedIn;
  };

  function close() {
    composer.hidden = true;
    if (current) unwrap(current.pending);
    current = undefined;
    showError(undefined);
  }

  function compose(anchor: Anchor, text = '') {
    close();
    // Found again after closing: putting a previous passage back rejoins text nodes.
    const range = rangeFromAnchor(article, anchor);
    if (!range) return;
    const rect = range.getBoundingClientRect();
    quote.textContent = truncate(range.toString().replace(/\s+/g, ' ').trim(), EXCERPT_LENGTH);
    const pending = wrapRange(article, range, () => {
      const span = document.createElement('span');
      span.className = 'note-pending';
      return span;
    });
    current = { anchor, pending };
    getSelection()?.removeAllRanges();
    field.value = text;
    submit.disabled = false;
    showSignedIn();
    composer.hidden = false;
    placeNear(composer, rect, 'below');
    field.focus({ preventScroll: true });
  }

  composer.addEventListener('submit', async (event) => {
    event.preventDefault();
    const session = readSession();
    const text = field.value.trim();
    if (!current || !session || !text) return;
    submit.disabled = true;
    showError(undefined);
    const result = await postNote({ postId, locale, anchor: current.anchor, text, session });
    submit.disabled = false;
    if ('note' in result) {
      close();
      view.add([result.note]);
      return;
    }
    if (result.error === 'SESSION_INVALID') {
      forgetSession();
      showSignedIn();
    }
    showError(errorKeys[result.error] ?? 'failed');
  }, { signal });

  signIn.addEventListener('click', () => {
    if (!current) return;
    saveDraft({ postId, anchor: current.anchor, text: field.value });
    location.assign(signInUrl(new URL(location.pathname, location.origin).href));
  }, { signal });

  composer.querySelector('[data-composer-cancel]')!.addEventListener('click', close, { signal });
  composer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) composer.requestSubmit();
  }, { signal });
  document.addEventListener('pointerdown', (event) => {
    if (!composer.hidden && !composer.contains(event.target as Node) && !field.value.trim()) close();
  }, { signal });

  fetchNotes(postId).then((notes) => {
    if (signal.aborted) return;
    view.add(notes);
    // Back from signing in: the comment the reader was writing waits where they left it.
    const draft = takeDraft(postId);
    const range = draft && rangeFromAnchor(article, draft.anchor);
    if (draft && range) {
      range.startContainer.parentElement!.scrollIntoView({ block: 'center' });
      compose(draft.anchor, draft.text);
    }
  });

  return {
    compose: (anchor) => compose(anchor),
    destroy() {
      controller.abort();
      close();
      view.destroy();
      floating.forEach((element) => element.remove());
    },
  };
}
