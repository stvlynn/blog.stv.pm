/**
 * Runs `init` on every page load, including client-router navigations. A
 * page without the client router (the homepage) never fires
 * `astro:page-load`, so there `init` runs once, as the module loads.
 */
export function onPageLoad(init: () => void | (() => void)): void {
  if (!document.querySelector('meta[name="astro-view-transitions-enabled"]')) {
    init();
    return;
  }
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
