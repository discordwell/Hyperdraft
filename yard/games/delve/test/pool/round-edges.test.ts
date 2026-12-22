// The cards round, the smith's and the quarry's cards (2026-12-22): each card laid in the pack's own fight at every tier,
// wood to roots-metal, Work pressed, and the board read. The forecast shown before the press is held to say every event the
// Work then says, and to leave every foe as the Work leaves it.

import { describe, expect, it } from "vitest";
import type { GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { forecastWork } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { LIFT, sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { courseText } from "../../mechanics/course/words.ts";
import type { StatusWord } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import type { Entry } from "../helpers/course-fixture.ts";
import { courseIn, deckOf, edit, flat, raise, read, work } from "../helpers/course-fixture.ts";

const TIERS = [0, 1, 2, 3, 4] as const;
const M = (tier: number): number => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, tier);
const D = (tier: number): number => sizeAt(COURSE_TUNING, { m: 0, plus: 0, d: 1 }, tier);
const L = (tier: number): number => stepsAt(LIFT, tier);

/** A foe of the board: its health (9999 stands through anything), its Guard and its stacks. */
type Foe = { readonly hp?: number; readonly block?: number } & Partial<Record<StatusWord, number>>;
type Setup = { readonly foes?: readonly Foe[]; readonly standing?: readonly KindKey[]; readonly seam?: number };
type Seen = { readonly key: string; readonly hits: readonly number[]; readonly tiers: readonly number[] };
type Board = { readonly rows: readonly Seen[]; readonly foes: readonly { readonly hp: number; readonly of: (s: StatusWord) => number }[]; readonly rise: number; readonly s: GameState; readonly uids: readonly number[]; readonly events: readonly GameEvent[] };

/** The foes standing after a Work, front to back, and Wren's Rise. */
function boardOf(s: GameState): Pick<Board, "foes" | "rise"> {
  const { enc } = read(s, game);
  const held = (statuses: unknown) => (w: StatusWord): number => (statuses as Readonly<Record<string, number>>)[STATUS_ID[w]] ?? 0;
  return { foes: enc.enemies.map((e) => ({ hp: e.hp, of: held(e.statuses) })), rise: held(enc.player.statuses)("rise") };
}

/** A fight against `foes` on three of the pack's own, the deck `row` and what stands from the course's first block, the row laid after that. */
function open(row: readonly Entry[], { foes = [{}, {}], standing = [] }: Setup = {}): { readonly s: GameState; readonly payload: string; readonly uids: readonly number[] } {
  const entries = [...row, ...standing].map((e) => (typeof e === "string" ? ([e, 1] as const) : e));
  const s0 = encounterState(game, { caseId: fightId(3), difficulty: "regular", soured: false, deck: entries.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier })), relics: [], flags: [], hp: 70 }, 1);
  const uids = (Object.keys(s0.run.deck).map(Number) as ReturnType<typeof deckOf>).sort((a, b) => a - b);
  const s = edit(s0, (es, c) => {
    const e0 = es.enc.enemies[0]!;
    // As many foes as asked, each its own copy of the fight's first.
    es.enc.enemies.splice(0, es.enc.enemies.length, ...foes.map((f, i) => ({ ...structuredClone(e0), uid: ((e0.uid as unknown as number) + i) as never, hp: f.hp ?? 9999, maxHp: 9999, block: f.block ?? 0, statuses: Object.fromEntries((["rise", "cracks", "undermined", "blinded"] as const).flatMap((w) => (f[w] === undefined ? [] : [[STATUS_ID[w], f[w]]]))) as never })));
    es.enc.player.block = 0;
    c.len = 6;
    c.seam.ore = 0;
    standing.forEach((_, i) => raise(es, c, uids[row.length + i]!, i));
  }, game);
  let at = standing.length;
  const payload = row.map((e, i) => {
    const here = at;
    at += KINDS[typeof e === "string" ? e : e[0]].width;
    return `${uids[i]!}@${here}`;
  }).join(",");
  return { s, payload, uids };
}

/** Lays the row, reads the forecast, presses Work, and holds one to the other; the board is the Work's, before the foes move. */
function press(row: readonly Entry[], setup: Setup = {}): Board {
  const { s, payload, uids } = open(row, setup);
  const said = forecastWork(game, s, payload)!;
  const events = flat(work(s, payload, game).events);
  const shown = flat(said.events);
  expect(events.slice(0, shown.length), "the forecast says what the Work does").toEqual(shown);
  // Each fire's hits, as core dealt them.
  const seen = new Map<number, { hits: number[]; tiers: number[] }>();
  let now: { hits: number[]; tiers: number[] } | undefined;
  for (const e of shown) {
    if (e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card !== undefined) {
      now = seen.get(e.about.card) ?? { hits: [], tiers: [] };
      now.tiers.push(e.n);
      seen.set(e.about.card, now);
    } else if (e.e === "hit" && e.target.unit === "enemy") now?.hits.push(e.amount);
  }
  return { rows: row.map((e, i) => ({ key: typeof e === "string" ? e : e[0], hits: seen.get(uids[i]!)?.hits ?? [], tiers: seen.get(uids[i]!)?.tiers ?? [] })), ...boardOf(said.after), s: said.after, uids, events: shown };
}

const at = <T>(f: (t: number) => T): T[] => TIERS.map(f);
/** The course after a Work, by the forecast's state. */
const course = (b: Board) => courseIn(b.s, game);

describe("the smith's cards, at every tier", () => {
  it("Draw the Edge: the next card, a Drive Home, is an edge that counts as 1/1/2/3/4 more and gains as many tiers", () => {
    const steps = [1, 1, 2, 3, 4];
    expect(at((t) => press([["drawedge", t], "drive"]).rows[1]!.tiers)).toEqual(at((t) => [1 + steps[t]!]));
    // Temper, two tiers an edge, lifts it by itself and what it counts as more.
    expect(at((t) => press(["temper", ["drawedge", t], "drive"]).rows[2]!.tiers)).toEqual(at((t) => [1 + steps[t]! + 2 * (1 + steps[t]!)]));
  });

  it("every reader of edges reads the drawn one: Temper, Anvil, Edge on Edge, Drill the Line, Quarryman's Bar and Keld's Mark", () => {
    const drawn = (before: KindKey, foes?: readonly Foe[]) => press([before, "drawedge", "drive"], foes === undefined ? {} : { foes });
    const plain = (before: KindKey, foes?: readonly Foe[]) => press([before, "drive"], foes === undefined ? {} : { foes });
    expect([drawn("temper").rows[2]!.tiers, plain("temper").rows[1]!.tiers]).toEqual([[2 + 4], [1]]);
    expect([drawn("anvil").rows[2]!.tiers, plain("anvil").rows[1]!.tiers]).toEqual([[2 + 2], [1]]);
    expect([press(["drawedge", "edgeonedge", "drive"]).rows[1]!.tiers, press(["edgeonedge", "drawedge", "drive"]).rows[1]!.tiers.length]).toEqual([[2], 1]);
    expect([drawn("drillline").foes[1]!.of("cracks"), plain("drillline").foes[1]!.of("cracks")]).toEqual([2 * D(1), 0]);
    expect([drawn("bar", [{ cracks: 7 }]).rows[2]!.hits, plain("bar", [{ cracks: 7 }]).rows[1]!.hits]).toEqual([[M(2) + 7 + D(1)], [M(1)]]);
    expect([course(drawn("mark")).edgeUp, course(plain("mark")).edgeUp]).toEqual([1, undefined]);
  });

  it("Hatchet hits the farthest foe for 2M, and fires again for each foe it fells, once a foe", () => {
    expect(at((t) => press([["hatchet", t]]).rows[0]!.hits)).toEqual(at((t) => [2 * M(t)]));
    const chain = press(["hatchet"], { foes: [{}, { hp: 1 }, { hp: 1 }] });
    expect([chain.rows[0]!.hits.length, chain.foes.length, 9999 - chain.foes[0]!.hp]).toEqual([3, 1, 2 * M(1)]);
    // The last foe down ends it: no fire is left over.
    expect(press(["hatchet"], { foes: [{ hp: 1 }, { hp: 1 }] }).rows[0]!.tiers.length).toBe(2);
    // Guard counts: a foe that keeps its health stops the chain.
    expect(press(["hatchet"], { foes: [{ hp: 1 }, { hp: 1, block: 10 }] }).rows[0]!.tiers.length).toBe(1);
  });

  it("Sledge hits every foe for 3M and counts as two edges", () => {
    expect(at((t) => press([["sledge", t]]).foes.map((f) => 9999 - f.hp))).toEqual(at((t) => [3 * M(t), 3 * M(t)]));
    expect(press(["temper", "sledge"]).rows[1]!.tiers).toEqual([1 + 2 * 2]);
  });

  it("Crowbar: what it deals past a foe's health and Guard hits the next foe twice as hard, and so on", () => {
    expect(at((t) => press([["crowbar", t]]).rows[0]!.hits)).toEqual(at((t) => [3 * M(t)]));
    expect(at((t) => 9999 - press([["crowbar", t]], { foes: [{ hp: 2, block: 3 }, {}] }).foes[0]!.hp)).toEqual(at((t) => 2 * (3 * M(t) - 5)));
    // On through a second: 15, then 2 x 10, then 2 x 16.
    expect(press(["crowbar"], { foes: [{ hp: 5 }, { hp: 4 }, {}] }).rows[0]!.hits).toEqual([15, 20, 32]);
    // The last foe has nobody behind it.
    expect(press(["crowbar"], { foes: [{ hp: 5 }] }).rows[0]!.hits).toEqual([15]);
  });

  it("Crowbar's spill is what core dealt: Undermined is in it, and Rise adds to each hit", () => {
    // Half again on the first: 22 on 5 health, and the 17 past it twice as hard.
    expect(press(["crowbar"], { foes: [{ hp: 5, undermined: 2 }, {}] }).rows[0]!.hits).toEqual([22, 34]);
    // Spit on Your Hands gives Rise 2: 17, then 2 x 12 and the 2 again.
    const rise = press(["spit", "crowbar"], { foes: [{ hp: 5 }, {}] });
    expect(rise.rows[1]!.hits).toEqual([15 + rise.rise, 2 * (15 + rise.rise - 5) + rise.rise]);
  });

  it("Hone: the next card gains a tier after each fire, and L now; laid again it is as high as it climbed", () => {
    expect(at((t) => press([["hone", t], "pick"]).rows[1]!.tiers)).toEqual(at((t) => [1 + L(t)]));
    const b = press(["hone", "pick"]);
    expect(course(b).kept).toEqual({ [b.uids[1]!]: 1 });
    // Double Shift fires the Hone and the Pick twice: honed twice, the Pick's second fire is already two tiers higher.
    const twice = press(["doubleshift", "hone", "pick"]);
    expect([twice.rows[2]!.tiers, course(twice).kept]).toEqual([[1, 3], { [twice.uids[2]!]: 4 }]);
  });

  it("Keld's Mark stands, and after a Work in which an edge to its right fired every edge fires 1/1/2/2/3 higher; the stone says how many", () => {
    const steps = [1, 1, 2, 2, 3];
    const marks = at((t) => press([["mark", t], "pick"]));
    expect(marks.map((b) => [course(b).edgeUp, course(b).built.find((x) => x.uid === b.uids[0])?.n, b.rows[1]!.tiers])).toEqual(at((t) => [steps[t], steps[t], [1]]));
    // An edge to its left alone, or a move to its right, earns nothing.
    expect(course(press(["pick", "mark", "brace"])).edgeUp).toBeUndefined();
  });

  it("Keld's Heirloom fires a tier higher after each fire, and comes back to the hand next turn", () => {
    expect(at((t) => press([["heirloom", t]]).rows[0]!.hits)).toEqual(at((t) => [M(t)]));
    const { s, payload, uids } = open(["heirloom", "pick", "brace", "brace"]);
    const next = work(s, payload.split(",")[0]!, game).state;
    expect(read(next, game).enc.piles.hand.map((h) => h.uid as unknown as number)).toContain(uids[0]);
    expect(courseIn(next, game).kept).toEqual({ [uids[0]!]: 1 });
  });
});

describe("the quarry's cards, at every tier", () => {
  it("Wedge: the front foe gains M Cracks, and each hit of the next card gives its foe M more", () => {
    expect(at((t) => press([["wedge", t], "brace"]).foes.map((f) => f.of("cracks")))).toEqual(at((t) => [M(t), 0]));
    expect(at((t) => press([["wedge", t], "hammer"]).foes[0]!.of("cracks"))).toEqual(at((t) => 3 * M(t)));
    // Drive Home's four hits with two Cairns: a bridge to the cairn road.
    expect(press(["wedge", "drive"], { standing: ["cairn", "cairn"] }).foes[0]!.of("cracks")).toBe(M(3) + 4 * M(3));
  });

  it("Scoring Iron: the next card's first hit gives the foe what it deals past Guard, once", () => {
    expect(at((t) => press([["scoring", t], "hammer"]).rows[0]!.hits)).toEqual(at((t) => [M(t)]));
    expect(press(["scoring", ["sledge", 3]]).foes.map((f) => f.of("cracks"))).toEqual([3 * M(3), 0]);
    // The iron takes 5 of the 12 Guard, so the Hammer's first hit takes 5 more and its second is no first hit.
    expect(press(["scoring", "hammer"], { foes: [{ block: 12 }] }).foes[0]!.of("cracks")).toBe(0);
    expect(press(["scoring", "hammer"], { foes: [{ block: 7 }] }).foes[0]!.of("cracks")).toBe(3);
  });

  it("Quarryman's Bar: the front foe gains D Cracks at each Work, an edge to its right hits for 1/1/2/3/4 more a Cracks, and the next card gains L", () => {
    const per = [1, 1, 2, 3, 4];
    expect(at((t) => press([["bar", t], "pick"], { foes: [{ cracks: 9 }] }).rows[1]!.hits)).toEqual(at((t) => [M(1 + L(t)) + per[t]! * (9 + D(t))]));
    expect(press(["bar", "breakguard"], { foes: [{ cracks: 9 }] }).rows[1]!.hits).toEqual([M(1)]);
  });

  // LN733: the road beside Temper's. The edges give the Cracks and each of their hits takes them all, so two Hammers'
  // four hits at roots-metal are far past what they deal alone, from the first Work.
  it("Quarryman's Bar and Drill the Line: the edges crack every foe, and each of their hits is 1/1/2/3/4 more for every Cracks", () => {
    const per = [1, 1, 2, 3, 4];
    const cracks = (t: number) => D(t) + 2 * D(t + L(t));
    const row = (t: number) => press([["bar", t], ["drillline", t], "hammer", "hammer"], { foes: [{}, {}] });
    expect(at((t) => row(t).rows.flatMap((r) => r.hits))).toEqual(at((t) => [0, 1, 2, 3].map(() => M(1) + per[t]! * cracks(t))));
    expect(at((t) => row(t).foes.map((f) => f.of("cracks")))).toEqual(at((t) => [cracks(t), cracks(t) - D(t)]));
  });

  it("Drill the Line: every foe gains D Cracks for each edge laid, the ones to its left too", () => {
    expect(at((t) => press(["pick", ["drillline", t], "pick"]).foes.map((f) => f.of("cracks")))).toEqual(at((t) => [2 * D(t), 2 * D(t)]));
    expect(press(["drillline", "sledge"]).foes[1]!.of("cracks")).toBe(2 * D(1));
  });

  it("Feather and Plug: every foe gains M Cracks, then the Cracks on every foe double", () => {
    expect(at((t) => press([["featherplug", t]], { foes: [{ cracks: 10 }, {}] }).foes.map((f) => f.of("cracks")))).toEqual(at((t) => [2 * (10 + M(t)), 2 * M(t)]));
  });

  it("Shatter: one hit for 3/3/4/5/6 times the front foe's Cracks, which it loses", () => {
    const steps = [3, 3, 4, 5, 6];
    const bs = at((t) => press([["shatter", t]], { foes: [{ cracks: 10 }, { cracks: 4 }] }));
    expect(bs.map((b) => [b.rows[0]!.hits, b.foes.map((f) => f.of("cracks"))])).toEqual(at((t) => [[10 * steps[t]!], [0, 4]]));
  });

  it("Run the Crack: the front foe gains D Cracks, then every other foe as many as it holds", () => {
    expect(at((t) => press([["runcrack", t]], { foes: [{ cracks: 10 }, { cracks: 1 }, {}] }).foes.map((f) => f.of("cracks")))).toEqual(at((t) => [10 + D(t), 11 + D(t), 10 + D(t)]));
  });

  it("Sap: the front foe gains 2 Undermined, and is hit once for M for each it holds", () => {
    // Half again, since it is Undermined as the hit lands.
    const half = (n: number): number => Math.floor((n * 3) / 2);
    expect(at((t) => press([["sap", t]]).rows[0]!.hits)).toEqual(at((t) => [half(2 * M(t))]));
    expect(press(["sap"], { foes: [{ undermined: 3 }] }).rows[0]!.hits).toEqual([half(5 * M(1))]);
  });

  it("Take Down a Peg: the front foe's Rise is Wren's, and then the hit, which has it", () => {
    const bs = at((t) => press([["peg", t]], { foes: [{ rise: 4 }, { rise: 2 }] }));
    expect(bs.map((b) => [b.rows[0]!.hits, b.foes.map((f) => f.of("rise")), b.rise])).toEqual(at((t) => [[M(t) + 4], [0, 2], 4]));
  });
});

describe("the faces, at stone, as the game says them", () => {
  const FACES: Partial<Record<KindKey, string>> = {
    drawedge: "The next card is an edge this Work. It counts as one edge more, and gains a tier.",
    hatchet: "Edge. Hit the farthest foe for 10. If that fells it, the Hatchet fires again.",
    sledge: "Edge. Hit every foe for 15. It counts as two edges.",
    crowbar: "Edge. Hit the front foe for 15. What it deals past that foe's health and Guard hits the next foe twice as hard, and so on.",
    hone: "The next card gains a tier each time it fires, for the rest of the fight.",
    mark: "Stays on its block. After each Work in which an edge to its right fires, your edges fire a tier higher for the rest of the fight. It makes 2 noise as it fires.",
    wedge: "The front foe gains 5 Cracks. Each hit of the next card gives the foe it lands on 5 more.",
    scoring: "Edge. Hit the front foe for 5. The next card's first hit gives the foe as many Cracks as it deals.",
    bar: "Stays on its block. The front foe gains 2 Cracks. Edges to its right hit for 1 more for each Cracks on the foe.",
    drillline: "Every foe gains 2 Cracks for each edge you lay this Work.",
    featherplug: "Every foe gains 5 Cracks, then the Cracks on every foe double. It makes 3 noise as it fires.",
    shatter: "Hit the front foe once for 3 times its Cracks. It loses them all.",
    runcrack: "The front foe gains 2 Cracks, then every other foe gains as many as it holds.",
    sap: "The front foe gains 2 Undermined. Hit it once for 5 for each Undermined it holds.",
    peg: "The front foe loses all its Rise, and you gain it. Then hit it for 5.",
  };
  it.each(Object.entries(FACES))("%s", (key, face) => {
    const say = (t: number): string => courseText(KINDS[key as KindKey].course, t, COURSE_TUNING, undefined, undefined, undefined, KINDS[key as KindKey].name);
    expect(say(1)).toBe(face);
    for (const t of TIERS) expect([t, say(t).split(/\s+/).length <= 40]).toEqual([t, true]);
  });
});
