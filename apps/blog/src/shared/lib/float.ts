/** Room kept between a floating element and the window's edges. */
const EDGE = 12;

export type Side = 'above' | 'below';

/**
 * Places an absolutely positioned element (its containing block the page)
 * beside a rectangle of the viewport: on the preferred side when it fits
 * there, centered on the rectangle, kept inside the window horizontally.
 * Returns the side it went to.
 */
export function placeNear(floating: HTMLElement, target: DOMRect, prefer: Side, gap = 10): Side {
  // Layout size: an opening animation may still be scaling the element.
  const { offsetWidth: width, offsetHeight: height } = floating;
  const fitsAbove = target.top - gap - height >= EDGE;
  const fitsBelow = target.bottom + gap + height <= innerHeight - EDGE;
  const side: Side = prefer === 'above' ? (fitsAbove || !fitsBelow ? 'above' : 'below') : fitsBelow || !fitsAbove ? 'below' : 'above';
  const top = side === 'above' ? target.top - gap - height : target.bottom + gap;
  const left = Math.min(Math.max(target.left + target.width / 2 - width / 2, EDGE), innerWidth - EDGE - width);
  floating.style.left = `${Math.round(left + scrollX)}px`;
  floating.style.top = `${Math.round(top + scrollY)}px`;
  floating.dataset.side = side;
  return side;
}

/** Whether the reader points with a finger, where the system's own selection menu sits above the text. */
export const isCoarsePointer = () => matchMedia('(pointer: coarse)').matches;
