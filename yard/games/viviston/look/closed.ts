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
