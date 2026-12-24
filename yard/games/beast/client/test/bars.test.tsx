// The open cage's bars, each a rod (the people who filmed the steel cage, 2026-12-23): it looked alike with 0 and with 12 up,
// the number jumped only once the card was over, and the guard's pole hung in the air with nobody at its end.

import { describe, expect, it } from "vitest";
import { atTheDoor } from "../table.tsx";
import { barsMore } from "../cage.tsx";
import { rodHeard, rodsAt } from "../door.tsx";
import type { CageTold, PlayPreview } from "../shape.tsx";
import { rodsOf, thingFigure } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import { openCage } from "../skin/cage.ts";

type Cue = Parameters<typeof toldAfter>[1];
const cue = (ev: string, n: number): Cue => ({ cue: { t: "event", event: { e: "mech", by: "cage", ev, n } } }) as unknown as Cue;
const drawn = (up: number, more = 0): string => openCage({ w: 300, h: 200 }, { bow: 0, gate: 1 }, 0.8, { up, more });

describe("the open cage's bars", () => {
  it("looks different with each bar more, up to 24", () => {
    expect(new Set(Array.from({ length: 25 }, (_, k) => drawn(k))).size).toBe(25);
    expect(drawn(30)).toBe(drawn(24));
  });

  it("keeps each rod where it is as the next goes up", () => {
    const paths = (s: string): string[] => s.match(/<path[^>]*>/g)!;
    for (const [a, b] of [[0, 6], [6, 12], [12, 18]] as const) {
      const after = new Set(paths(drawn(b)));
      expect(paths(drawn(a)).filter((p) => !after.has(p))).toEqual([]);
    }
  });

  it("shows what a held card would put up in dashes, beside what is up", () => {
    expect(drawn(6, 6)).not.toBe(drawn(12));
    expect(drawn(6, 6).length).toBeGreaterThan(drawn(6).length);
    expect(barsMore({ bars: 6 } as never, { bars: 12 } as unknown as PlayPreview)).toBe(6);
    expect(barsMore({ bars: 6 } as never, null)).toBe(0);
  });

  it("draws those that do not count yet pale, each in its own place, and as steel the day they do", () => {
    const at = (up: number, old: number): string => openCage({ w: 300, h: 200 }, { bow: 0, gate: 1 }, 0.8, { up, old });
    const pale = (s: string): number => s.split("data-pale-rod").length - 1;
    expect([at(12, 0), at(12, 6), at(12, 12)].map(pale)).toEqual([12, 6, 0]);
    expect(at(12, 12)).toBe(drawn(12));
    // The six that count stand as they stood.
    const paths = (s: string): string[] => s.match(/<path[^>]*>/g)!;
    const beside = new Set(paths(at(12, 6)));
    expect(paths(drawn(6)).filter((p) => !beside.has(p))).toEqual([]);
    expect([rodsOf(null), rodsOf({ bars: 12, things: [] }), rodsOf({ bars: 12, things: [], counted: { bars: 6, by: "it", inside: false } }), rodsOf({ bars: 12, things: [], counted: { bars: 6, by: "it", inside: true } })]).toEqual([
      { up: 0, old: Infinity, wall: 0, locked: false },
      { up: 12, old: Infinity, wall: 0, locked: false },
      { up: 12, old: 6, wall: 0, locked: false },
      { up: 12, old: 6, wall: 0, locked: false },
    ]);
  });

  it("leaves a place empty for each rod a wall still needs, and a held card's dashes fill them first", () => {
    const at = (up: number, wall: number, more = 0): readonly number[] => {
      const s = openCage({ w: 300, h: 200 }, { bow: 0, gate: 1 }, 0.8, { up, wall, more });
      const empties = /<g data-empty-rod.*?<\/g>/g;
      return [s.match(empties)?.length ?? 0, s.replace(empties, "").split('stroke-dasharray="').length - 1];
    };
    expect([at(0, 12), at(6, 12), at(6, 12, 4), at(6, 12, 6), at(12, 12), at(14, 12), at(6, 0)]).toEqual([[12, 0], [6, 0], [2, 4], [0, 6], [0, 0], [0, 0], [0, 0]]);
    expect(at(6, 14)).toEqual([8, 0]);
  });

  it("drops them in one after another, the number with them, and takes them out the last first", () => {
    const homes = Array.from({ length: 60 }, (_, i) => rodsAt(0, 6, i * 10).home);
    expect([homes[0], homes.at(-1)]).toEqual([0, 6]);
    homes.reduce((a, b) => (expect(b - a === 0 || b - a === 1).toBe(true), b));
    // Each 40 ms after the one before it.
    expect(homes.indexOf(6) - homes.indexOf(5)).toBe(4);
    expect(rodsAt(0, 6, 0).rods.dropped!(5)).toBeNull();
    expect(rodsAt(0, 6, 1000)).toMatchObject({ home: 6, over: true });
    // One whose turn has not come is not drawn yet, and one that has left is not drawn any more.
    const at = (from: number, to: number, ms: number): string => openCage({ w: 300, h: 200 }, { bow: 0, gate: 1 }, 0.8, rodsAt(from, to, ms).rods);
    expect(at(0, 6, 0).split("<path").length).toBeLessThan(drawn(2).split("<path").length);
    expect(at(6, 4, 1000)).toBe(drawn(4));
    const out = rodsAt(6, 4, 60);
    expect([out.rods.dropped!(5) !== 0, out.rods.dropped!(3)]).toEqual([true, 0]);
    expect(rodsAt(6, 4, 1000)).toMatchObject({ home: 4, over: true });
  });

  // Regression (the last fight, 2026-12-23): 862 bars went up at one scare, and each was heard, all inside 0.64 s.
  it("lets each of a few be heard, a step higher than the last, and of hundreds no more than sixteen", () => {
    const heard = (many: number): number[] => Array.from({ length: many }, (_, k) => rodHeard(k, many)).filter((x) => x !== null);
    expect(heard(6)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(heard(16)).toHaveLength(16);
    expect(heard(17).length).toBeLessThanOrEqual(16);
    expect(heard(862)).toEqual(Array.from({ length: 16 }, (_, k) => k));
  });

  it("counts them from the moment they are told, and not once the card is over", () => {
    const told = toldAfter(toldAfter(toldAfter(null, cue("barsUp", 6)), cue("cut", 2)), cue("barsDown", 1));
    expect(told?.bars).toBe(3);
  });

  it("lets the guard's pole go with him as he strikes, runs in or is shut in", () => {
    type Cage = Parameters<typeof atTheDoor>[0];
    const cage = (inCage: boolean): Cage => ({ things: [{ uid: 7, inCage, foe: { ask: "guard" } }] }) as unknown as Cage;
    const quiet: CageTold = { ran: [], burst: false };
    // The step began with him `inCage`, and the replay has told this much of it.
    const at = (told: CageTold | null, inCage = false): number | null => {
      const shown = { turn: { cage: cage(inCage) } };
      return atTheDoor(cage(false), { obs: shown, shown, view: null, told } as unknown as Parameters<typeof atTheDoor>[1]);
    };
    expect(atTheDoor(cage(false))).toBe(7);
    expect([at(null), at(quiet), at({ ...quiet, struck: [thingFigure(8)] }), at({ ...quiet, shut: 0 })]).toEqual([7, 7, 7, 7]);
    expect([at({ ...quiet, strikes: thingFigure(7) }), at({ ...quiet, struck: [thingFigure(7)] }), at({ ...quiet, ran: [7] })]).toEqual([null, null, null]);
    // Regression (filmed 2026-12-23): as the door went to on him, his pole was back in his hand for 0.3 s.
    expect(at({ ...quiet, shut: 0 }, true)).toBeNull();
  });
});
