import { prefersReducedMotion } from '@shared/lib';

/**
 * Makes every `[data-scroll-top]` control return the reader to the top of the
 * page. The scroll glides (and a wheel or touch can take it over mid-way)
 * unless the reader prefers reduced motion. Focus moves to the page's title,
 * so keyboard readers continue from where the page now shows them.
 */
export function initScrollToTop() {
  document.addEventListener('click', (event) => {
    const control = (event.target as Element).closest('[data-scroll-top]');
    if (!control) return;
    event.preventDefault();
    scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    const title = document.querySelector<HTMLElement>('main h1');
    if (!title) return;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  });
}
