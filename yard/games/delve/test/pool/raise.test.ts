// The rule for the forge (2026-12-22): a raise adds to every card, and a card that changes the cards after it gives the
// next one tiers more (tiers.ts `LIFT`). Each card is laid in the pack's own fight at every tier, wood to a tier past
// roots-metal, Work is pressed, and the board is read. The forecast shown before the press is held to say every event the
// Work then says.

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { CourseCardData, StatusWord } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import type { NoiseView } from "../../mechanics/noise/index.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import { forecastWork } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { parseCardData } from "../../mechanics/course/data.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import { LIFT, sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { courseText } from "../../mechanics/course/words.ts";
import type { Entry } from "../helpers/course-fixture.ts";
import { courseIn, deckOf, edit, flat, raise, read, work } from "../helpers/course-fixture.ts";

const TIERS = [0, 1, 2, 3, 4, 5] as const;
/** M at a tier, past roots-metal too. */
const M = (tier: number): number => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, tier);
/** What a lifter gives the next card more, by its tier. */
const L = (tier: number): number => stepsAt(LIFT, tier);

type Stand = readonly [KindKey, number, { readonly health?: number }?];
type Board = {
  /** The tiers each laid card fired at, by its place in the row. */
  readonly tiers: readonly (readonly number[])[];
  /** The health the front foe lost. */
  readonly hurt: number;
  readonly guard: number;
  readonly lights: number;
  readonly heard: number;
  readonly foe: (status: StatusWord, i?: number) => number;
  readonly course: ReturnType<typeof courseIn>;
  readonly fired: (key: KindKey) => number[];
};

/** Lays `row` from the first block, against two foes that stand through anything, with `standing` built already, presses Work, and reads the board. */
function press(row: readonly Entry[], standing: readonly Stand[] = [], cracks = 0): Board {
  const entries = [...row, ...standing.map(([k]) => k)].map((e) => (typeof e === "string" ? ([e, 1] as const) : e));
  const s0 = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: entries.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier })), relics: [], flags: [], hp: 70 }, 1);
  const uids = (Object.keys(s0.run.deck).map(Number) as ReturnType<typeof deckOf>).sort((a, b) => a - b);
  const s = edit(s0, (es, c) => {
    for (const e of es.enc.enemies) e.hp = 9999;
    if (cracks > 0) (es.enc.enemies[0]!.statuses as Record<string, number>)[STATUS_ID.cracks] = cracks;
    for (const [i, [, at, extra]] of standing.entries()) raise(es, c, uids[row.length + i]!, at, extra);
  }, game);
  let at = 0;
  const payload = row.map((e, i) => {
    const here = at;
    at += KINDS[typeof e === "string" ? e : e[0]].width;
    return `${uids[i]!}@${here}`;
  }).join(",");
  const said = forecastWork(game, s, payload)!;
  const pressed = work(s, payload, game);
  const events = flat(pressed.events);
  const shown = flat(said.events);
  expect(events.slice(0, shown.length), "the forecast says what the Work does").toEqual(shown);
  const firedBy = (uid: number): number[] => events.flatMap((e: GameEvent) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === uid ? [e.n] : []));
  const after = read(said.after, game);
  const noise = (observe(game, said.after).screen as unknown as { readonly mech: Record<string, NoiseView> }).mech[NOISE]!;
  return {
    tiers: row.map((_, i) => firedBy(uids[i]!)),
    hurt: 9999 - after.enc.enemies[0]!.hp,
    guard: after.enc.player.block,
    lights: lightsLit(courseIn(said.after, game), (id) => KINDS[id.replace(/^delve_/, "") as KindKey].course),
    heard: noise.level * noise.of + noise.heard,
    foe: (status, i = 0) => (after.enc.enemies[i]!.statuses as Readonly<Record<string, number>>)[STATUS_ID[status]] ?? 0,
    course: courseIn(said.after, game),
    fired: (key) => deckOf(s, key).flatMap(firedBy),
  };
}

/** A card that changes the cards after it: the row it is laid in, and the tiers its two right-hand cards gain, by its tier. */
type Lifter = { readonly row?: readonly KindKey[]; readonly standing?: readonly Stand[]; readonly next: (t: number) => number; readonly after?: number; readonly fires?: readonly [number, number] };
/** A Cairn on the last block: standing, and lifting nothing that is laid to its left. */
const CAIRN: readonly Stand[] = [["cairn", 3]];
const LIFTERS: Partial<Record<KindKey, Lifter>> = {
  cairn: { next: (t) => 1 + L(t), after: 1 },
  heaped: { next: (t) => [1, 1, 2, 3, 4, 5][t]! },
  guide: { next: L, fires: [2, 1] },
  capstone: { standing: CAIRN, next: (t) => 1 + L(t), after: 1 },
  readstones: { standing: CAIRN, next: (t) => 2 + L(t), after: 1 },
  anvil: { row: ["pick", "pick"], next: (t) => 2 + L(t), after: 2 },
  edgeonedge: { row: ["pick", "brace"], next: L },
  shim: { next: (t) => [2, 2, 3, 4, 5, 6][t]! },
  muffle: { next: (t) => [1, 1, 2, 3, 4, 5][t]! },
  swing: { next: L, fires: [2, 1] },
  doubleshift: { next: L, fires: [2, 2] },
  echo: { next: L },
  cast: { next: L },
  follow: { next: L },
  mirror: { next: L },
  gad: { next: L },
  glowworm: { next: L },
  // One of the two foes is in the dark.
  eyes: { next: (t) => 1 + L(t) },
  lightroom: { next: (t) => 1 + L(t) },
  kit: { row: ["wall", "pick"], standing: CAIRN, next: (t) => 1 + L(t), after: 1 },
};

describe("a raised card that changes the cards after it lifts the next one more, in the pack's fight at every tier", () => {
  it.each(Object.entries(LIFTERS))("%s", (key, x) => {
    const [next, last] = x.row ?? ["brace", "brace"];
    for (const t of TIERS) {
      const b = press([[key as KindKey, t], next!, last!], x.standing);
      const [n, a] = x.fires ?? [1, 1];
      expect([t, b.tiers[1], b.tiers[2]]).toEqual([t, Array.from({ length: n }, () => 1 + x.next(t)), Array.from({ length: a }, () => 1 + (x.after ?? 0))]);
    }
  });

  it("a lifter gives what its own metal gives, not what it was given: a stone lifter behind two Cairns lifts as it does alone", () => {
    expect(press(["cairn", "cairn", "brace", "brace"]).tiers).toEqual([[1], [2], [3], [3]]);
    expect(press(["cairn", "swing", "brace", "brace"]).tiers).toEqual([[1], [2], [2, 2], [2]]);
    expect(press(["shim", "shim", "brace", "brace"]).tiers).toEqual([[1], [3], [3], [1]]);
    // A bluesilver Step Up gives 3, whatever lifted it.
    expect(press(["cairn", ["shim", 2], "brace", "brace"]).tiers).toEqual([[1], [3], [5], [2]]);
  });

  it("nor does a count: a stone Lamp Cairn and a Moonstone lifted by a Cairn count as they do at stone; what adds to every dig counts at the tier it fired at (2026-12-22), and what grows with M grows", () => {
    expect(press(["cairn", "waymark", "drive"]).hurt).toBe(press(["cairn", "waymark", "brace", "drive"]).hurt);
    expect(press(["cairn", "moonstone"]).lights).toBe(2);
    /** What the Cart finds beside each ore the Pick digs. */
    const found = (first: Entry, cart: Entry): number => ((c) => c.extra! / c.dug)(press([first, cart, "brace", ["pick", 2]]).course);
    expect([found("cairn", "cart"), found("brace", ["cart", 2]), found("brace", "cart")]).toEqual([2, 2, 1]);
    expect(press(["cairn", "topple"], [["wall", 3, { health: 10 }]]).hurt).toBe(M(2));
  });
});

describe("what a raise adds to the cards that lift nothing, in the pack's fight at every tier", () => {
  /** `read` of the board at each tier, wood to a tier past roots-metal. */
  const by = (row: (t: number) => readonly Entry[], readBoard: (b: Board) => number, standing: readonly Stand[] = [], cracks = 0): number[] =>
    TIERS.map((t) => readBoard(press(row(t), standing, cracks)));
  const alone = (key: KindKey) => (t: number): Entry[] => [[key, t]];
  const WALL: readonly Stand[] = [["wall", 3, { health: 10 }]];

  it("Lamp Cairn counts as more Cairns and more lights", () => {
    // Drive Home's hits: 1 + c(c + 1) / 2 for the c Cairns standing.
    expect(by((t) => [["waymark", t], "drive"], (b) => b.hurt / M(1))).toEqual([2, 2, 4, 4, 7, 11]);
    expect(by(alone("waymark"), (b) => b.lights)).toEqual([1, 1, 1, 2, 2, 3]);
  });

  it("Moonstone and the Lampstone: their lights, and the front foe Blinded", () => {
    expect(by(alone("moonstone"), (b) => b.lights)).toEqual([2, 2, 3, 3, 4, 5]);
    expect(by(alone("moonstone"), (b) => b.foe("blinded"))).toEqual([1, 1, 1, 2, 2, 3]);
    expect(by(alone("lamp"), (b) => b.foe("blinded"))).toEqual([0, 0, 1, 2, 3, 4]);
    // As it is laid, and not again from beside the course.
    expect(by(alone("lamp"), (b) => b.lights)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it("Pen Them In and Undermine: every foe", () => {
    for (const i of [0, 1]) {
      expect(by(alone("penin"), (b) => b.foe("blinded", i), WALL)).toEqual([1, 1, 2, 3, 4, 5]);
      expect(by(alone("findgrain"), (b) => b.foe("undermined", i))).toEqual([1, 1, 2, 3, 4, 5]);
    }
  });

  it("Ore Cart and Mother Lode: the ore", () => {
    const dig = (key: KindKey) => (t: number): Entry[] => [[key, t], "brace", "brace", ["pick", 2]];
    const each = (n: (t: number) => number, dug: number): number[] => TIERS.map((t) => n(t) * dug);
    const dug = press(["brace", "brace", "brace", ["pick", 2]]).course.dug;
    expect(dug).toBeGreaterThan(0);
    expect(by(dig("cart"), (b) => b.course.extra ?? 0)).toEqual(each((t) => [1, 1, 2, 3, 4, 5][t]!, dug));
    expect(by(dig("motherlode"), (b) => b.course.beyond ?? 0)).toEqual(each((t) => [1, 1, 2, 3, 4, 5][t]!, dug));
  });

  it("Long Shift makes less noise and fires what stands higher; past roots-metal it makes none", () => {
    expect(by(alone("longshift"), (b) => b.heard)).toEqual([2, 2, 1, 1, 0, 0]);
    expect(TIERS.map((t) => press([["longshift", t]], WALL).fired("wall"))).toEqual([[1, 1], [1, 1], [1, 1], [1, 2], [1, 2], [1, 3]]);
  });

  it("Set a Prop, Keld's Favour and Crumbling Blows give Guard M more, Rob the Walls hits for M more, and Topple for M more and its wall once more a tier it gives", () => {
    const m = TIERS.map(M);
    expect(by(alone("prop"), (b) => b.guard)).toEqual(m);
    expect(by(alone("commission"), (b) => b.guard)).toEqual(m);
    // The wall to Topple's left is built at 10; the wall at the end of the row stands at 10 as Rob the Walls fires, and gives 5.
    expect(by((t) => ["wall", ["topple", t]], (b) => b.hurt)).toEqual(TIERS.map((t) => M(t) + 10 * (1 + stepsAt(LIFT, t))));
    expect(by(alone("behindwall"), (b) => b.hurt, WALL)).toEqual(m.map((n) => 5 + n));
    expect(by(alone("holdsplit"), (b) => b.guard, [], 7)).toEqual(m.map((n) => 7 + n));
  });
});

describe("a count given for each tier (types.ts `Steps`)", () => {
  it("reads its five numbers for wood to roots-metal, and past it goes on by its last step, at least 1", () => {
    const at = (n: Parameters<typeof stepsAt>[0]) => [0, 1, 2, 3, 4, 5, 7].map((t) => stepsAt(n, t));
    expect(at([0, 0, 1, 2, 3])).toEqual([0, 0, 1, 2, 3, 4, 6]);
    expect(at([1, 1, 2, 4, 7])).toEqual([1, 1, 2, 4, 7, 10, 16]);
    expect(at([1, 1, 1, 2, 2])).toEqual([1, 1, 1, 2, 2, 3, 5]);
    expect(at([2, 2, 1, 1, 0])).toEqual([2, 2, 1, 1, 0, 0, 0]);
    expect(at(3)).toEqual([3, 3, 3, 3, 3, 3, 3]);
  });

  const card = (n: unknown) => ({ kind: "move", ops: [{ op: "tier", at: "next", n }] }) as unknown as Parameters<typeof parseCardData>[0];
  it("is read from a card's data, and a table of another length, of parts or below 0 is a fault", () => {
    expect(parseCardData(card([0, 0, 1, 2, 3])).problems).toEqual([]);
    for (const n of [[0, 0, 1, 2], [0, 0, 1, 2, 3, 4], [0, 0, 1, 2, 2.5], [-1, 0, 1, 2, 3], ["0", 0, 1, 2, 3], 0]) expect(parseCardData(card(n)).problems, JSON.stringify(n)).not.toEqual([]);
  });

  it("a step of 0 says nothing and does nothing, and a step above it says so", () => {
    const data: CourseCardData = { kind: "move", ops: [{ op: "tier", at: "next", n: LIFT }, { op: "guard", size: { m: 1, plus: 0 } }] };
    expect([1, 2].map((t) => courseText(data, t, COURSE_TUNING))).toEqual(["Guard 5.", "Guard 8. The next card gains a level."]);
  });
});

describe("the forge offers what a raise changes", () => {
  /** The cards whose words are the same a tier up, somewhere below roots-metal: the forge cannot raise them there. Each has its new number in another part of the 2026-12-22 round, which takes it off this list. */
  const NOT_YET: readonly KindKey[] = [
    "temper",
    // LN80: Struck Lode stays as it is.
    "lode",
  ];
  it("every other card says something new at each tier from stone to roots-metal", () => {
    const words = (k: KindKey, t: number) => courseText(KINDS[k].course, t, COURSE_TUNING);
    const same = (Object.keys(KINDS) as KindKey[]).filter((k) => [1, 2, 3].some((t) => words(k, t) === words(k, t + 1)));
    expect(same.filter((k) => !NOT_YET.includes(k))).toEqual([]);
  });
});

// Regression (2026-12-22; LN563): Muffle quieted ore shaken loose, so Muffle beside Shake Loose dug ore for as long as a
// slow foe let them, with nothing coming for it.
describe("ore shaken loose is heard after a Muffle", () => {
  it.each(["shake", "lode"] as const)("%s makes the noise after a Muffle that it makes alone", (key) => {
    const alone = press([key]).heard;
    expect(alone).toBeGreaterThan(0);
    expect(press(["muffle", key]).heard).toBe(alone);
  });
});
