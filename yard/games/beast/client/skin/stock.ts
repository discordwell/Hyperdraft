// The film everybody but him is in (2026-12-27, the owner: "it's interesting to have the *rest* of the world have a Foundation
// aesthetic while [the Beast] is off doing his own thing"): hardly a colour left, and the light of old strip lights on it.
// What is drawn in 3D goes through film.ts; what a page paints flat, or draws in a room's own light, through here. No three.

/** How much colour is left, how far the darks are lifted (a power: 1 leaves them), and what the light is, in linear light. */
export type Stock = { readonly keeps: number; readonly lifts: number; readonly light: readonly [r: number, g: number, b: number] };
/** A room's, and that of whoever stands in it. */
export const STOCK = { room: { keeps: 0.2, lifts: 0.8, light: [0.96, 1.02, 0.86] }, figure: { keeps: 0.45, lifts: 0.92, light: [0.98, 1.01, 0.9] } } as const satisfies Readonly<Record<string, Stock>>;
export const LUMA = [0.2126, 0.7152, 0.0722] as const;

const linear = (x: number): number => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const seen = (x: number): number => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const hex = (x: number): string => Math.round(255 * Math.min(1, Math.max(0, seen(x)))).toString(16).padStart(2, "0");

/** A colour of a room, `#rrggbb`, as it is on film. */
export function filmInk(color: string): string {
  const c = [1, 3, 5].map((at) => linear(parseInt(color.slice(at, at + 2), 16) / 255)), luma = c.reduce((sum, x, k) => sum + LUMA[k]! * x, 0), { keeps, lifts, light } = STOCK.room;
  return `#${c.map((x, k) => hex((luma + (x - luma) * keeps) ** lifts * light[k]!)).join("")}`;
}

/** The same for a thing of the Site a page has a canvas of its own for, clear where nothing is: as the page shows it. */
export const PRINTED = `saturate(${(1.6 * STOCK.room.keeps).toFixed(2)})`;

/** Puts a room that is painted flat on film, all of its canvas at once. */
export function printed(pen: CanvasRenderingContext2D): void {
  const { width, height } = pen.canvas, { keeps, light } = STOCK.room;
  pen.save();
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.globalCompositeOperation = "saturation";
  pen.globalAlpha = 1 - keeps;
  pen.fillStyle = "#808080";
  pen.fillRect(0, 0, width, height);
  pen.globalCompositeOperation = "multiply";
  pen.globalAlpha = 1;
  pen.fillStyle = `#${light.map((x) => hex(x / Math.max(...light))).join("")}`;
  pen.fillRect(0, 0, width, height);
  pen.restore();
}
