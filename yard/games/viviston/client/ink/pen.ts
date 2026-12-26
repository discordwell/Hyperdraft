// A canvas whose signs are drawn in ink: whatever colour of the look before its strokes and fills are given, they are made in one of
// the three inks (`inks.ts`), its letters are the comic's, and nothing on it glows or throws a shadow. The board's own drawing need not know.

import { inkOf } from "./inks.ts";

type G = CanvasRenderingContext2D;
export const CAPS = '"Hold Fast Caps"', HAND = '"Hold Fast Hand"';
/** Names and numbers in the comic's small capitals, whatever is a sentence in the same hand's mixed letters. */
export const lettered = (font: string): string => font.replace(/"?Averia Serif"?|"?Bodoni"?/g, font.includes("italic") ? HAND : CAPS).replace(/"?Averia Sans"?/g, HAND);
const letters = new Map<string, string>();

const sizeOf = (font: string): number => +(/([\d.]+)px/.exec(font)?.[1] ?? 16);
/** The same canvas with an inked pen. */
export function penned(g: G): G {
  const of = CanvasRenderingContext2D.prototype, own = <K extends keyof G>(name: K): PropertyDescriptor => Object.getOwnPropertyDescriptor(of, name)!;
  const [fill, stroke, font] = [own("fillStyle"), own("strokeStyle"), own("font")], ink = (d: PropertyDescriptor): PropertyDescriptor => ({ get: () => d.get!.call(g), set: (v: unknown) => d.set!.call(g, typeof v === "string" ? inkOf(v) : v) });
  Object.defineProperties(g, {
    fillStyle: ink(fill), strokeStyle: ink(stroke),
    font: { get: () => font.get!.call(g), set: (v: string) => { let is = letters.get(v); if (is === undefined) { if (letters.size > 800) letters.clear(); letters.set(v, (is = lettered(v))); } font.set!.call(g, is); } },
    shadowBlur: { get: () => 0, set: () => undefined }, shadowColor: { get: () => "transparent", set: () => undefined },
    // The rim of paper round a letter is never thinner than two dots on each side.
    strokeText: { value(text: string, x: number, y: number, wide?: number) { g.save(); g.lineWidth = Math.max(4.4, g.lineWidth); of.strokeText.call(g, text, x, y, ...(wide === undefined ? [] : [wide])); g.restore(); } },
    // The hand has one weight: what is to be bold is gone over once more.
    fillText: { value(text: string, x: number, y: number, wide?: number) {
      const is: string = font.get!.call(g);
      const px = sizeOf(is); if (px < 22 || /^(italic )?(bold|[67]00)/.test(is)) { g.save(); stroke.set!.call(g, fill.get!.call(g)); g.setLineDash([]); g.lineWidth = 0.034 * px; g.lineJoin = "round"; of.strokeText.call(g, text, x, y, ...(wide === undefined ? [] : [wide])); g.restore(); }
      of.fillText.call(g, text, x, y, ...(wide === undefined ? [] : [wide]));
    } },
  });
  return g;
}
