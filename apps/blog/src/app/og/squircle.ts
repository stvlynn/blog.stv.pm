/**
 * Sunbeam's continuous corner as an SVG path: CSS `corner-shape: squircle`,
 * a superellipse of exponent 4, drawn at 1.5 times the nominal radius, the
 * way `rounded-continuous-*` sets it where the browser supports it.
 */
const EXPONENT = 4;
const RADIUS_SCALE = 1.5;
const STEPS = 24;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function squircle({ x, y, width, height }: Box, radius: number): string {
  const r = Math.min(radius * RADIUS_SCALE, width / 2, height / 2);
  const corners: Array<[number, number, number]> = [
    [x + width - r, y + r, -Math.PI / 2],
    [x + width - r, y + height - r, 0],
    [x + r, y + height - r, Math.PI / 2],
    [x + r, y + r, Math.PI],
  ];
  const points: string[] = [];
  for (const [cx, cy, start] of corners) {
    for (let step = 0; step <= STEPS; step += 1) {
      const angle = start + (step / STEPS) * (Math.PI / 2);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const px = cx + r * Math.sign(cos) * Math.abs(cos) ** (2 / EXPONENT);
      const py = cy + r * Math.sign(sin) * Math.abs(sin) ** (2 / EXPONENT);
      points.push(`${px.toFixed(2)} ${py.toFixed(2)}`);
    }
  }
  return `M${points.join('L')}Z`;
}

export const inset = (box: Box, by: number): Box => ({
  x: box.x + by,
  y: box.y + by,
  width: box.width - 2 * by,
  height: box.height - 2 * by,
});
