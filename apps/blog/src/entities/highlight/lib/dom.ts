import { TEXT_BLOCK_ATTRIBUTE, type Anchor, type Position } from '../model/anchor';

/**
 * Between anchors and the article's DOM. Offsets are counted the way
 * `Range.toString()` and `textContent` count, which matches how the build
 * reads each block's text.
 */

const BLOCK = `[${TEXT_BLOCK_ATTRIBUTE}]`;
/** Text the reader cannot select sensibly: rendered math repeats itself as MathML. */
const OPAQUE = '.katex, .katex-display';

const blockNumber = (block: Element) => Number(block.getAttribute(TEXT_BLOCK_ATTRIBUTE));

function blockOf(node: Node, article: HTMLElement): HTMLElement | null {
  const element = node instanceof Element ? node : node.parentElement;
  const block = element?.closest<HTMLElement>(BLOCK);
  return block && article.contains(block) ? block : null;
}

function offsetIn(block: HTMLElement, node: Node, offset: number): number {
  const range = document.createRange();
  range.setStart(block, 0);
  range.setEnd(node, offset);
  return range.toString().length;
}

/** Moves a position past whitespace at the edge of a selection. */
function trimmed(text: string, from: number, to: number): [number, number] {
  while (from < to && /\s/.test(text[from])) from++;
  while (to > from && /\s/.test(text[to - 1])) to--;
  return [from, to];
}

/**
 * The anchor of a selection inside the article, or `undefined` when it holds
 * no text of any block. A selection that starts or ends between blocks is
 * pulled in to the nearest block it covers.
 */
export function anchorFromRange(article: HTMLElement, range: Range): Anchor | undefined {
  const covered = [...article.querySelectorAll<HTMLElement>(BLOCK)].filter((block) => range.intersectsNode(block));
  if (!covered.length) return undefined;

  const startBlock = blockOf(range.startContainer, article) ?? covered[0];
  const endBlock = blockOf(range.endContainer, article) ?? covered.at(-1)!;
  let start: Position = {
    block: blockNumber(startBlock),
    offset: startBlock.contains(range.startContainer) ? offsetIn(startBlock, range.startContainer, range.startOffset) : 0,
  };
  let end: Position = {
    block: blockNumber(endBlock),
    offset: endBlock.contains(range.endContainer) ? offsetIn(endBlock, range.endContainer, range.endOffset) : endBlock.textContent!.length,
  };

  const startText = startBlock.textContent!;
  const endText = endBlock.textContent!;
  if (start.block === end.block) {
    const [from, to] = trimmed(startText, start.offset, end.offset);
    start = { ...start, offset: from };
    end = { ...end, offset: to };
  } else {
    start = { ...start, offset: trimmed(startText, start.offset, startText.length)[0] };
    end = { ...end, offset: trimmed(endText, 0, end.offset)[1] };
  }
  if (start.block > end.block || (start.block === end.block && start.offset >= end.offset)) return undefined;
  return { start, end };
}

function locate(block: HTMLElement, offset: number): { node: Node; offset: number } {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let remaining = offset;
  let last: Text | null = null;
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (remaining <= node.data.length) return { node, offset: remaining };
    remaining -= node.data.length;
    last = node;
  }
  return last ? { node: last, offset: last.data.length } : { node: block, offset: 0 };
}

/** The live range an anchor names, or `undefined` when the article no longer has it. */
export function rangeFromAnchor(article: HTMLElement, { start, end }: Anchor): Range | undefined {
  const first = article.querySelector<HTMLElement>(`[${TEXT_BLOCK_ATTRIBUTE}="${start.block}"]`);
  const last = article.querySelector<HTMLElement>(`[${TEXT_BLOCK_ATTRIBUTE}="${end.block}"]`);
  if (!first || !last) return undefined;
  if (start.offset > first.textContent!.length || end.offset > last.textContent!.length) return undefined;
  const from = locate(first, start.offset);
  const to = locate(last, end.offset);
  const range = document.createRange();
  range.setStart(from.node, from.offset);
  range.setEnd(to.node, to.offset);
  return range;
}

/**
 * Wraps the text a range covers in elements made by `make`, one per text
 * node, splitting nodes at the range's ends. Text outside any block (the
 * whitespace between them) and inside rendered math is left alone.
 */
export function wrapRange(article: HTMLElement, range: Range, make: () => HTMLElement): HTMLElement[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(range.commonAncestorContainer, NodeFilter.SHOW_TEXT);
  if (range.commonAncestorContainer instanceof Text) nodes.push(range.commonAncestorContainer);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (range.intersectsNode(node)) nodes.push(node);
  }

  // Measured before any node is split: splitting moves the range's ends.
  const segments = nodes
    .filter((node) => blockOf(node, article) && !node.parentElement?.closest(OPAQUE))
    .map((node) => ({
      node,
      from: node === range.startContainer ? range.startOffset : 0,
      to: node === range.endContainer ? range.endOffset : node.data.length,
    }))
    .filter(({ node, from, to }) => to > from && node.data.slice(from, to).trim());

  const wrappers: HTMLElement[] = [];
  for (let { node, from, to } of segments) {
    if (to < node.data.length) node.splitText(to);
    if (from > 0) node = node.splitText(from);
    const wrapper = make();
    node.replaceWith(wrapper);
    wrapper.append(node);
    wrappers.push(wrapper);
  }
  return wrappers;
}

/** Puts wrapped text back as it was. */
export function unwrap(wrappers: readonly HTMLElement[]): void {
  for (const wrapper of wrappers) {
    const parent = wrapper.parentNode;
    if (!parent) continue;
    wrapper.replaceWith(...wrapper.childNodes);
    parent.normalize();
  }
}
