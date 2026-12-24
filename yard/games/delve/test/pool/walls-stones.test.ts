// The walls and stones of the cards round (2026-12-22): Rocking Stone, Standing Stone, Counting Stones, Cairn Wall,
// Digging Cairn, Wall on Wall, Bounce Back, Gatepost, Get Behind the Wall, Rebuild, Lamp Niche, Hunker Down, Drop Your Guard,
// Brace the Door and Cairn Mortar. Each is laid in a fight at every tier, wood to a tier past roots-metal, Work is
// pressed, the foes act, and the board is read twice: as the Work leaves it and as Wren's next turn starts. Every press
// is held to what was shown before it: the Work's events, what the foes' hits take from Wren, what they are hit back
// for, and the Guard she keeps.

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyDef, EncSim, Game, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, endTurnPlan } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game as pack } from "../../content/index.ts";
import { courseCounts } from "../../mechanics/course/counts.ts";
import { foesTurn, forecastWork } from "../../mechanics/course/forecast.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { LIFT, digAt, magnitudeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { CourseState, NoiseState, Told } from "../../mechanics/types.ts";
import type { NoiseView } from "../../mechanics/noise/index.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { FOE, courseIn, edit, fixture, flat, foeId, raise, read, work } from "../helpers/course-fixture.ts";

const TIERS = [0, 1, 2, 3, 4, 5] as const;
const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
const D = (tier: number): number => digAt(COURSE_TUNING, tier);
/** The Guard a stone Brace gives. */
const BRACE = M(1) + 1;
/** What a raise gives the next card (tiers.ts `LIFT`). */
const L = (tier: number): number => stepsAt(LIFT, tier);

/** A card on a block: its tier (stone when not given), and what a thing standing there holds. */
type Put = readonly [KindKey, number, { readonly tier?: number; readonly health?: number; readonly n?: number }?];
type Fight = { readonly on?: string; readonly standing?: readonly Put[]; readonly held?: readonly string[]; readonly game?: Game; readonly lit?: boolean; readonly before?: (es: EncSim, c: CourseState) => void };
type Board = {
  /** As the Work leaves the fight, and as Wren's next turn starts. */
  readonly worked: GameState;
  readonly next: GameState;
  /** What the foes lost in the Work, front to back, and in their own turn. */
  readonly hurt: readonly number[];
  readonly back: readonly number[];
  /** Wren's Guard as the Work leaves it, and as her next turn starts. */
  readonly guard: number;
  readonly kept: number;
  /** The health she lost in the foes' turn. */
  readonly lost: number;
  /** The tiers a laid card fired at, by its place in the row. */
  readonly tiers: readonly (readonly number[])[];
  /** The health of the thing on a block as the Work leaves it, and as her next turn starts; null for an empty block. */
  readonly health: (at: number) => number | null;
  readonly then: (at: number) => number | null;
  /** The uids of the row, then of what stands, in the order given. */
  readonly uids: readonly CardUid[];
  readonly events: (ev: string) => number[];
};

const FOE_HP = 9000;

/**
 * A fight with a course of eight blocks, the row's cards in the hand, and what stands; five Braces are in the draw pile.
 * A fight with foes in the dark is lit, since no preview tells what a hidden move does.
 */
function set(row: readonly Put[], f: Fight): { readonly s: GameState; readonly uids: readonly CardUid[] } {
  const g = f.game ?? fixture;
  const all = [...row, ...(f.standing ?? [])];
  const deck = [...all.map(([k, , x]) => ({ card: kindId(k), upgraded: (x?.tier ?? 1) > 0, tier: x?.tier ?? 1 })), ...Array.from({ length: 5 }, () => ({ card: kindId("brace"), upgraded: true, tier: 1 }))];
  const caseId = (f.on ?? (g === fixture ? "fx_tor" : fightId(1))) as ReturnType<typeof fightId>;
  const s0 = encounterState(g, { caseId, difficulty: "regular", soured: false, deck, relics: (f.held ?? []).map((k) => keepsakeId(k as never)) as never, flags: [], hp: 70 }, 1);
  const cards = (Object.keys(s0.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
  const uids = cards.slice(0, all.length);
  const s = edit(s0, (es, c) => {
    (c as { len: number }).len = 8;
    if (f.lit ?? g !== fixture) (c as { litAlways: boolean }).litAlways = true;
    for (const e of es.enc.enemies) e.hp = FOE_HP;
    const p = es.enc.piles;
    p.window = [];
    p.discard = [];
    p.exhausted = [];
    p.hand = uids.slice(0, row.length).map((uid) => ({ uid, paired: false }));
    p.unseen = cards.slice(row.length);
    for (const [i, [, at, x]] of (f.standing ?? []).entries()) raise(es, c, uids[row.length + i]!, at, { ...(x?.health === undefined ? {} : { health: x.health }), ...(x?.n === undefined ? {} : { n: x.n }) });
    f.before?.(es, c);
  }, g);
  return { s, uids };
}

/** Lays the row, reads what is shown, presses Work, lets the foes act, and holds the two to each other. */
function press(row: readonly Put[], f: Fight = {}): Board {
  const g = f.game ?? fixture;
  const { s, uids } = set(row, f);
  return end(s, row.map(([, at], i) => `${uids[i]!}@${at}`).join(","), uids, g);
}

function end(s: GameState, payload: string, uids: readonly CardUid[], g: Game = fixture): Board {
  const said = forecastWork(g, s, payload)!;
  const shown = flat(said.events);
  const plan = endTurnPlan(g, s, payload)!;
  const foes = foesTurn(g, s, payload, said.after);
  const { state: next, events } = work(s, payload, g);
  const all = flat(events);
  expect(all.slice(0, shown.length), "the forecast says what the Work does").toEqual(shown);
  const hp = (x: GameState): number[] => read(s, g).enc.enemies.map((e) => read(x, g).enc.enemies.find((y) => y.uid === e.uid)?.hp ?? 0);
  const [was, mid, then] = [hp(s), hp(said.after), hp(next)];
  const back = mid.map((n, i) => n - then[i]!);
  const lost = said.after.run.hp - next.run.hp;
  const kept = read(next, g).enc.player.block;
  // A foe that falls to the hit loses the health it had, however hard the hit.
  const told = read(s, g).enc.enemies.map((e, i) => Math.min(mid[i]!, foes.hits.filter((h) => h.foe === (e.uid as number)).reduce((a, h) => a + h.amount, 0)));
  expect([plan.afterBlock, told, foes.guard], "what is shown of the foes' turn is what happens in it").toEqual([lost, back, kept]);
  // And of the walls they strike: the health left, and those that come back to the hand.
  const stood = (x: GameState, uid: number): number => courseIn(x, g).built.find((b) => b.uid === uid)?.health ?? 0;
  const raised = (x: GameState, uid: number): number => courseIn(x, g).raised?.[String(uid)] ?? 0;
  for (const b of courseIn(said.after, g).built) {
    const w = foes.walls.find((x) => x.uid === b.uid);
    expect([w?.health ?? b.health, w?.back ?? 0], "and of the walls").toEqual([stood(next, b.uid), raised(next, b.uid) - raised(said.after, b.uid)]);
  }
  const on = (x: GameState) => (at: number): number | null => courseIn(x, g).built.find((b) => b.at === at)?.health ?? null;
  return {
    worked: said.after, next, hurt: was.map((n, i) => n - mid[i]!), back, guard: read(said.after, g).enc.player.block, kept, lost,
    tiers: uids.map((uid) => shown.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === uid ? [e.n] : []))),
    health: on(said.after), then: on(next), uids,
    events: (ev) => all.flatMap((e) => (e.e === "mech" && e.ev === ev ? [e.n] : [])),
  };
}

/** `of` the board at each tier. */
const by = <T,>(row: (tier: number) => Board, of: (b: Board) => T): T[] => TIERS.map((t) => of(row(t)));
/** `n` of each tier. */
const each = (n: (tier: number) => number): number[] => TIERS.map(n);
const rise = (c: number): number => (c * (c + 1)) / 2;
const words = (key: KindKey, tier = 1, held: readonly string[] = []): string => cardText(pack, pack.content.cards[kindId(key)]!, tier, held.map((k) => keepsakeId(k as never)))!;
const wall = (at: number, health = 100): Put => ["wall", at, { health }];
/** The fight of three: Digger hits for 8, Mender batters for 8, Stair Watch reaches past walls for 6. */
const THREE: Fight = { on: "fx_three" };

describe("the faces at stone", () => {
  it.each([
    ["foot", "Hit 5 per Cairn each turn. +1 block, +1 card a turn. Also a Cairn."],
    ["standing", "Guard 5 each turn. Keep half your Guard. Also a Cairn."],
    ["counting", "Every fourth card you lay after it activates twice. Also a Cairn."],
    ["throughstone", "Wall 10, +5 each turn. Also a Cairn."],
    ["claimcairn", "Dig 2 each turn, from any block. Also a Cairn."],
    ["turf", "Wall 5, +5 each turn. Broken, it stands up again. Hits with cards beside it, losing half its health."],
    ["hurdle", "Wall 7, +5 each turn. Blinds attackers. Hits with cards beside it, losing half its health."],
    ["staggered", "Each wall gains the health of the wall before it, and 5 more."],
    ["isthatall", "This turn, your walls gain the health that hits would take from them."],
    ["buttress", "Each hit on a wall to its right hits back for 10."],
    ["gatepost", "Walls to its right gain 2 each turn. No hit passes them."],
    ["getbehind", "Guard 5 behind your walls. Spare Guard hits back."],
    ["rebuild", "Each turn, throw the wall on its left. What falls returns a level higher."],
    ["niche", "Walls beside it become lights, and gain 5 health per light."],
    ["digin", "Guard 2, then double your Guard."],
    ["counterweight", "Guard 5. Hit for all your Guard, and lose it."],
    ["door", "Guard 5 per foe. What your noise wakes comes a turn later."],
  ] as const)("%s", (key, face) => {
    expect(words(key)).toBe(face);
    for (const t of TIERS) expect(words(key, t).split(/\s+/).length, `${key} at ${t}`).toBeLessThanOrEqual(40);
  });

  it("Cairn Mortar says a wall is a Cairn on the wall's own face", () => {
    expect(pack.content.relics[keepsakeId("dovetail") as never]!.says).toBe("Your walls have half again the health. Each is also a Cairn.");
    expect(words("wall", 1, ["dovetail"])).toBe("Wall 15, +5 each turn. Also a Cairn.");
    expect(words("throughstone", 1, ["dovetail"])).toBe(words("throughstone").replace("Wall 10", "Wall 15"));
  });
});

describe("Rocking Stone", () => {
  /** How long the fight's course is; `set` gives it eight blocks. */
  const long = (s: GameState): number => courseIn(s).len;
  it("hits the front foe for M for each Cairn standing, itself one, as it is laid and at every Work after", () => {
    expect(by((t) => press([["foot", 0, { tier: t }]]), (b) => b.hurt[0])).toEqual(each(M));
    expect(press([["foot", 2]], { standing: [["cairn", 5], ["heaped", 6]] }).hurt[0]).toBe(4 * M(1));
    // Standing already, with nothing laid; a wall is no Cairn.
    expect(press([], { standing: [["foot", 0], ["standing", 1], wall(2)] }).hurt[0]).toBe(2 * M(1));
  });
  it("brings a block as it is laid, and no more at the Works after, so a course of four with it has four for other cards", () => {
    const b = press([["foot", 0]]);
    expect([long(b.worked), long(b.next)]).toEqual([9, 9]);
    expect(long(end(b.next, "", b.uids).next)).toBe(9);
    expect(long(press([["foot", 0], ["foot", 1]]).worked)).toBe(10);
    expect(long(press([], { standing: [["foot", 0]] }).worked)).toBe(8);
  });
  it("the draw grows by a card with the course", () => {
    // Two blocks and five Braces to draw: a course of eight draws the whole pile either way.
    const short = { before: (_: EncSim, c: CourseState) => void ((c as { len: number }).len = 2) };
    const hand = (k: "foot" | "cairn"): number => read(press([[k, 0]], short).next).enc.piles.hand.length;
    expect([hand("cairn"), hand("foot")]).toEqual([4, 5]);
  });
  it("Drive Home counts it, and one Rocking Stone counts the other", () => {
    const b = press([["foot", 0], ["drive", 1]]);
    expect(b.hurt[0]).toBe(M(1) + (1 + rise(1)) * M(1));
    expect(press([], { standing: [["foot", 0], ["foot", 1]] }).hurt[0]).toBe(2 * 2 * M(1));
  });
  it("Landslide throws it down with the rest, and the block it brought stays", () => {
    const b = press([["foot", 0], ["landslide", 1]], { standing: [["cairn", 4]] });
    expect([b.hurt[0], b.health(0), b.health(4), long(b.worked)]).toEqual([2 * M(1) + rise(2) * 2 * M(1), null, null, 9]);
  });
});

describe("Standing Stone", () => {
  const HIT = FOE.wolf.hit;
  it("gives Guard M, and half of what the foes leave stays, rounded down", () => {
    const boards = TIERS.map((t) => press([["standing", 0, { tier: t }]], { on: "fx_wolf" }));
    expect(boards.map((b) => b.guard)).toEqual(each(M));
    expect(boards.map((b) => b.kept)).toEqual(each((t) => Math.floor(Math.max(0, M(t) - HIT) / 2)));
  });
  it("two keep half, no more; with none it all falls", () => {
    const row: readonly Put[] = [["brace", 0, { tier: 3 }]];
    const left = (stones: number): number => M(3) + 1 + stones * M(1) - HIT;
    const kept = (stones: number): number => press(row, { on: "fx_wolf", standing: Array.from({ length: stones }, (_, i): Put => ["standing", 4 + i]) }).kept;
    expect([kept(0), kept(1), kept(2)]).toEqual([0, Math.floor(left(1) / 2), Math.floor(left(2) / 2)]);
  });
  it("what it keeps never grows past a turn's own Guard: a Brace every turn settles, and no turn waited gains", () => {
    // g(n + 1) = floor((g(n) + given) / 2) stops under what one turn gives.
    let s = set([], { on: "fx_tor", standing: [["standing", 0, { tier: 4 }]] }).s;
    const kept: number[] = [];
    for (let i = 0; i < 9; i++) {
      s = work(s, "").state;
      kept.push(read(s).enc.player.block);
    }
    expect(Math.max(...kept)).toBeLessThan(M(4));
    expect(kept.at(-1)).toBe(kept.at(-2));
  });
});

describe("Counting Stones", () => {
  const four = (t: number): Board => press([["counting", 0, { tier: t }], ["brace", 1], ["brace", 2], ["brace", 3], ["brace", 4], ["brace", 5]]);
  it("the fourth card laid to its right fires more, by its own metal, and the count goes on from there", () => {
    expect(by(four, (b) => b.tiers.slice(1).map((x) => x.length))).toEqual(TIERS.map((t) => [1, 1, 1, [2, 2, 3, 4, 5, 6][t], 1]));
    expect(by(four, (b) => courseIn(b.worked).built[0]!.n)).toEqual(TIERS.map(() => 1));
  });
  it("the count carries from Work to Work", () => {
    const b = press([["brace", 1], ["brace", 2]], { standing: [["counting", 0, { n: 3 }]] });
    expect([b.tiers[0]!.length, b.tiers[1]!.length, courseIn(b.next).built[0]!.n]).toEqual([2, 1, 1]);
  });
  it("it counts cards laid, once each: not a card fired twice, not one to its left, not one that stands", () => {
    const n = (row: readonly Put[], standing: readonly Put[]): number => courseIn(press(row, { standing }).worked).built.find((x) => x.card === kindId("counting"))!.n;
    expect(n([["swing", 1], ["brace", 2]], [["counting", 0]])).toBe(2);
    expect(n([["brace", 0], ["brace", 3]], [["counting", 2], wall(5)])).toBe(1);
    // Fired twice itself, by a Once More or by Long Shift, it counts the Work once.
    expect(n([["swing", 0], ["counting", 1], ["brace", 2]], [])).toBe(1);
    expect(n([["longshift", 3], ["brace", 4]], [["counting", 0]])).toBe(2);
  });
  it("it is a Cairn", () => {
    expect(press([["counting", 0], ["drive", 1]]).hurt[0]).toBe(2 * M(1));
  });
  it("a wall laid as the fourth is built and gains at once, and strikes for none of it under a Fold", () => {
    const b = press([["wall", 1]], { standing: [["counting", 0, { n: 3 }], ["fold", 3, { health: 50 }]] });
    expect(b.health(1)).toBe(3 * M(1));
    expect(b.hurt[0]).toBe(0);
  });
});

describe("Cairn Wall and Digging Cairn", () => {
  it("Cairn Wall is a wall and a Cairn", () => {
    expect(by((t) => press([["throughstone", 0, { tier: t }]]), (b) => b.health(0))).toEqual(each((t) => 2 * M(t)));
    expect(by((t) => press([["drive", 1]], { standing: [["throughstone", 0, { tier: t, health: 20 }]] }), (b) => [b.health(0), b.hurt[0]])).toEqual(TIERS.map((t) => [20 + M(t), 2 * M(1)]));
    // The Fold counts it as the second wall, so a card laid beside the Fold gives 3 times M, and Topple throws it.
    expect(press([["counting", 3]], { standing: [["throughstone", 0, { health: 20 }], wall(1), ["fold", 2, { health: 20 }]] }).hurt[0]).toBe(3 * M(1));
    const thrown = press([["topple", 1]], { standing: [["throughstone", 0, { health: 20 }]] });
    expect([thrown.health(0), thrown.hurt[0]]).toEqual([null, 20 + M(1) + M(1)]);
  });
  it("Cairn Wall breaks at no health, and its card goes to the discard pile", () => {
    const b = press([], { on: "fx_wolf", standing: [["throughstone", 0, { health: 1 }]] });
    expect([b.then(0), b.events("broke")]).toEqual([null, [1]]);
  });
  it("Digging Cairn digs D at every Work from the middle of the course, a wall on the face, until the seam is dug out", () => {
    const vein: Fight = { on: "fx_vein" };
    expect(by((t) => press([["claimcairn", 2, { tier: t }]], { ...vein, standing: [wall(7)] }), (b) => [courseIn(b.worked).dug, courseIn(b.worked).seam.ore])).toEqual(TIERS.map((t) => [Math.min(9, D(t)), 9 - Math.min(9, D(t))]));
    let s = set([], { ...vein, standing: [["claimcairn", 2], wall(7)] }).s;
    for (let i = 0; i < 7; i++) s = work(s, "").state;
    expect([courseIn(s).dug, courseIn(s).seam.ore, courseIn(s).beyond ?? 0]).toEqual([9, 0, 0]);
  });
  it("its ore is heard, and it counts as a Cairn", () => {
    const heard = (row: readonly Put[]): number => (read(press(row, { game: pack }).worked, pack).enc.mech![NOISE] as unknown as NoiseState).heard;
    expect(heard([["claimcairn", 0]])).toBeGreaterThan(heard([["cairn", 0]]));
    expect(press([["claimcairn", 0], ["drive", 1]]).hurt[0]).toBe(2 * M(1));
  });
});

/** Walls on blocks 0, 1 and 2. */
const WALLS: readonly Put[] = [wall(0, 10), wall(1, 20), wall(2, 30)];
const gains = (b: Board, was: readonly Put[]): number => was.reduce((a, [, at, x]) => a + (b.health(at)! - x!.health!), 0);

describe("Wall on Wall", () => {
  it("each wall after the first gains the wall before it as it stands then, and M", () => {
    // Behind the walls, so each has fired and gained its own M first.
    const read3 = (b: Board): (number | null)[] => [0, 1, 2].map(b.health);
    expect(by((t) => press([["staggered", 5, { tier: t }]], { standing: WALLS }), read3)).toEqual(
      TIERS.map((t) => {
        const a = 10 + M(1);
        const second = 20 + M(1) + a + M(t);
        return [a, second, 30 + M(1) + second + M(t)];
      }),
    );
  });
  it("one wall, or none, gains nothing", () => {
    expect(press([["staggered", 5]], { standing: [wall(0, 10)] }).health(0)).toBe(10 + M(1));
    expect(press([["staggered", 5]]).hurt).toEqual([0]);
  });
});

// 2026-12-23: under a Fold a wall hits for the card laid to its right, and for no health it gains (it hit for all a card gave it).
describe("with Ring Wall standing, a wall hits for none of the health a card gives it", () => {
  const FOLD: Put = ["fold", 3, { health: 40 }];
  const ALL = [...WALLS, FOLD];
  type Case = { readonly name: string; readonly row: readonly Put[]; readonly standing?: readonly Put[]; /** What the wall to the card's left hits for. */ readonly hits?: number };
  const CASES: readonly Case[] = [
    { name: "staggered", row: [["staggered", 5]] },
    { name: "raisecourse", row: [["raisecourse", 5]] },
    { name: "gatepost laid before them", row: [["gatepost", 0]], standing: [wall(1, 10), wall(2, 20), FOLD] },
    { name: "niche between them, a light lit", row: [["niche", 1]], standing: [wall(0, 10), wall(2, 20), FOLD, ["waymark", 6]], hits: 3 * M(1) },
    { name: "counting stones, the fourth a Raise a Course", row: [["raisecourse", 5]], standing: [...WALLS, FOLD, ["counting", 4, { n: 3 }]] },
  ];
  it.each(CASES)("$name", ({ row, standing = ALL, hits = 0 }) => {
    const lift = (t: number) => press(row.map(([k, at], i): Put => [k, at, { tier: i === row.length - 1 ? t : 1 }]), { standing });
    for (const t of TIERS) {
      const b = lift(t);
      const walls = standing.filter(([k]) => k === "wall" || k === "fold");
      expect([t, b.hurt[0]]).toEqual([t, hits]);
      expect(gains(b, walls)).toBeGreaterThan(walls.length * M(1));
    }
  });
  it("a card laid apart from them has none hit, and one laid to the Fold's right has the Fold hit", () => {
    expect([press([["buttress", 5]], { standing: ALL }).hurt[0], press([["buttress", 4]], { standing: ALL }).hurt[0]]).toEqual([0, 6 * M(1)]);
  });
  it("Topple throws every wall but the Fold, and Rebuild brings each back once", () => {
    const b = press([["topple", 5]], { standing: [...ALL, ["rebuild", 6]] });
    const thrown = b.uids.slice(1, 4);
    const hand = read(b.next).enc.piles.hand.map((h) => h.uid);
    expect([b.health(0), b.health(3) === null, b.events("rebuilt")]).toEqual([null, false, [1, 1, 1]]);
    expect(thrown.map((u) => hand.filter((h) => h === u).length)).toEqual([1, 1, 1]);
  });
});

describe("Turf Wall and Swinging Gate: a card beside one that hits has it hit for its health, and half of that is gone", () => {
  /** What the row deals with `kind` standing on block 2 at 40, past what it deals with a wall there that only stands. */
  const more = (row: readonly Put[], kind: KindKey = "turf", standing: readonly Put[] = []): number[] => {
    const [own, bare] = [kind, "wall" as const].map((k) => press(row, { on: "fx_three", standing: [[k, 2, { health: 40 }], ...standing] }).hurt);
    return own!.map((n, i) => n - bare![i]!);
  };
  /** The health a wall of `h` is left with once it has struck. */
  const left = (h: number): number => h - Math.floor(h / 2);

  it.each(["turf", "hurdle"] as const)("%s: struck from its left before it gains, from its right after, and from both sides twice", (k) => {
    const before = press([["pick", 1]], { standing: [[k, 2, { health: 40 }]] });
    expect([more([["pick", 1]], k)[0], before.health(2), before.events("robbed")]).toEqual([40, 20 + M(1), [20]]);
    const after = press([["pick", 3]], { standing: [[k, 2, { health: 40 }]] });
    expect([more([["pick", 3]], k)[0], after.health(2)]).toEqual([40 + M(1), left(40 + M(1))]);
    const both = press([["pick", 1], ["pick", 3]], { standing: [[k, 2, { health: 40 }]] });
    expect([more([["pick", 1], ["pick", 3]], k)[0], both.health(2)]).toEqual([40 + 20 + M(1), left(20 + M(1))]);
  });

  it("a card that hits no foe, and one a block away, leave it whole", () => {
    for (const row of [[["brace", 1]], [["pick", 0]], [["pick", 4]]] as const) {
      expect([row[0][0], more(row), press(row, { standing: [["turf", 2, { health: 40 }]] }).health(2)]).toEqual([row[0][0], [0, 0, 0], 40 + M(1)]);
    }
  });

  it("laid flat it hits for nothing, and a wall of 1 hits for 1 and stands", () => {
    const flat = press([["pick", 1]], { standing: [["turf", 2, { health: 1 }]], before: (_es, c) => Object.assign(c.built[0]!, { health: 0, flat: true }) });
    expect([flat.events("robbed"), flat.health(2)]).toEqual([[], M(1)]);
    const one = press([["pick", 1]], { standing: [["turf", 2, { health: 1 }]] });
    expect([one.hurt[0]! - flat.hurt[0]!, one.health(2)]).toEqual([1, 1 + M(1)]);
  });

  it("a strike between two of them has both hit, and again each time it fires", () => {
    const two: readonly Put[] = [["turf", 0, { health: 40 }], ["hurdle", 2, { health: 40 }]];
    const alone = press([["pick", 1]]).hurt[0]!;
    expect(press([["pick", 1]], { standing: two }).hurt[0]).toBe(alone + 40 + M(1) + 40);
    // Once More fires it twice, and half is gone before its second.
    expect(more([["swing", 0], ["pick", 1]], "hurdle")[0]).toBe(40 + 20);
  });

  it("the card after a Cast the Light has it hit every foe", () => {
    expect(more([["cast", 0], ["pick", 1]])).toEqual([40, 40, 40]);
  });

  it("beside a Ring Wall it hits for the health the card gives it, and then for all it has", () => {
    const b = press([["pick", 1]], { standing: [["turf", 2, { health: 40 }], ["fold", 5, { health: 40 }]] });
    const plain = press([["pick", 1]], { standing: [["wall", 2, { health: 40 }], ["fold", 5, { health: 40 }]] });
    const given = plain.health(2)! - 40 - M(1);
    expect([given > 0, b.hurt[0]! - plain.hurt[0]!, b.health(2)]).toEqual([true, 40 + given, left(40 + given) + M(1)]);
  });
});

describe("Bounce Back", () => {
  const HP = (b: Board): readonly number[] => b.back;
  it("each hit a wall to its right takes is hit back for 2M: the plain one and the battering one, not the one that reaches past", () => {
    expect(by((t) => press([["buttress", 0, { tier: t }]], { ...THREE, standing: [wall(3)] }), HP)).toEqual(TIERS.map((t) => [2 * M(t), 2 * M(t), 0]));
  });
  it("a wall to its left is not its wall, and two of them hit back twice", () => {
    expect(press([], { ...THREE, standing: [wall(3), ["buttress", 5]] }).back).toEqual([0, 0, 0]);
    expect(press([], { ...THREE, standing: [["buttress", 0], ["buttress", 1], wall(3)] }).back).toEqual([4 * M(1), 4 * M(1), 0]);
  });
  it("the hit that breaks a wall is hit back too, and one hit through two walls is hit back once", () => {
    // Digger's 8 breaks the wall of 2 nearest the foes and goes on into the wall behind it.
    const b = press([], { on: "fx_noon", lit: true, standing: [["buttress", 0], ["wall", 2, { tier: 0, health: 100 }], ["wall", 3, { tier: 0, health: 1 }]], before: (es) => void es.enc.enemies.splice(0, 1) });
    expect(b.then(3)).toBeNull();
    expect(b.back[0]).toBe(2 * M(1));
  });
  it("a foe felled by it lands no more of its hits, and the preview says so", () => {
    const digger = fixture.content.enemies[foeId("noonman")] as EnemyDef;
    const [strike] = digger.pattern.actions;
    const thrice = { ...digger, pattern: { ...digger.pattern, actions: [{ ...strike!, effect: [{ op: "attack", amount: 7, times: 3 }] }] } } as unknown as EnemyDef;
    const g: Game = { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [thrice.id]: thrice } } };
    const hit = (hp: number): Board => press([], { game: g, on: "fx_three", lit: false, standing: [["buttress", 0], wall(3)], before: (es) => {
      es.enc.enemies.splice(1, 1);
      es.enc.enemies[0]!.hp = hp;
    } });
    // 2M is 10 at stone: 15 health falls to the second hit back, so the wall takes two strikes, not three.
    const wallAfter = (b: Board): number => 100 + M(1) - b.events("walled").reduce((a, n) => a + n, 0);
    expect(hit(FOE_HP).then(3)).toBe(100 + M(1) - 3 * 7);
    const felled = hit(15);
    expect([felled.events("walled"), wallAfter(felled)]).toEqual([[7, 7], 100 + M(1) - 14]);
  });
  it("with a Gatepost between it and the wall, the hit that reaches past walls is hit back too", () => {
    expect(press([], { ...THREE, standing: [["buttress", 0], ["gatepost", 1], wall(3)] }).back).toEqual([2 * M(1), 2 * M(1), 2 * M(1)]);
  });
});

describe("Gatepost", () => {
  it("walls to its right gain D, take a battering hit as a plain one and meet one that reaches past", () => {
    const hits = FOE.noonman.hit + FOE.tender.hit + FOE.watch.hit;
    const boards = TIERS.map((t) => press([["gatepost", 0, { tier: t }]], { ...THREE, standing: [wall(3)] }));
    expect(boards.map((b) => [b.health(3), b.then(3), b.lost])).toEqual(TIERS.map((t) => [100 + D(t) + M(1), 100 + D(t) + M(1) - hits, 0]));
  });
  it("a wall to its left gets none of it", () => {
    const b = press([], { ...THREE, standing: [wall(1), ["gatepost", 2]] });
    expect([b.health(1), b.then(1), b.lost]).toEqual([100 + M(1), 100 + M(1) - FOE.noonman.hit - 2 * FOE.tender.hit, FOE.watch.hit]);
  });
});

// 2026-12-24.
describe("Is That All?", () => {
  /** How many times over the walls gain what a hit would take, by tier. */
  const N = (t: number): number => stepsAt([1, 1, 2, 3, 4], t);
  const { noonman, tender, watch, wolf } = { noonman: FOE.noonman.hit, tender: FOE.tender.hit, watch: FOE.watch.hit, wolf: FOE.wolf.hit };
  it("each wall struck gains what the hit would take, so many times over; a battering hit takes twice, and one that reaches past walls feeds none", () => {
    const boards = TIERS.map((t) => press([["isthatall", 5, { tier: t }]], { ...THREE, standing: [wall(3)] }));
    expect(boards.map((b) => [b.health(3), b.then(3), b.lost])).toEqual(TIERS.map((t) => [100 + M(1), 100 + M(1) + N(t) * (noonman + 2 * tender), watch]));
    expect([2, 3, 4].map((t) => words("isthatall", t))).toEqual(["twice", "3 times", "4 times"].map((n) => `This turn, your walls gain ${n} the health that hits would take from them.`));
  });
  it("a wall stops no more of a hit than it has health: the rest goes on to the wall behind it, and to her", () => {
    const thin = (at: number): Put => ["wall", at, { tier: 0, health: 1 }], has = 1 + M(0);
    expect(wolf).toBeGreaterThan(has);
    const one = press([["isthatall", 5]], { on: "fx_wolf", standing: [thin(3)] });
    expect([one.health(3), one.then(3), one.lost, one.events("broke"), one.events("walled")]).toEqual([has, 2 * has, wolf - has, [], []]);
    const two = press([["isthatall", 5]], { on: "fx_wolf", standing: [thin(2), thin(3)] });
    expect([two.then(3), two.then(2), two.lost]).toEqual([2 * has, has + (wolf - has), 0]);
  });
  it("two add up, and it lasts one turn", () => {
    const b = press([["isthatall", 5], ["isthatall", 6, { tier: 2 }]], { on: "fx_wolf", standing: [wall(3)] });
    expect(b.then(3)).toBe(100 + M(1) + 3 * wolf);
    expect(end(b.next, "", b.uids).then(3)).toBe(100 + 2 * M(1) + 3 * wolf - wolf);
  });
  it("Guard takes its share first, and with no wall it does nothing", () => {
    expect(press([["brace", 5], ["isthatall", 6]], { on: "fx_wolf", standing: [wall(3)] }).then(3)).toBe(100 + M(1) + Math.max(0, wolf - BRACE));
    expect(press([["isthatall", 5]], { on: "fx_wolf" }).lost).toBe(wolf);
  });
  it("the wall is hit all the same: a Bounce Back hits back, a Swinging Gate blinds, a Gatepost has the hit past walls feed it", () => {
    expect(press([["isthatall", 5]], { ...THREE, standing: [["buttress", 0], wall(3)] }).back).toEqual([2 * M(1), 2 * M(1), 0]);
    const gate = press([["isthatall", 5]], { on: "fx_wolf", standing: [["hurdle", 3, { health: 50 }]] });
    expect([gate.then(3), read(gate.next).enc.enemies[0]!.statuses["blinded" as never]]).toEqual([50 + M(1) + wolf, read(press([], { on: "fx_wolf", standing: [["hurdle", 3, { health: 50 }]] }).next).enc.enemies[0]!.statuses["blinded" as never]]);
    const post = press([["isthatall", 5]], { ...THREE, standing: [["gatepost", 0], wall(3)] });
    expect([post.then(3), post.lost]).toEqual([100 + D(1) + M(1) + noonman + tender + watch, 0]);
  });
  it("what a Rampart gains beside another wall is Guard too, which the next hit meets", () => {
    const b = press([["isthatall", 6]], { ...THREE, standing: [wall(2), ["rampart", 3, { health: 50 }]] });
    // The first hit meets the Guard of the Work, the second what the first gave, the third what the second gave.
    const first = noonman - b.guard, second = 2 * (tender - first);
    expect([first, second].every((n) => n > 0)).toBe(true);
    expect([b.then(3), b.lost]).toEqual([b.health(3)! + first + second, Math.max(0, watch - second)]);
  });
  it("a wall that gained has lost nothing for a Crust of Bread", () => {
    expect(courseIn(press([["isthatall", 5]], { on: "fx_wolf", standing: [wall(3)] }).next).wallsLost).toBeUndefined();
    expect(courseIn(press([], { on: "fx_wolf", standing: [wall(3)] }).next).wallsLost).toBe(wolf);
  });
});

describe("Get Behind the Wall", () => {
  it("gives Guard M, and no hit touches it while a wall stands, reach too", () => {
    const boards = TIERS.map((t) => press([["getbehind", 0, { tier: t }]], { ...THREE, standing: [wall(3), ["standing", 5]] }));
    expect(boards.map((b) => [b.guard, b.kept, b.lost])).toEqual(TIERS.map((t) => [M(t) + M(1), Math.floor((M(t) + M(1)) / 2), 0]));
    expect(boards[1]!.then(3)).toBe(100 + M(1) - FOE.noonman.hit - 2 * FOE.tender.hit - FOE.watch.hit);
  });
  it("the walls gone, Guard takes the rest; and it lasts one turn", () => {
    const b = press([["getbehind", 0]], { on: "fx_wolf", standing: [["wall", 3, { tier: 0, health: 1 }]] });
    // The wall of 1 gained 3 and took 4 of the wolf's 7; Guard took the other 3.
    expect([b.then(3), b.lost]).toEqual([null, 0]);
    const later = end(b.next, "", b.uids);
    expect(later.lost).toBe(FOE.wolf.hit);
  });
  it("with a Bounce Back every hit is hit back", () => {
    // The front foe takes the Guard left too.
    expect(press([["getbehind", 4]], { ...THREE, standing: [["buttress", 0], wall(3)] }).back).toEqual([2 * M(1) + M(1), 2 * M(1), 2 * M(1)]);
  });
  it("the Guard left hits the front foe as the next turn starts, all of it with a wall, what the hits left with none, and with no wall about to fall", () => {
    const guard = (t: number): number => BRACE + M(t);
    expect(by((t) => press([["brace", 0], ["getbehind", 1, { tier: t }]], { ...THREE, standing: [wall(3)] }), (b) => b.back)).toEqual(TIERS.map((t) => [guard(t), 0, 0]));
    const bare = by((t) => press([["brace", 0], ["getbehind", 1, { tier: t }]], { on: "fx_wolf" }), (b) => [b.back[0], b.kept]);
    expect(bare).toEqual(TIERS.map((t) => [Math.max(0, guard(t) - FOE.wolf.hit), 0]));
  });
  it("each one laid hits with it, a Standing Stone still keeps half, and the turn after there is none", () => {
    const b = press([["getbehind", 0], ["getbehind", 1]], { ...THREE, standing: [wall(3), ["standing", 5]] });
    expect([b.back[0], b.kept]).toEqual([2 * 3 * M(1), Math.floor((3 * M(1)) / 2)]);
    expect(end(b.next, "", b.uids).back).toEqual([0, 0, 0]);
  });
  it("the hit can win the fight, and is no part of the Work's own win", () => {
    const { s, uids } = set([["getbehind", 0]], { on: "fx_wolf", standing: [wall(3)], before: (es) => void (es.enc.enemies[0]!.hp = 3) });
    const said = forecastWork(fixture, s, `${uids[0]}@0`)!;
    expect(read(said.after).enc.outcome).toBeNull();
    const next = work(s, `${uids[0]}@0`).state;
    expect(next.screen.screen === "encounter" ? next.screen.enc.outcome : next.run.lastEncounter?.result).toBe("victory");
  });
});

describe("Rebuild", () => {
  const N = (t: number): number => [1, 1, 2, 3, 4, 5][t]!;
  const hand = (s: GameState): number[] => read(s).enc.piles.hand.map((h) => h.uid as number);
  it("each Work it throws the wall just left of it for its health, and the wall is back, higher, to be thrown again", () => {
    for (const t of TIERS) {
      const b = press([], { standing: [wall(2, 20), ["rebuild", 3, { tier: t }]] });
      const thrown = b.uids[0]!;
      expect([t, b.hurt[0], b.health(2), b.events("rebuilt"), hand(b.next).includes(thrown as number)]).toEqual([t, 20 + M(1), null, [N(t)], true]);
      // Laid there again it is built, and thrown in the same Work.
      expect([t, end(b.next, `${thrown}@2`, [thrown]).hurt[0]]).toEqual([t, 2 * M(1 + N(t))]);
    }
  });
  it("it throws no wall further left, to its right, or lying flat, and never two", () => {
    const at = (standing: readonly Put[]): (number | undefined)[] => {
      const b = press([], { standing });
      return [b.hurt[0], b.events("toppled").length];
    };
    expect(at([wall(1), ["rebuild", 3], wall(4)])).toEqual([0, 0]);
    expect(at([["cairn", 2], ["rebuild", 3]])).toEqual([0, 0]);
    expect(at([wall(1, 10), wall(2, 10), ["rebuild", 3]])).toEqual([10 + M(1), 1]);
    expect(at([["rebuild", 3]])).toEqual([0, 0]);
  });
  it("a wall and a Rebuild laid in one Work: built, thrown and coming back", () => {
    const b = press([["throughstone", 0], ["rebuild", 1]]);
    expect([b.hurt[0], b.events("rebuilt"), hand(b.next).includes(b.uids[0]! as number)]).toEqual([2 * M(1), [1], true]);
  });
  it("a wall that breaks comes back to the next hand, higher for the fight, and is built and gains at that metal", () => {
    for (const t of TIERS) {
      const b = press([["rebuild", 0, { tier: t }]], { on: "fx_wolf", standing: [["wall", 3, { health: 1, tier: 0 }]] });
      const fell = b.uids[1]!;
      expect([t, b.then(3), hand(b.next).filter((u) => u === fell).length, courseIn(b.next).raised]).toEqual([t, null, 1, { [String(fell)]: N(t) }]);
      const again = end(b.next, `${fell}@3`, [fell]);
      expect([t, again.health(3), again.tiers[0]]).toEqual([t, 2 * M(N(t)), [N(t)]]);
    }
  });
  it("it draws a card more for it: the turn's own draw is not one short", () => {
    const n = (standing: readonly Put[]): number => hand(press([], { on: "fx_wolf", standing }).next).length;
    expect(n([["rebuild", 0], ["wall", 3, { health: 1, tier: 0 }]])).toBe(n([["rebuild", 0], wall(3)]) + 1);
  });
  it("Landslide and Topple throw what comes back, a Cairn lifting by its new metal", () => {
    const b = press([["landslide", 5]], { standing: [["rebuild", 0, { tier: 2 }], ["cairn", 2]] });
    const cairn = b.uids[2]!;
    expect([b.events("rebuilt"), hand(b.next).includes(cairn as number)]).toEqual([[2], true]);
    // A lake-iron Cairn gives the next card a tier for the Cairn and two for its metal.
    const brace = hand(b.next).find((u) => b.next.run.deck[u as CardUid]!.card === kindId("brace"))! as CardUid;
    expect(end(b.next, `${cairn}@2,${brace}@3`, [cairn, brace]).tiers[1]).toEqual([1 + 1 + L(3)]);
  });
  it("each fall adds to the last, two Rebuilds add up, and the card is in one pile", () => {
    const b = press([["topple", 5]], { standing: [["rebuild", 0], ["rebuild", 1], wall(3)] });
    const w = b.uids[3]!;
    const topple = b.uids[0]!;
    expect(b.events("rebuilt")).toEqual([2]);
    const s = edit(b.next, (es) => {
      es.enc.piles.hand = [...es.enc.piles.hand.filter((h) => h.uid !== topple), { uid: topple, paired: false }];
      for (const p of ["unseen", "discard", "window"] as const) es.enc.piles[p] = (es.enc.piles[p] as unknown as { uid?: number }[]).filter((x) => (typeof x === "number" ? x : x.uid) !== topple) as never;
    });
    const c = end(s, `${w}@3,${topple}@5`, [w, topple]);
    expect([courseIn(c.next).raised, hand(c.next).filter((u) => u === w).length]).toEqual([{ [String(w)]: 4 }, 1]);
    const p = read(c.next).enc.piles;
    expect([...p.unseen, ...p.discard, ...p.exhausted].filter((u) => u === w)).toEqual([]);
  });
  it("a thing laid over, or one that is no wall and no Cairn, does not come back; and with no Rebuild nothing does", () => {
    expect(press([["topple", 5]], { standing: [wall(3)] }).events("rebuilt")).toEqual([]);
    const full: readonly Put[] = [["rebuild", 0], ...[1, 2, 3, 4, 5, 6, 7].map((at) => wall(at))];
    const b = press([["brace", 7]], { standing: full });
    expect([b.events("cleared").length, b.events("rebuilt")]).toEqual([1, []]);
  });
  it("a Dirt Heap that stands with nothing dug breaks after the Work, and comes back as any wall that breaks", () => {
    const b = press([["tailings", 3]], { on: "fx_wolf", standing: [["rebuild", 0]] });
    expect([b.then(3), b.events("rebuilt"), hand(b.next).filter((u) => u === b.uids[0])]).toEqual([null, [1], [b.uids[0]]]);
  });
  it("Turf Wall lies flat and has not fallen off the course: it stays", () => {
    const b = press([], { on: "fx_wolf", standing: [["rebuild", 0], ["turf", 3, { health: 1, tier: 0 }]] });
    expect([b.events("flat"), b.events("rebuilt"), b.then(3)]).toEqual([[1], [], 0]);
  });
});

describe("Lamp Niche", () => {
  it("lights the walls beside it, and each gains M for each light lit, those two among them", () => {
    const row = (t: number, more: readonly Put[] = []): Board => press([["niche", 1, { tier: t }]], { standing: [wall(0, 10), wall(2, 10), ...more] });
    expect(by((t) => row(t), (b) => [b.health(0), b.health(2)])).toEqual(TIERS.map((t) => [10 + M(1) + 2 * M(t), 10 + 2 * M(t) + M(1)]));
    expect(row(1, [["waymark", 5]]).health(0)).toBe(10 + M(1) + 3 * M(1));
  });
  it("a wall laid to its right this Work is built with the light, and gains by it", () => {
    expect(press([["niche", 0], ["wall", 1]]).health(1)).toBe(2 * M(1) + M(1));
  });
});

describe("Guard: Hunker Down and Drop Your Guard", () => {
  it("Hunker Down gives D and doubles what Wren holds", () => {
    expect(by((t) => press([["brace", 0], ["digin", 1, { tier: t }]]), (b) => b.guard)).toEqual(each((t) => 2 * (BRACE + D(t))));
    expect(press([["digin", 0], ["brace", 1]]).guard).toBe(2 * D(1) + BRACE);
  });
  it("Drop Your Guard gives M and spends it all on one hit", () => {
    expect(by((t) => press([["brace", 0], ["counterweight", 1, { tier: t }]]), (b) => [b.hurt[0], b.guard])).toEqual(TIERS.map((t) => [BRACE + M(t), 0]));
  });
  it("a Standing Stone's half, a Brace, Hunker Down and Drop Your Guard are one sum", () => {
    const b = press([["brace", 1], ["digin", 2], ["counterweight", 3]], { standing: [["standing", 0]], before: (es) => void (es.enc.player.block = 6) });
    expect(b.hurt[0]).toBe(2 * (6 + M(1) + BRACE + D(1)) + M(1));
  });
});

describe("Brace the Door", () => {
  const noiseOf = (s: GameState): NoiseState => read(s, pack).enc.mech![NOISE] as unknown as NoiseState;
  /** A fight of the pack with this many the noise woke before, each due next turn. */
  const told = (n: number, extra: Partial<Told> = {}): Fight => ({
    game: pack,
    before: (es) => {
      const ns = es.enc.mech![NOISE] as unknown as { told: Told[] };
      const kind = Object.keys(es.game.content.enemies)[0]!;
      ns.told = Array.from({ length: n }, () => ({ kind, level: 1, due: es.enc.turn + 1, ...extra }));
    },
  });
  it("Guard M for each foe standing", () => {
    const foes = press([], { game: pack }).hurt.length;
    expect(by((t) => press([["door", 0, { tier: t }]], told(1)), (b) => b.guard)).toEqual(each((t) => M(t) * foes));
  });
  it("one on his way comes a turn later, and a second one changes nothing", () => {
    /** Turns until he is in, a Door laid as `lay` says on each. */
    const turns = (doors: number): number => {
      const { s, uids } = set(Array.from({ length: doors }, (_, i): Put => ["door", i]), { ...told(1) });
      let at = s;
      const before = noiseOf(s).arrived;
      for (let i = 0; i < 6; i++) {
        const lay = i < doors && read(at, pack).enc.piles.hand.some((h) => h.uid === uids[i]) ? `${uids[i]!}@0` : "";
        // Keep the next Door in the hand for the next turn.
        at = work(at, lay, pack).state;
        const nextDoor = uids[i + 1];
        if (nextDoor !== undefined) at = holding(at, nextDoor);
        if (noiseOf(at).arrived > before) return i + 1;
      }
      throw new Error("nothing came");
    };
    const holding = (s: GameState, uid: CardUid): GameState => {
      const x = cloneState(s);
      const p = read(x, pack).enc.piles;
      p.unseen = p.unseen.filter((u) => u !== uid);
      p.discard = p.discard.filter((u) => u !== uid);
      p.hand = [...p.hand.filter((h) => h.uid !== uid), { uid, paired: false }];
      return x;
    };
    expect([turns(1) - turns(0), turns(2) - turns(0)]).toEqual([1, 1]);
  });
  it("the turn the page gives moves with it", () => {
    const turns = (s: GameState): number => (pack.rules.mechanics!.risk!.observe!(read(s, pack), read(s, pack).enc.mech![NOISE] as never) as unknown as NoiseView).told[0]!.turns;
    expect(turns(press([["door", 0]], told(1)).worked) - turns(press([], told(1)).worked)).toBe(1);
  });
});

describe("Cairn Mortar", () => {
  const held: Fight = { game: pack, held: ["dovetail"] };
  const standing: readonly Put[] = [wall(4), wall(5), ["fold", 6, { health: 10 }]];
  it("Drive Home, Behind the Cairns, the course's count and the Gloves read every wall as a Cairn", () => {
    const walls = [wall(4), wall(5)];
    expect(press([["drive", 0]], { ...held, standing: walls }).hurt[0]).toBe((1 + rise(2)) * M(1));
    expect(press([["drive", 0]], { game: pack, standing: walls }).hurt[0]).toBe(M(1));
    expect(press([["behindstones", 0]], { ...held, standing }).guard).toBe((1 + rise(3)) * M(1));
    const b = press([], { ...held, standing });
    expect(courseCounts().find((c) => c.id === "cairns")!.read(read(b.worked, pack), courseIn(b.worked, pack) as never)).toBe(3);
    const gloved = press([["pick", 0]], { game: pack, held: ["dovetail", "masongloves"], standing: walls });
    expect(gloved.hurt[0]).toBe(M(1) + 1 + 2);
  });
  it("a wall is built with half again its health, and one its card's fire mends gains as much as before", () => {
    const b = press([["wall", 0]], held), bare = press([["wall", 0]], { game: pack });
    expect([bare.health(0), b.health(0)]).toEqual([2 * M(1), 3 * M(1)]);
  });
  it("Landslide throws the walls down with the Cairns (2026-12-24), and a Rocking Stone hits for the walls too", () => {
    const b = press([["landslide", 0]], { ...held, standing: [wall(4), ["throughstone", 5, { health: 10 }]] });
    expect([b.health(4), b.health(5)]).toEqual([null, null]);
    expect(press([["foot", 0]], { ...held, standing: [wall(4), wall(5)] }).hurt[0]).toBe(3 * M(1));
  });
});

it("every card of this part is in the pack", () => {
  for (const k of ["foot", "standing", "counting", "throughstone", "claimcairn", "staggered", "buttress", "gatepost", "getbehind", "rebuild", "niche", "digin", "counterweight", "door"] as const) expect(KINDS[k], k).toBeDefined();
});
