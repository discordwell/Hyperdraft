// Her hatches: each storey of a bay is shut by two leaves, flush in her hide, that slide aside behind it (asked for so, 2026-12-23). A leaf is the picture of her shut as it is behind that opening, with the seams painted on it, and no second drawing of hide.
// On each leaf a small mark for every container behind it, in its paint and in its place: the left ones on the left leaf. What is seen of a container is seen of its mark.
import { gold } from '../client/fight/gold.ts';
import { type Bays, type Room } from './bays.ts';

/** One of the ten: at which rib, 0 at her bow, and whether it is the upper one. `open`: how far it stands open, 0 shut to 1. */
export type Hatch = { readonly id: string; readonly rib: number; readonly up: 0 | 1; readonly room: Room; open: number; /** where it was last to be */ meant: number };
export const hatchesOf = (bays: Bays): readonly Hatch[] => bays.at.flatMap(({ storeys }, rib) => storeys.map((room, up): Hatch => ({ id: `hatch:${rib}/${up}`, rib, up: up as 0 | 1, room, open: 0, meant: 0 })));
/** The hatch behind which something at this place stands. */
export const hatchAt = (all: readonly Hatch[], { x, y }: { readonly x: number; readonly y: number }): Hatch | undefined => all.find(({ room }) => Math.abs(room.x - x) <= room.wide / 2 && Math.abs(room.y - y) <= room.high / 2);

/** Seconds that one takes to open, and stays open when a container has gone in or out. */
export const SLIDES = 0.25, STAYS = 0.75;
/** A step of so many seconds towards where each is to be; whether any has moved. */
export function slides(all: readonly Hatch[], to: (h: Hatch) => number, dt: number): boolean {
  let is = false;
  for (const h of all) { h.meant = to(h); const d = h.meant - h.open; if (d === 0) continue; is = true; h.open = Math.abs(d) <= dt / SLIDES ? to(h) : h.open + (Math.sign(d) * dt) / SLIDES; }
  return is;
}

/** How many of them begin to open now, and how many to shut: that is when each is heard (asked for so, 2026-12-23). One that turns round before it is half way is not heard again. */
export function begin(all: readonly Hatch[], to: (h: Hatch) => number): { readonly opens: number; readonly shuts: number } {
  const turned = all.map((h) => ({ h, up: to(h) - h.meant }));
  return { opens: turned.filter(({ h, up }) => up > 0 && h.open < 0.5).length, shuts: turned.filter(({ h, up }) => up < 0 && h.open >= 0.5).length };
}

/** A container behind a hatch: `room` where it stands, `paint` #rrggbb, how brightly it is lit, and how far it has turned to gold. */
export type Behind = { readonly room: Room; readonly paint: string; readonly lit: number; readonly gold?: number };
/** A mark, in dots, and how far apart two are. */
const MARK = { wide: 30, high: 15, apart: 3.5 };
/** A leaf goes on so far under her hide to the sides, above and below: the last opening under her strip is lower than the room in it. */
const UNDER = { side: 18, over: 9, below: 32 };
const ease = (u: number): number => u * u * (3 - 2 * u);
/** Draws one, behind her hide. */
export function shut(g: CanvasRenderingContext2D, { room: { x, y, wide, high }, open }: Hatch, her: CanvasImageSource, behind: readonly Behind[]): void {
  if (open >= 1) return;
  const half = wide / 2 + UNDER.side, t = y - high / 2 - UNDER.over, h = high + UNDER.over + UNDER.below, goes = ease(open) * (half + 2), rows = [...new Set(behind.map((b) => Math.round(b.room.y)))].sort((a, b) => a - b);
  g.save(); g.beginPath(); g.rect(x - half, t, 2 * half, h); g.clip();
  for (const side of [-1, 1] as const) {
    const l = side < 0 ? x - half : x, moved = side * goes;
    g.drawImage(her, l, t, half, h, l + moved, t, half, h);
    for (const b of behind) {
      // One that is alone in its row stands over the seam, and half of it goes with each leaf.
      const alone = Math.abs(b.room.x - x) < 1; if (!alone && b.room.x < x !== side < 0) continue;
      g.save(); g.beginPath(); g.rect(l + moved - (side < 0 ? 40 : 0), t, half + 40, h); g.clip();
      const row = rows.indexOf(Math.round(b.room.y)), mx = x + moved + (alone ? 0 : (side * (MARK.wide + MARK.apart)) / 2), my = y + (row - (rows.length - 1) / 2) * (MARK.high + MARK.apart), ml = mx - MARK.wide / 2, mt = my - MARK.high / 2;
      g.fillStyle = 'rgba(16,4,18,.55)'; g.beginPath(); g.roundRect(ml - 1.5, mt - 1.5, MARK.wide + 3, MARK.high + 3.5, 3.5); g.fill();
      g.fillStyle = b.paint; g.beginPath(); g.roundRect(ml, mt, MARK.wide, MARK.high, 2.5); g.fill();
      g.fillStyle = 'rgba(255,240,225,.22)'; g.fillRect(ml + 2, mt + 1, MARK.wide - 4, 1.8); g.fillStyle = 'rgba(16,4,18,.25)'; g.fillRect(ml + 1, mt + MARK.high - 3, MARK.wide - 2, 2.4);
      if (b.gold !== undefined) gold(g, { x: mx, y: my, r: MARK.wide / 2, high: MARK.high }, b.gold, false);
      if (b.lit > 0) { g.save(); g.globalAlpha = Math.min(1, 1.6 * b.lit); g.strokeStyle = '#ffd27a'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(ml - 1.5, mt - 1.5, MARK.wide + 3, MARK.high + 3, 3.5); g.stroke(); g.restore(); }
      g.restore();
    }
  }
  g.restore();
}
