// A card of the hand raised, and what answers the pointer meanwhile (ui/hand/raise.ts with use-row.ts and row.ts). The
// owner, 2026-12-23: the raised card covered half of both its neighbours, and one could not go along the hand card by card.

import { describe, expect, it } from "vitest";
import type { Rect } from "../src/game.ts";
import type { HandSpot } from "../src/ui/hand/lay.ts";
import { RAISED, layHand } from "../src/ui/hand/lay.ts";
import type { Raised } from "../src/ui/hand/raise.ts";
import { answering, raise, roofOf } from "../src/ui/hand/raise.ts";
import { KeptRow } from "../src/ui/hand/use-row.ts";

const LAY = { h: 218, w: 167, whole: 150 };
const HANDS = [1277, 1052].flatMap((room) => [1, 2, 5, 8, 9, 10, 12].map((n) => ({ room, n, spots: layHand(n, room, LAY) })));
const within = (room: number) => ({ left: 0, right: room });
const none = { line: null, by: 0 };
const holds = (r: { readonly x: number; readonly w: number }, x: number): boolean => x >= r.x && x < r.x + r.w;

describe("a raised card", () => {
  it("stands on the foot of its row, over all of its place, larger than there and in the shape it is given", () => {
    for (const { room, n, spots } of HANDS)
      for (let at = 0; at < n; at++) {
        const { rect, by } = raise(spots, at, RAISED, within(room));
        const s = spots[at]!, says = `${at + 1} of ${n} in ${room}`;
        expect(rect.y + rect.h, says).toBe(s.y + s.h);
        expect(rect.h, says).toBeGreaterThan(s.h);
        expect(rect.w / rect.h, says).toBeCloseTo(RAISED.w / RAISED.h, 1);
        expect(rect.x <= s.x && rect.x + rect.w >= s.x + s.inSight, says).toBe(true);
        expect(by[at], says).toBe(0);
      }
  });

  // Ten cards side by side with their words leave a raised one little more width than they have: it was no higher than they were.
  it("is larger than its card both ways where the row leaves it little width", () => {
    const spots = layHand(10, 1213, { h: 197, w: 160, whole: 110 });
    expect(spots[0]!.narrow).toBe(false);
    const { rect } = raise(spots, 4, RAISED, within(1213));
    expect(rect.w / spots[4]!.w).toBeGreaterThan(1.19);
    expect(rect.h / spots[4]!.h).toBeCloseTo(rect.w / spots[4]!.w, 5);
  });

  it("stands higher when it is up", () => {
    const spots = layHand(5, 1277, LAY);
    const [read, up] = [raise(spots, 2, RAISED, within(1277)), raise(spots, 2, RAISED, within(1277), { lift: 12 })];
    expect(up).toEqual({ ...read, rect: { ...read.rect, y: read.rect.y - 12 } });
  });

  it("stays under what stands over the row, as large as that leaves it and never smaller than a card of the row", () => {
    const spots = layHand(9, 1277, LAY);
    const under = raise(spots, 4, RAISED, within(1277), { top: -40 });
    expect([under.rect.y, under.rect.h]).toEqual([-40, 258]);
    expect(under.rect.w).toBeCloseTo((224 * 258) / 306, 5);
    const low = raise(spots, 4, RAISED, within(1277), { top: 30 });
    expect([low.rect.y, low.rect.h]).toEqual([0, 218]);
    expect(low.rect.w).toBeGreaterThanOrEqual(spots[4]!.inSight);
  });

  it("is moved aside for in its own line of a hand that stands in two", () => {
    const one = layHand(6, 700, LAY);
    const spots = [...one, ...one.map((s) => ({ ...s, y: 230 }))];
    const { rect, by } = raise(spots, 8, RAISED, within(700));
    expect(rect.y + rect.h).toBe(448);
    expect(by.slice(0, 6)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(by[7]).toBeLessThan(0);
    expect(by[9]).toBeGreaterThan(0);
  });
});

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

describe("what stands over a row", () => {
  const row: Rect = { x: 100, y: 660, w: 900, h: 218 };
  it("ends at the lowest foot of what is over the hand, and at the page's top", () => {
    expect(roofOf([], row)).toBe(-656);
    expect(roofOf([{ x: 200, y: 300, w: 80, h: 300 }, { x: 700, y: 200, w: 80, h: 420 }], row)).toBe(-38);
  });
  it("leaves out what stands beside the hand, and what reaches into it", () => {
    expect(roofOf([{ x: 20, y: 300, w: 80, h: 350 }, { x: 1000, y: 300, w: 80, h: 350 }, { x: 0, y: 0, w: 1200, h: 900 }], row)).toBe(-656);
  });
});

describe("what answers the pointer", () => {
  it("is each card's place at rest, without a gap, whichever card is raised", () => {
    for (const { n, spots } of HANDS) {
      const hits = answering(spots, none, null);
      expect(hits[0]!.x).toBe(spots[0]!.x);
      expect(hits.at(-1)!.x + hits.at(-1)!.w).toBe(spots.at(-1)!.x + spots.at(-1)!.w);
      for (let i = 1; i < n; i++) expect(hits[i]!.x).toBeCloseTo(hits[i - 1]!.x + hits[i - 1]!.w, 6);
      hits.forEach((h, i) => expect(holds(h, spots[i]!.x + 1) && holds(h, spots[i]!.x + spots[i]!.inSight - 1)).toBe(true));
    }
  });

  it("goes with the line the pointer is in, and only with that", () => {
    const one = layHand(6, 700, LAY);
    const spots = [...one, ...one.map((s) => ({ ...s, y: 230 }))];
    const [rest, off] = [answering(spots, none, null), answering(spots, { line: { y: 230, h: LAY.h }, by: -30 }, null)];
    expect(off.slice(0, 6)).toEqual(rest.slice(0, 6));
    expect(off.slice(6).map((h) => h.x)).toEqual(rest.slice(6).map((h) => h.x + 30));
  });

  it("is each card where it is seen, while the raised one takes the pointer itself", () => {
    for (const { room, n, spots } of HANDS)
      for (let at = 0; at < n; at++) {
        const raised = raise(spots, at, RAISED, within(room), { lift: 12 });
        const hits = answering(spots, none, { at, raised });
        for (let i = 0; i < n; i++) {
          if (i === at) continue;
          const seen = spots[i]!.x + raised.by[i]!;
          expect(holds(hits[i]!, seen + 1) && holds(hits[i]!, seen + Math.min(spots[i]!.inSight, i === at - 1 ? raised.rect.x - seen : 999) - 1), `${i + 1} beside ${at + 1} of ${n} in ${room}`).toBe(true);
        }
      }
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
