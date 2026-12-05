/**
 * Fits text to a box before it is laid out, for the images the site draws
 * (the Open Graph cards at build time, the highlight cards in the Worker),
 * where nothing can measure the text first. Advances are approximate.
 */

const CJK_RANGES = '\\u2e80-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef\\u3000-\\u303f';
const CJK = new RegExp(`[${CJK_RANGES}]`, 'u');
/** Units a line can break between: each CJK character, runs of space, other words. */
const BREAK_UNIT = new RegExp(`[${CJK_RANGES}]|\\s+|[^\\s${CJK_RANGES}]+`, 'gu');

/** Punctuation that may not start a line, and punctuation that may not end one. */
const CLOSING = /^[，。、；：！？）」』”’》〉】,.;:!?)\]]$/u;
const OPENING = /^[（「『“‘《〈【(\[]$/u;

/**
 * The text as the units a line may break between, `\n` kept as its own
 * unit. Closing punctuation stays with the unit before it and opening
 * punctuation with the unit after it, as Chinese typesetting requires.
 */
export function breakUnits(text: string): string[] {
  const units: string[] = [];
  let pending = '';
  for (const part of text.split(/(\n)/)) {
    for (const unit of part === '\n' ? [part] : (part.match(BREAK_UNIT) ?? [])) {
      if (OPENING.test(unit)) {
        pending += unit;
      } else if (CLOSING.test(unit) && units.length && units.at(-1) !== '\n' && !pending) {
        units[units.length - 1] += unit;
      } else {
        units.push(pending + unit);
        pending = '';
      }
    }
  }
  if (pending) units.push(pending);
  return units;
}

/** Approximate advance of a character in em. */
export const advance = (char: string) =>
  CJK.test(char) ? 1 : /\s/.test(char) ? 0.26 : /[A-Z0-9]/.test(char) ? 0.66 : /[iljft.,:;'!|()]/.test(char) ? 0.32 : 0.54;

/** Lines the text takes at a size in a width; each `\n` starts a new line. */
export function lineCount(text: string, size: number, width: number): number {
  return text.split('\n').reduce((total, paragraph) => total + paragraphLines(paragraph, size, width), 0);
}

function paragraphLines(text: string, size: number, width: number): number {
  const tokens = breakUnits(text);
  let lines = 1;
  let used = 0;
  for (const token of tokens) {
    const tokenWidth = [...token].reduce((sum, char) => sum + advance(char), 0) * size;
    if (/^\s+$/.test(token)) {
      if (used > 0) used += tokenWidth;
      continue;
    }
    if (used > 0 && used + tokenWidth > width) {
      lines += 1;
      used = 0;
    }
    used += tokenWidth;
  }
  return lines;
}

export interface TextFit {
  size: number;
  lines: number;
}

/** The largest size the text fits at in so many lines; the smallest one clamps. */
export function fitText(text: string, width: number, { sizes, lines }: { sizes: readonly number[]; lines: number }): TextFit {
  const size = sizes.find((candidate) => lineCount(text, candidate, width) <= lines) ?? sizes.at(-1)!;
  return { size, lines };
}

/** The characters of `text` that fill about `lines` lines at a size, from its start or its end. */
export function charsForLines(text: string, size: number, width: number, lines: number, from: 'start' | 'end'): string {
  const chars = [...text];
  const budget = (width / size) * lines;
  let used = 0;
  const kept: string[] = [];
  const order = from === 'start' ? chars : [...chars].reverse();
  for (const char of order) {
    used += advance(char);
    if (used > budget) break;
    kept.push(char);
  }
  return (from === 'start' ? kept : kept.reverse()).join('');
}
