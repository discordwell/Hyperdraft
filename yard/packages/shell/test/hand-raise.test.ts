// A card of the hand raised, and what answers the pointer meanwhile (ui/hand/raise.ts with use-row.ts and row.ts). The
// owner, 2026-12-23: the raised card covered half of both its neighbours, and one could not go along the hand card by card.

import { describe, expect, it } from "vitest";
import type { HandSpot } from "../src/ui/hand/lay.ts";
import { RAISED, layHand } from "../src/ui/hand/lay.ts";
import type { Raised } from "../src/ui/hand/raise.ts";
import { answering, raise } from "../src/ui/hand/raise.ts";
import { KeptRow } from "../src/ui/hand/use-row.ts";

const LAY = { h: 218, w: 167, whole: 150 };
const HANDS = [1277, 1052].flatMap((room) => [1, 2, 5, 8, 9, 10, 12].map((n) => ({ room, n, spots: layHand(n, room, LAY) })));
const within = (room: number) => ({ left: 0, right: room });
const none = { line: null, by: 0 };
const holds = (r: { readonly x: number; readonly w: number }, x: number): boolean => x >= r.x && x < r.x + r.w;

describe("a hand whose cards lie on a swell", () => {
  const flat = layHand(9, 1277, LAY);
  const swell = flat.map((s, i) => ({ ...s, y: [5, 0, 7, 2, 9, 3, 8, 1, 6][i]! }));

  // Regression (2026-12-23, a game whose hand floats): each card was a line of its own, and none went aside for another.
  it("is one line: each goes aside, and answers, as in a level row, and a raised card stands on its own card's foot", () => {
    const [a, b] = [raise(flat, 3, RAISED, within(1277)), raise(swell, 3, RAISED, within(1277))];
    expect(b.by).toEqual(a.by);
    expect(b.by[4]).toBeGreaterThan(0);
    expect(b.rect.y + b.rect.h).toBe(swell[3]!.y + swell[3]!.h);
    expect(answering(swell, none, null)).toEqual(answering(flat, none, null));
    expect(answering(swell, { line: { y: 9, h: LAY.h }, by: 20 }, null)).toEqual(answering(flat, { line: { y: 0, h: LAY.h }, by: 20 }, null));
  });
});

describe("a pointer that goes along the hand", () => {
  /** The hand as it is drawn: what is up, what the pointer reads, and what is under a point of the row. */
  function table(n: number, room: number, up: number | null) {
    const kept = new KeptRow<HandSpot>(() => undefined);
    const uids = Array.from({ length: n }, (_, i) => i + 1);
    kept.lay(uids, layHand(n, room, LAY), { room: within(room), wide: RAISED.w });
    const drawn = (): { readonly raised: Raised | null; readonly at: number; readonly hits: readonly { readonly x: number; readonly w: number }[]; readonly over: boolean } => {
      const uid = kept.on ?? up, at = uid === null ? -1 : uids.indexOf(uid);
      const raised = at < 0 ? null : raise(kept.now.spots, at, RAISED, within(room), { lift: uid === up ? 12 : 0, pointer: kept.x ?? undefined });
      const over = uid === up;
      return { raised, at, over, hits: answering(kept.now.spots, { line: kept.line, by: kept.now.off ?? 0 }, over && raised !== null ? { at, raised } : null) };
    };
    const to = (x: number): number | null => {
      const { raised, at, over, hits } = drawn();
      // The card that is up lies over the others and takes the pointer; one only read lets it through.
      if (over && raised !== null && holds(raised.rect, x)) return kept.reads(uids[at]!, x, 0), up;
      const i = hits.findIndex((h) => holds(h, x));
      if (i < 0) return kept.left(), null;
      kept.reads(uids[i]!, x, over && raised !== null ? -raised.by[i]! : undefined);
      return uids[i]!;
    };
    return { kept, drawn, to };
  }

  it("reads card by card, there and back, and each comes up under it", () => {
    for (const { room, n, spots } of HANDS) {
      const { to, drawn, kept } = table(n, room, null);
      const seen: number[] = [];
      const [from, till] = [spots[0]!.x, spots.at(-1)!.x + spots.at(-1)!.w - 1];
      for (const xs of [Array.from({ length: till - from }, (_, i) => from + i), Array.from({ length: till - from }, (_, i) => till - i)])
        for (const x of xs) {
          const on = to(x)!;
          if (seen.at(-1) !== on) seen.push(on);
          expect(holds(drawn().raised!.rect, x), `${x} on ${on} of ${n} in ${room}`).toBe(true);
        }
      const there = Array.from({ length: n }, (_, i) => i + 1);
      expect(seen, `${n} in ${room}`).toEqual([...there, ...there.reverse().slice(1)]);
      kept.stop();
    }
  });

  it("does so while another card is up, and finds that one again on its way back", () => {
    for (const { room, n } of HANDS.filter((h) => h.n > 2))
      for (const up of [1, Math.ceil(n / 2), n]) {
        const { to, drawn, kept } = table(n, room, up);
        const says = `${up} up of ${n} in ${room}`;
        const start = drawn().raised!.rect.x + 40;
        for (const way of [1, -1]) {
          let x = start, was = to(x);
          expect(was, says).toBe(up);
          const seen = [was!];
          // To the end of the row that way and back again.
          for (const turn of [way, -way]) {
            for (let step = 0; step < 4 * room; step++) {
              x += turn;
              const on = to(x);
              // Out at the row's end, and on its way in again until it is on a card.
              if (on === null && turn === way) break;
              if (on === null) continue;
              if (on !== was) seen.push(on);
              was = on;
              const { x: from, w } = drawn().raised!.rect;
              // What is left between the raised card and the ones beside it is half of each.
              expect(holds({ x: from - 5, w: w + 10 }, x), `${x} on ${on}, ${says}, raised from ${from} to ${from + w}`).toBe(true);
              if (turn === -way && on === up) break;
            }
          }
          const out = way > 0 ? Array.from({ length: n - up + 1 }, (_, i) => up + i) : Array.from({ length: up }, (_, i) => up - i);
          expect(seen, says).toEqual([...out, ...out.reverse().slice(1)]);
          kept.left(true);
        }
        kept.stop();
      }
  });
});
