/** Runs `init` on every page load, including client-router navigations. */
export function onPageLoad(init: () => void | (() => void)): void {
  let cleanup: void | (() => void);
  document.addEventListener('astro:page-load', () => {
    cleanup?.();
    cleanup = init();
  });
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs a DOM update inside a view transition where the browser supports one. */
export function withViewTransition(update: () => void): void {
  if (!document.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  document.startViewTransition(update);
}
