// The one page the arms, the hands and the ship are drawn on, and the pictures of the trial body. Whoever draws copies what he drew onto a canvas of his own, where it stays until it changes.
import { Page, canvas, load } from './units.js';
import list from './units.json';

const ART = import.meta.glob<string>('./art/*.webp', { query: '?url', import: 'default', eager: true });
export const art = (name: string): string => { const url = ART[`./art/${name}.webp`]; if (url === undefined) throw new Error(`no picture of ${name}`); return url; };

let page: Promise<Page> | null = null;
export const thePage = (): Promise<Page> => (page ??= load(list, art).then(() => new Page()));

/** Sharp enough on every screen, and never more than two dots to a pixel. */
export const dots = (dpr: number): number => Math.min(2, Math.max(1, dpr));
/** Draws on an empty page and takes the picture over. */
export function draw(p: Page, on: CanvasRenderingContext2D, w: number, h: number, d: number, what: () => void): void {
  p.open(w, h, d); what();
  const W = Math.round(w * d), H = Math.round(h * d); on.drawImage(canvas, 0, 0, W, H, 0, 0, W, H);
}
export function layer(name: string): readonly [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas'); c.className = name; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; return [c, c.getContext('2d')!];
}

/** Her skin at a place of the page, for what grows out of her. The body says it, and whoever draws an arm asks. */
export const skin: { at(x: number, y: number): readonly [number, number, number] } = { at: () => [0.83, 0.64, 0.58] };
