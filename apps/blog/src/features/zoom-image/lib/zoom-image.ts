import { prefersReducedMotion } from '@shared/lib';

const DURATION_MS = 420;
const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const MARGIN = 24;

/**
 * Click an article image to lift it out of the page to fit the viewport; click,
 * scroll or Escape puts it back. The image travels from its place in the
 * column (a FLIP animation), so it is clear where it came from.
 */
export function enableImageZoom(root: ParentNode, closeLabel: string): () => void {
  const controller = new AbortController();
  root.addEventListener('click', (event) => {
    const image = (event.target as HTMLElement).closest<HTMLImageElement>('.figure img, .gallery-item img');
    if (image && !image.closest('a')) zoom(image, closeLabel);
  }, { signal: controller.signal });
  return () => controller.abort();
}

function zoom(image: HTMLImageElement, closeLabel: string) {
  const from = image.getBoundingClientRect();
  const ratio = image.naturalWidth / image.naturalHeight;
  const maxW = innerWidth - MARGIN * 2;
  const maxH = innerHeight - MARGIN * 2;
  const width = Math.min(maxW, maxH * ratio, image.naturalWidth);
  const height = width / ratio;
  const to = { left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height };

  const overlay = document.createElement('button');
  overlay.type = 'button';
  overlay.className = 'zoom-overlay';
  overlay.ariaLabel = closeLabel;
  const clone = document.createElement('img');
  clone.src = image.currentSrc || image.src;
  clone.alt = image.alt;
  clone.className = 'zoom-image';
  Object.assign(clone.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
  overlay.append(clone);
  document.body.append(overlay);
  image.style.visibility = 'hidden';

  const delta = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
  const duration = prefersReducedMotion() ? 0 : DURATION_MS;
  clone.animate([{ transform: delta, borderRadius: '18px' }, { transform: 'none', borderRadius: '6px' }], { duration, easing: EASE, fill: 'both' });
  overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: EASE, fill: 'both' });
  overlay.focus({ preventScroll: true });

  const close = () => {
    removeEventListener('scroll', close);
    removeEventListener('keydown', onKey);
    const back = image.getBoundingClientRect();
    const reverse = `translate(${back.left - to.left}px, ${back.top - to.top}px) scale(${back.width / to.width})`;
    overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: EASE, fill: 'both' });
    clone.animate([{ transform: 'none', borderRadius: '6px' }, { transform: reverse, borderRadius: '18px' }], { duration, easing: EASE, fill: 'both' })
      .finished.then(() => {
        image.style.visibility = '';
        overlay.remove();
      });
  };
  const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();
  overlay.addEventListener('click', close, { once: true });
  addEventListener('scroll', close, { once: true, passive: true });
  addEventListener('keydown', onKey);
}
