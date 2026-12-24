// The open cage's bars, each a rod (the people who filmed the steel cage, 2026-12-23): it looked alike with 0 and with 12 up,
// the number jumped only once the card was over, and the guard's pole hung in the air with nobody at its end.

import { describe, expect, it } from "vitest";
import { atTheDoor } from "../table.tsx";
import { barsMore } from "../cage.tsx";
import { rodHeard, rodsAt } from "../door.tsx";
import type { CageTold, PlayPreview, Rods } from "../shape.tsx";
import { rodsOf, thingFigure } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import type { Strip } from "../skin/cage-back.ts";
import { FRONT, MOST, behind } from "../skin/cage-back.ts";
import { openCage } from "../skin/cage.ts";

type Cue = Parameters<typeof toldAfter>[1];
const cue = (ev: string, n: number): Cue => ({ cue: { t: "event", event: { e: "mech", by: "cage", ev, n } } }) as unknown as Cue;
const WHOLE = { bow: 0, gate: 1 } as const, SIZE = { w: 300, h: 200 } as const;
/** The cage as it stands on a stage, right of him: what is drawn before whoever is in it, and what behind. */
const front = (bars: Rods): string => openCage(SIZE, WHOLE, 0.8, bars);
const back = (bars: Rods): readonly Strip[] => behind(SIZE, WHOLE, 0.8, bars, { x: 420, y: 380, stage: { w: 1700, h: 580 } });
const drawn = (up: number, more = 0): string => front({ up, more }) + JSON.stringify(back({ up, more }));
const paths = (s: string): string[] => s.match(/<path[^>]*>/g)!;
/** A bar behind, of whatever ink: the frame there lies, and none of its rails stands. */
const stands = ({ line }: Strip): boolean => Math.abs(line.at(-1)![1] - line[0]![1]) > 40;

describe("the open cage's bars", () => {
  it("looks different with each bar more, up to 30", () => {
    expect(new Set(Array.from({ length: 31 }, (_, k) => drawn(k))).size).toBe(31);
    expect(drawn(40)).toBe(drawn(MOST));
  });

  // Regression (seen on the pages, 2026-12-24): with twenty up, twelve stood before four men in the cage and eight lay across them, and no face could be seen.
  it("has six in front of whoever is in it, however many are up, and each one more behind him", () => {
    for (const up of [6, 7, 12, 20, 30, 60]) expect(front({ up }), String(up)).toBe(front({ up: FRONT }));
    expect([0, 6, 7, 12, 20, 30, 60].map((up) => back({ up }).filter(stands).length)).toEqual([0, 0, 1, 6, 14, 24, 24]);
    // Pale, empty and held ones too.
    expect([front({ up: 20, old: 6 }), front({ up: 6, more: 14 }), front({ up: 6, wall: 20 })]).toEqual([front({ up: FRONT }), front({ up: FRONT }), front({ up: FRONT })]);
  });

  it("has those behind stand within the bars before them, darker, and the furthest the darkest", () => {
    const all = back({ up: 30 }).filter(stands), xs = all.map((s) => s.line[0]![0]);
    expect(Math.min(...xs)).toBeGreaterThan(0);
    expect(Math.max(...xs)).toBeLessThan(0.8 * SIZE.w + 60);
    for (const s of all) expect([s.line[0]![1] >= 0, s.line.at(-1)![1] <= SIZE.h, s.dark < 0.8]).toEqual([true, true, true]);
    const [far, near] = [Math.min(...all.map((s) => s.dark)), Math.max(...all.map((s) => s.dark))];
    expect(all.filter((s) => s.dark === far)).toHaveLength(14);
    expect(near).toBeGreaterThan(far);
  });

  it("keeps each rod where it is as the next goes up", () => {
    const after = new Set(paths(front({ up: 6 })));
    for (const up of [0, 1, 3]) expect(paths(front({ up })).filter((p) => !after.has(p))).toEqual([]);
    for (const [a, b] of [[7, 12], [12, 18], [18, 30]] as const) {
      const then = new Set(back({ up: b }).map((s) => JSON.stringify(s)));
      expect(back({ up: a }).filter((s) => !then.has(JSON.stringify(s)))).toEqual([]);
    }
  });

  it("shows what a held card would put up in dashes, beside what is up", () => {
    expect(drawn(6, 6)).not.toBe(drawn(12));
    expect(drawn(6, 6).length).toBeGreaterThan(drawn(6).length);
    expect(barsMore({ bars: 6 } as never, { bars: 12 } as unknown as PlayPreview)).toBe(6);
    expect(barsMore({ bars: 6 } as never, null)).toBe(0);
  });

  it("draws those that do not count yet pale, each in its own place, and as steel the day they do", () => {
    const pale = (up: number, old: number): readonly number[] => [front({ up, old }).split("data-pale-rod").length - 1, back({ up, old }).filter((s) => s.ink === "pale").length];
    expect([pale(12, 0), pale(12, 4), pale(12, 6), pale(12, 9), pale(12, 12)]).toEqual([[6, 6], [2, 6], [0, 6], [0, 3], [0, 0]]);
    expect(back({ up: 12, old: 12 })).toEqual(back({ up: 12 }));
    // The four that count stand as they stood.
    const beside = new Set(paths(front({ up: 12, old: 4 })));
    expect(paths(front({ up: 4 })).filter((p) => !beside.has(p))).toEqual([]);
    expect([rodsOf(null), rodsOf({ bars: 12, things: [] }), rodsOf({ bars: 12, things: [], counted: { bars: 6, by: "it", inside: false } }), rodsOf({ bars: 12, things: [], counted: { bars: 6, by: "it", inside: true } })]).toEqual([
      { up: 0, old: Infinity, wall: 0 },
      { up: 12, old: Infinity, wall: 0 },
      { up: 12, old: 6, wall: 0 },
      { up: 12, old: 6, wall: 0 },
    ]);
  });

  it("leaves a place empty for each rod a wall still needs, and a held card's dashes fill them first", () => {
    const at = (up: number, wall: number, more = 0): readonly number[] => {
      const s = front({ up, wall, more }), empties = /<g data-empty-rod.*?<\/g>/g, b = back({ up, wall, more });
      // Behind, a place left empty is the two ends its bar would sit in; and of a held one's dashes there are as many as places they stand at.
      const behindEmpty = b.filter((x) => x.ink === "steel" && !stands(x)).length / 2, behindHeld = new Set(b.filter((x) => x.ink === "held").map((x) => `${x.dark} ${Math.round(x.line[0]![0] / 2)}`)).size;
      return [(s.match(empties)?.length ?? 0) + behindEmpty, s.replace(empties, "").split('stroke-dasharray="').length - 1 + behindHeld];
    };
    expect([at(0, 12), at(4, 6), at(4, 6, 2), at(6, 12), at(6, 12, 4), at(6, 12, 6), at(6, 0)]).toEqual([[12, 0], [2, 0], [0, 2], [6, 0], [2, 4], [0, 6], [0, 0]]);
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
    const at = (from: number, to: number, ms: number): string => front(rodsAt(from, to, ms).rods);
    expect(at(0, 6, 0).split("<path").length).toBeLessThan(front({ up: 2 }).split("<path").length);
    expect(at(6, 4, 1000)).toBe(front({ up: 4 }));
    // The thirtieth is seen to come down as the first is: it is nowhere, then on its way, then in its place.
    const last = Array.from({ length: 80 }, (_, i) => back(rodsAt(29, 30, i * 10).rods)), home = back({ up: 30 });
    expect([last[0], last.at(-1)]).toEqual([back({ up: 29 }), home]);
    expect(last.filter((b) => b.length === home.length && JSON.stringify(b) !== JSON.stringify(home)).length).toBeGreaterThan(5);
    // With the seventh comes the frame it stands in.
    expect([back(rodsAt(6, 7, 0).rods), back(rodsAt(6, 7, 1000).rods)]).toEqual([[], back({ up: 7 })]);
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
