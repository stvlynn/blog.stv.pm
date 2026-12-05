/*
 * satori 0.32, aliased: later releases shape text with HarfBuzz, which they
 * compile from bytes embedded in the bundle, and Workers do not allow
 * compiling WebAssembly at run time. The build's cards use current satori.
 */
import satori, { init as initSatori, type Font } from 'satori-worker/standalone';
import { initWasm, Resvg } from '@resvg/resvg-wasm';
// Wrangler bundles `.wasm` imports as compiled modules.
import layoutWasm from 'satori-worker/yoga.wasm';
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm';
import type { CardNode } from '../domain/quote-card';

let ready: Promise<void> | undefined;
const initialize = () => (ready ??= Promise.all([initSatori(layoutWasm), initWasm(resvgWasm)]).then(() => undefined));

/** Lays out a card with satori and draws it to PNG with resvg. */
export async function renderPng(tree: CardNode, size: { width: number; height: number }, fonts: Font[]): Promise<Uint8Array> {
  await initialize();
  // satori takes a React element; a plain object of the same shape is one.
  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], { ...size, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: size.width } }).render().asPng();
}
