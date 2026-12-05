import { highlightUrl, quoteCardPath, type Anchor } from '@entities/highlight';

/** How long "Link copied" stays before the button reads "Copy link" again. */
const COPIED_FOR = 1800;

export interface ShareContext {
  postId: string;
  /** The locale's blog base, `/blog` or `/blog/en`, which the card's words follow. */
  localeBase: string;
}

export interface ShareDialog {
  open(anchor: Anchor, quote: string): void;
  destroy(): void;
}

/**
 * The share dialog: the passage's portrait card, drawn by the Worker, to
 * save, and a link to the passage to copy. The link opens the post with the
 * passage marked and previews as the passage's card.
 */
export function createShareDialog(dialog: HTMLDialogElement, { postId, localeBase }: ShareContext): ShareDialog {
  const controller = new AbortController();
  const { signal } = controller;
  const preview = dialog.querySelector<HTMLElement>('[data-share-preview]')!;
  const card = dialog.querySelector<HTMLImageElement>('[data-share-card]')!;
  const failed = dialog.querySelector<HTMLElement>('[data-share-failed]')!;
  const save = dialog.querySelector<HTMLAnchorElement>('[data-share-save]')!;
  const copy = dialog.querySelector<HTMLButtonElement>('[data-share-copy]')!;
  const copyLabel = dialog.querySelector<HTMLElement>('[data-share-copy-label]')!;
  const { labelCopy, labelCopied } = dialog.dataset;

  let link = '';
  let copiedTimer = 0;

  const setState = (state: 'loading' | 'ready' | 'failed') => {
    preview.dataset.state = state;
    failed.hidden = state !== 'failed';
    save.setAttribute('aria-disabled', String(state !== 'ready'));
  };

  card.addEventListener('load', () => setState('ready'), { signal });
  card.addEventListener('error', () => setState('failed'), { signal });
  copy.addEventListener('click', async () => {
    await navigator.clipboard.writeText(link);
    copyLabel.textContent = labelCopied!;
    clearTimeout(copiedTimer);
    copiedTimer = window.setTimeout(() => (copyLabel.textContent = labelCopy!), COPIED_FOR);
  }, { signal });
  dialog.addEventListener('click', (event) => event.target === dialog && dialog.close(), { signal });

  return {
    open(anchor, quote) {
      link = highlightUrl(new URL(location.pathname, location.origin).href, anchor);
      const src = quoteCardPath(localeBase, 'story', postId, anchor);
      setState('loading');
      card.alt = quote;
      card.src = src;
      save.href = src;
      save.download = `${postId}-${anchor.start.block}-${anchor.start.offset}.png`;
      copyLabel.textContent = labelCopy!;
      dialog.showModal();
      if (card.complete && card.naturalWidth) setState('ready');
    },
    destroy() {
      controller.abort();
      clearTimeout(copiedTimer);
      if (dialog.open) dialog.close();
    },
  };
}
