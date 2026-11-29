/**
 * Coordinates client-router View Transitions so only meaningful elements morph:
 *
 * - Topic switches (`/` ↔ `/topics/*`) pin the topic bar in place and swap the
 *   grid with a short, single-pass settle instead of detaching every cover.
 * - Opening or leaving a post morphs only that post's cover (`post-cover`).
 * - Above-the-fold images in the incoming document are pre-decoded before the
 *   transition starts so swapped cards never flash an empty placeholder.
 * - Marks `<html>` with `data-client-navigated` so initial-load entrance
 *   animations never replay when `data-astro-transition` clears at transition end.
 */
import { blogBasePath, postsBasePath } from '@shared/config/site';
import { stripLocale } from '@shared/i18n';

const EAGER_DECODE_LIMIT = 8;
const DECODE_BUDGET_MS = 120;

function postSlugOf(url: URL): string | null {
  if (!url.pathname.startsWith(`${blogBasePath}/`)) return null;
  const path = stripLocale(url.pathname);
  const prefix = `${postsBasePath}/`;
  if (!path.startsWith(prefix)) return null;
  const slug = path.slice(prefix.length).replace(/\/$/, '');
  return slug && !slug.includes('/') ? slug : null;
}

function isPostIndex(url: URL): boolean {
  if (!url.pathname.startsWith(`${blogBasePath}/`)) return false;
  const path = stripLocale(url.pathname);
  return path === '/' || path.startsWith('/topics/');
}

function clearDynamicNames(root: Document) {
  for (const el of root.querySelectorAll<HTMLElement>('[style*="view-transition-name"]')) {
    el.style.viewTransitionName = '';
  }
}

function predecodeEagerImages(doc: Document): Promise<unknown> {
  const images = [...doc.querySelectorAll<HTMLImageElement>('img[loading="eager"]')].slice(0, EAGER_DECODE_LIMIT);
  if (images.length === 0) return Promise.resolve();
  return Promise.race([
    Promise.all(
      images.map(async (img) => {
        const probe = new Image();
        if (img.sizes) probe.sizes = img.sizes;
        if (img.srcset) probe.srcset = img.srcset;
        probe.src = img.src;
        try {
          await probe.decode();
        } catch {
          // Ignore broken or cross-origin decode errors; never block navigation.
        }
      }),
    ),
    new Promise((resolve) => setTimeout(resolve, DECODE_BUDGET_MS)),
  ]);
}

export function initTransitions() {
  document.addEventListener('astro:before-preparation', (event) => {
    const originalLoader = event.loader;

    event.loader = async () => {
      await originalLoader();
      const next = event.newDocument;

      clearDynamicNames(document);
      clearDynamicNames(next);

      document.documentElement.dataset.clientNavigated = '';
      next.documentElement.dataset.clientNavigated = '';

      const topicSwitch = isPostIndex(event.from) && isPostIndex(event.to);
      const fromSlug = postSlugOf(event.from);
      const toSlug = postSlugOf(event.to);
      const morphSlug = toSlug ?? fromSlug;

      if (topicSwitch) {
        document.documentElement.dataset.transitionKind = 'topic';
        next.documentElement.dataset.transitionKind = 'topic';
        const currentBar = document.querySelector<HTMLElement>('[data-topic-bar]');
        const nextBar = next.querySelector<HTMLElement>('[data-topic-bar]');
        if (currentBar && nextBar) {
          currentBar.style.viewTransitionName = 'topic-bar';
          nextBar.style.viewTransitionName = 'topic-bar';
        }
      } else {
        delete document.documentElement.dataset.transitionKind;
        delete next.documentElement.dataset.transitionKind;

        if (morphSlug) {
          const selector = `[data-post-cover="${CSS.escape(morphSlug)}"]`;
          const currentCover = document.querySelector<HTMLElement>(selector);
          const nextCover = next.querySelector<HTMLElement>(selector);
          if (currentCover && nextCover) {
            currentCover.style.viewTransitionName = 'post-cover';
            nextCover.style.viewTransitionName = 'post-cover';
          }
        }
      }

      await predecodeEagerImages(next);
    };
  });
}
