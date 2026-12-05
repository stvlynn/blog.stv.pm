import { prefersReducedMotion } from '@shared/lib';

/** An element is read once it rises above the lower third of the window. */
const READING_LINE = '0px 0px -35% 0px';
/** Marks already in view when the page opens wait for the page to finish arriving. */
const ARRIVAL_DELAY = 260;

/** A pen keeps an even pace: the longer the mark, the longer the stroke, up to a limit. */
const STROKE = { base: 220, perPixel: 0.9, max: 1100 };
/** Wires in a figure are drawn one after another, overlapping. */
const WIRE = { duration: 480, stagger: 90, maxStagger: 900 };

const TARGETS = 'mark, u, figure.fig';
/** Dashed wires keep their own length: their dash pattern is written in canvas units. */
const SOLID_WIRES = 'figure.fig .fig-wire:not(.dashed)';

function strokeDuration(element: Element): number {
  const length = [...element.getClientRects()].reduce((sum, rect) => sum + rect.width, 0);
  return Math.min(STROKE.max, Math.round(STROKE.base + length * STROKE.perPixel));
}

function setTiming(element: Element, duration: number, delay: number) {
  const style = (element as HTMLElement | SVGElement).style;
  style.setProperty('--reveal-duration', `${duration}ms`);
  style.setProperty('--reveal-delay', `${delay}ms`);
}

function reveal(element: Element, delay: number) {
  if (element.matches('figure.fig')) {
    const solid = [...element.querySelectorAll('.fig-wire[pathLength]')];
    const step = solid.length > 1 ? Math.min(WIRE.stagger, WIRE.maxStagger / (solid.length - 1)) : 0;
    solid.forEach((wire, index) => setTiming(wire, WIRE.duration, delay + index * step));
    const drawn = delay + (solid.length ? (solid.length - 1) * step + WIRE.duration : 0);
    element.querySelectorAll('.fig-wire.dashed').forEach((wire) => setTiming(wire, WIRE.duration, drawn));
  } else {
    setTiming(element, strokeDuration(element), delay);
  }
  element.setAttribute('data-read', '');
}

/** Draws highlights, underlines and figure wires on as the reader reaches them. */
export function revealOnRead(article: HTMLElement): () => void {
  const targets = article.querySelectorAll(TARGETS);
  if (!targets.length || prefersReducedMotion()) return () => {};

  // Measured in one unit, a wire is drawn by its dash offset however long it is.
  article.querySelectorAll(SOLID_WIRES).forEach((wire) => wire.setAttribute('pathLength', '1'));

  let arriving = true;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      reveal(entry.target, arriving ? ARRIVAL_DELAY : 0);
    }
    arriving = false;
  }, { rootMargin: READING_LINE });

  targets.forEach((target) => observer.observe(target));
  return () => observer.disconnect();
}
