// Where her followers wait when some carry guests: behind Maren in two columns, as always, but each with the room it needs,
// for one with guests on its back and a line under its numbers is half as tall again. This is the hardest place on a phone.

import type { Measure, Pt } from "../../client/board/measure.ts";
import { plateH } from "../../client/board/pins.ts";
import type { Size } from "../../client/board/size.ts";
import { sizeOf } from "../../client/board/size.ts";
import { cardDef } from "../base/cards.ts";
import type { Fish } from "../base/fight.ts";
import { isGuest } from "./cards.ts";
import { guestSize } from "./riders.ts";
import type { GuestFight } from "./rule.ts";
import { givenOf, guestsOf, strikesOf } from "./rule.ts";

/** How big one that waits is drawn (client/board/scene.ts `direct`). */
const WAITS = 0.88;

/** How big a follower is drawn: as the game has it, and a guest that swims by itself is the small animal it is. */
export function ownSize(x: Pick<Fish, "art" | "key">): Size {
  const { w, h } = sizeOf(x.art, "fish");
  const k = isGuest(x.key) ? 0.76 : 1;
  return { w: w * k, h: h * k };
}

/** How far the highest of its guests stands over a back. */
export const tallest = (f: GuestFight, id: number, m: Measure): number => Math.max(0, ...guestsOf(f, id).map((g) => guestSize(cardDef(g.key).art, m).h));

/** What one takes of its column: over its middle, and under it. */
export function cell(f: GuestFight, x: Fish, m: Measure): { readonly up: number; readonly down: number } {
  const own = ownSize(x);
  const plate = plateH(m);
  return { up: own.h * 0.5 * WAITS + tallest(f, x.id, m) * 0.66, down: own.h * 0.5 * WAITS + plate * 0.86 + (givenOf(f, x).length > 0 ? plate * 0.84 : 0) };
}

/** Which column each waits in: kept for as long as both hold, so that nobody changes sides under her hand. */
export type Columns = Map<number, 0 | 1>;

export function waitingPlaces(f: GuestFight, waiting: readonly Fish[], m: Measure, columns: Columns, settle: boolean): ReadonlyMap<number, Pt> {
  const cells = new Map(waiting.map((x) => [x.id, cell(f, x, m)]));
  const tall = (x: Fish): number => cells.get(x.id)!.up + cells.get(x.id)!.down;
  const of = (c: 0 | 1): Fish[] => waiting.filter((x) => columns.get(x.id) === c);
  const height = (xs: readonly Fish[]): number => xs.reduce((n, x) => n + tall(x), 0);
  for (const id of [...columns.keys()]) if (!waiting.some((x) => x.id === id)) columns.delete(id);
  for (const x of waiting) if (!columns.has(x.id)) columns.set(x.id, height(of(1)) <= height(of(0)) ? 1 : 0);
  const [top, foot] = [m.y(196), m.H - 6];
  const room = foot - top;
  if (settle) {
    // One moves over, or two change places, only where that makes the taller column plainly less tall.
    for (let i = 0; i < 6; i++) {
      const worst = (): number => Math.max(height(of(0)), height(of(1)));
      const was = worst();
      if (was <= room * 0.86) break;
      let best: { readonly run: () => void; readonly to: number } | null = null;
      const long = height(of(0)) > height(of(1)) ? 0 : 1;
      const short = (1 - long) as 0 | 1;
      for (const x of of(long))
        for (const y of [null, ...of(short)]) {
          const d = tall(x) - (y === null ? 0 : tall(y));
          const to = Math.max(was - d, height(of(short)) + d);
          if (d > 0 && to < (best?.to ?? was - 12)) best = { to, run: () => void (columns.set(x.id, short), y !== null && columns.set(y.id, long)) };
        }
      if (best === null) break;
      best.run();
    }
  }
  const out = new Map<number, Pt>();
  const wide = m.phone ? 62 : 54;
  for (const c of [0, 1] as const) {
    const col = of(c);
    const all = height(col);
    // With water to spare they stand apart; with none they close up, each over the last one's line.
    const gap = col.length < 2 ? 0 : Math.max((room - all) / (col.length - 1), -40);
    const air = Math.min(gap, m.phone ? 20 : 34);
    const used = all + air * (col.length - 1);
    let y = Math.min(Math.max(top, m.wait.y + m.y(30) - used / 2 + (c === 0 ? 14 : -14)), foot - used);
    for (const x of col) {
      const q = cells.get(x.id)!;
      // The long plate of one that strikes more than once keeps clear of the heart on Maren's bar.
      const lean = m.phone && c === 1 && strikesOf(f, x) > 1 ? 14 : 0;
      out.set(x.id, { x: m.wait.x + 4 + (c === 0 ? -wide : wide) - lean, y: y + q.up });
      y += q.up + q.down + air;
    }
  }
  return out;
}
