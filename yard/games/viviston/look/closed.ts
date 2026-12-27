// The cubicles that are not open yet: a plate of her own armour stands in each, a little sunk, with the rim of her hide close round it. A find that opens one lifts the plate away behind the rim (asked for so, 2026-12-23). `body/closed.py` cuts both out of her painted picture. In dots of that.
type Four = readonly [number, number, number, number];

/** Of each its number (`rules/cubicles.ts`), where its rim and its plate are on the sheet, where both lie on her, and the opening there: all as left, top, how wide and how high. */
export type Closed = { /** a file of `art/` */ readonly picture: string; readonly all: readonly { readonly n: number; readonly cut: Four; readonly plate: Four; readonly at: Four; readonly opening: Four }[] };
/** So long a plate takes to go, in seconds (asked for so, 2026-12-23). */
export const LIFTS = 0.6;
/** So far the plate goes on under the rim; and from here on the rim gives way to the frame that comes to stand there. */
const UNDER = 3.4, YIELDS = 0.75;

/** `gone`: how far the plate has gone, 0 to 1. It goes as one piece and straight up. */
export function plateOver(g: CanvasRenderingContext2D, { rim, plate }: { readonly rim: HTMLCanvasElement; readonly plate: HTMLCanvasElement }, { at: [left, top, wide, high], opening: [x, y, w, h] }: Closed['all'][number], gone: number): void {
  if (gone >= 1) return;
  g.save(); g.beginPath(); g.rect(x - UNDER, y - UNDER, w + 2 * UNDER, h + 2 * UNDER); g.clip(); g.drawImage(plate, left, top - gone * gone * (3 - 2 * gone) * (h + 2 * UNDER), wide, high); g.restore();
  g.save(); g.globalAlpha *= 1 - Math.max(0, gone - YIELDS) / (1 - YIELDS); g.drawImage(rim, left, top, wide, high); g.restore();
}

/** A cubicle that is not open yet, of a body that has no picture of its plates: a shutter of her own hide let down over it, slat over slat, and a bolt across. In dots of her picture. */
export function shutter(g: CanvasRenderingContext2D, { x, y, wide, high }: { readonly x: number; readonly y: number; readonly wide: number; readonly high: number }): void {
  const l = x - wide / 2 - 1, t = y - high / 2 - 1, w = wide + 2, h = high + 2, n = 6, one = h / n;
  g.save(); g.fillStyle = '#c08d86'; g.fillRect(l, t, w, h); g.lineCap = 'round'; g.strokeStyle = '#2b2530';
  for (let i = 0; i < n; i++) { const top = t + i * one; g.fillStyle = 'rgba(255,240,226,.22)'; g.fillRect(l, top + 1.4, w, 0.26 * one); g.fillStyle = 'rgba(43,37,48,.2)'; g.fillRect(l, top + 0.76 * one, w, 0.24 * one); if (i > 0) { g.lineWidth = 1.7; g.beginPath(); g.moveTo(l, top + 0.5); g.quadraticCurveTo(x, top + (i % 2 === 0 ? 1.4 : -0.6), l + w, top); g.stroke(); } }
  const bar = t + 0.5 * h; g.fillStyle = '#6f7f96'; g.fillRect(l + 5, bar - 6, w - 10, 12); g.lineWidth = 2; g.strokeRect(l + 5, bar - 6, w - 10, 12); g.fillStyle = '#2b2530'; for (const at of [l + 12, l + w - 12]) { g.beginPath(); g.arc(at, bar, 2.4, 0, 7); g.fill(); }
  g.lineWidth = 2.6; g.strokeRect(l, t, w, h); g.restore();
}
