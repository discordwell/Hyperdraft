// What stands works at the tier it last fired at. Regression (2026-12-22, a player's Hard run, twice): Ring Wall
// lifted a tier by a Cairn or by Night's Bargain said 24, 72 and 144 on its face, and the walls gained the 12 and 36 of its
// own metal; Prospector's Lamp's dig and Shale Wall's Cracks were read the same way. Here every card that stands is lifted,
// and does what the same card forged that high does, its counts by its own metal kept, which is what its face says. What
// adds to every dig counts by the tier it stands at, and keeps the highest: regression (2026-12-22, a fresh player), a Step Up
// before Mother Lode was thrown away.

import { describe, expect, it } from "vitest";
import type { Game } from "../../../../packages/core/src/index.ts";
import { game as PACK } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { cardDefOf, KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { rollOf } from "../../mechanics/course/ops/roll.ts";
import { idleAt, isTable, ridesDigs, sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import type { CourseView } from "../../mechanics/course/words.ts";
import { cardText, growsTo } from "../../mechanics/course/words.ts";
import type { CourseCardData, CourseOp, DelveTuning } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { fight } from "../helpers/pack-fight.ts";
import type { Card, Fight, Setup } from "../helpers/pack-fight.ts";

/** The metals a card is lifted from: a table of counts climbs past its last, so none from the last. */
const OWN = [0, 1, 2, 3] as const;
const M = (tier: number): number => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, tier);
/** All but what rolls off the block this row leaves it (Runaway Cart: runaway.test.ts lifts it). */
const STANDS = (Object.keys(KINDS) as KindKey[]).filter((k) => ["stands", "spike"].includes(KINDS[k].course.kind) && rollOf(KINDS[k].course) === undefined);

/** The pack with each of the kind's counts by metal (`Steps`) the same at every metal, as it is at `own`, but those that add to every dig; an op whose count is 0 there is left out. */
function countsOf(key: KindKey, own: number): Game {
  const def = cardDefOf(key);
  const d: CourseCardData = KINDS[key].course;
  const level = <T extends object>(x: T): T => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, isTable(v) ? v.map(() => stepsAt(v, own)) : v])) as T;
  const of = (ops: readonly CourseOp[]): CourseOp[] => ops.filter((op) => !idleAt(op, own)).map((op) => (ridesDigs({ ops: [op] }) ? op : level(op)));
  const { onBuild, ...rest } = level(d);
  const built = of(onBuild ?? []);
  const data: CourseCardData = { ...rest, ops: of(d.ops), ...(built.length === 0 ? {} : { onBuild: built }) };
  // Temper's steps by metal are the tuning's (2026-12-23).
  const tuning = PACK.content.tuning as DelveTuning;
  const mech = { ...tuning.mech, course: { ...tuning.mech[COURSE], temperPer: stepsAt(COURSE_TUNING.temperPer, own), temperGrows: stepsAt(COURSE_TUNING.temperGrows, own) } };
  const levelled: DelveTuning = { ...tuning, mech };
  return { ...PACK, content: { ...PACK.content, tuning: levelled, cards: { ...PACK.content.cards, [def.id]: { ...PACK.content.cards[def.id]!, mech: { ...def.mech, [COURSE]: data as never } } as typeof def } } };
}

/** The numbers Ring Wall's walls gained, block by block, in the last Work. */
const told = (f: Fight, ev: "mended" | "wallHits"): number[] => f.told.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === ev ? [e.n] : []));
const mends = (f: Fight): number[] => told(f, "mended");

describe("a card that stands, lifted a tier: its face says what it does", () => {
  // Two walls to its left and, from the third Work, one to its right, so a wall is the first the foes strike till then; a
  // footing, a hit, a digger on the face, and Cracks to add to.
  const setup: Setup = { place: "hall", foes: [{ hit: 3, holds: { cracks: 1 } }, { night: true, hit: 2 }, {}], seam: { metal: 0, ore: 5000 } };
  const play = (card: Card, game: Game, lift: number, wide: number): { readonly told: Fight["told"][]; readonly at: number[] } => {
    const f = fight(["shalewall", card, "turf", "wedgecairn", "pick", "sledge", "wall"], { ...setup, game });
    f.change((c) => {
      c.len = 7 + wide;
      if (lift > 0) c.kept = { [String(f.uid(1))]: lift };
    });
    const told: Fight["told"][] = [];
    // A card of two blocks moves what lies to its right one along.
    for (const row of [`0@0 2@1 1@2 3@${2 + wide} 5@${3 + wide} 4@${6 + wide}`, `5@${3 + wide} 4@${6 + wide}`, `6@${4 + wide} 4@${6 + wide}`, `4@${6 + wide}`]) {
      f.work(row);
      // Less the narration of each fire, which says that the row lifted it, and less the + of a forged card's name: a lifted one keeps its own.
      told.push(f.told.map((e) => (e.e !== "mech" ? e : { ...e, told: e.ev === "fired" ? "" : (e.told ?? "").replace(/(?<=\w)\++/g, "") })));
    }
    return { told, at: f.fired(1) };
  };

  it.each(STANDS.map((k) => [KINDS[k].name, k] as const))("%s", (_name, key) => {
    for (const own of OWN) {
      const plain = countsOf(key, own);
      const def = PACK.content.cards[kindId(key)]!;
      // The plain pack's counts are one at every metal, so more of its cards say that no forge raises them.
      const said = (text: string | null) => text;
      expect(said(cardText(PACK, def, own + 1, [], own))).toBe(said(cardText(plain, plain.content.cards[def.id]!, own + 1)));
      const lifted = play([key, own], PACK, 1, KINDS[key].width);
      const forged = play([key, own + 1], plain, 0, KINDS[key].width);
      expect(lifted.at.every((t) => t === own + 1), "it gains a level").toBe(true);
      expect(lifted.told).toEqual(forged.told);
    }
  });
});

describe("what a tier the row gives changes of a card (words.ts `growsTo`)", () => {
  it("every number of Mother Lode and a wall, some of Topple (its throws go by its metal), none of a Cairn", () => {
    const grows = (key: KindKey) => growsTo(KINDS[key].course, 1, 4, COURSE_TUNING);
    expect((["motherlode", "cart", "wall", "topple", "cairn", "temper"] as const).map(grows)).toEqual(["all", "all", "all", "some", "none", "none"]);
  });
});

describe("Ring Wall, lifted", () => {
  const gives = (walls: number): number => [1, 1, 3, 6][walls]!;
  // The Cairn on block 1, the Fold on block 2, the walls past it, and at the second Work a Brace just right of the last of
  // them, which hits for what the Fold gives.
  const course = (relics: readonly string[], lift: Card): Fight =>
    fight([lift, "fold", "wall", "wall", "wall", "brace"], { place: "hall", relics });
  it.each([2, 3])("by a Cairn to its left, with %i other walls: a tier up, as its face says", (walls) => {
    const f = course([], "cairn").work(["0@0", "1@1", "2@2", "3@3", "4@4"].slice(0, 2 + walls).join(" ")).work(`5@${2 + walls}`);
    // Every wall is to the Cairn's right too, so its own mend is a tier up.
    expect([mends(f), told(f, "wallHits")]).toEqual([Array.from({ length: walls + 1 }, () => M(2)), [gives(walls) * M(2)]]);
  });
  it("by Night's Bargain, and at its own metal without it", () => {
    for (const [relics, tier] of [[["delve_bargain"], 2], [[], 1]] as const) {
      const f = course(relics, "brace").work("1@0 2@1 3@2").work("0@3");
      expect([mends(f), told(f, "wallHits")]).toEqual([[M(tier), M(tier), M(tier)], [gives(2) * M(tier)]]);
    }
  });
  it("for one Work: a card laid to its left gives by the tier the Fold last fired at", () => {
    const f = fight(["wall", "chisel", "fold", "wall", "brace", "brace"], { place: "hall" }).work("0@0 2@2 3@3");
    const [plain, up] = [M(1), M(2)];
    // The first wall gains its own; the card on block 2 has it hit for 3 times the Fold's size and mends the Fold by as
    // much; then the Fold, a tier up from the Chisel, and the wall past it gain their own.
    const both = (row: string) => (f.work(row), [mends(f), told(f, "wallHits")]);
    expect(both("1@1")).toEqual([[plain, 3 * plain, up, plain], [3 * plain]]);
    expect(both("4@1")).toEqual([[plain, 3 * up, plain, plain], [3 * up]]);
    expect(both("5@1")).toEqual([[plain, 3 * plain, plain, plain], [3 * plain]]);
  });
});

describe("a Step Up laid once before a card that stands", () => {
  // The same row with the Step Up in the hand, and the card forged as high as the Step Up would lift it, its other counts by its own metal.
  const SHIM = 2;
  const cards = (card: Card): readonly Card[] => ["shim", card, "sledge", "pick", "pick", "pick", "burst"];
  const setup: Setup = { place: "hall", foes: [{}], seam: { metal: 0, ore: 5000 } };
  const left = (f: Fight, key: KindKey) => {
    const c = f.course, thing = c.built.find((b) => b.card === kindId(key));
    return { dug: c.dug, beyond: c.beyond ?? 0, extra: c.extra ?? 0, health: thing?.health ?? null, hurt: f.hurt() };
  };
  const long = (f: Fight): Fight => f.change((c) => void (c.len = 6));
  const isWalled = (k: KindKey): boolean => (KINDS[k].course as CourseCardData).wall !== undefined;
  const KEPT = STANDS.filter((k) => ridesDigs(KINDS[k].course) || isWalled(k));

  it("is said of Mother Lode, Ore Cart, Prospector's Lamp and every wall", () => {
    expect(KEPT.filter((k) => !isWalled(k)).sort()).toEqual(["cart", "motherlode", "prospector"]);
    expect(KEPT.length).toBeGreaterThan(8);
  });

  it.each(KEPT.map((k) => [KINDS[k].name, k] as const))("%s keeps the Step Up in the Works after it", (_name, key) => {
    for (const own of OWN) {
      const lifted = long(fight(cards([key, own]), setup)), forged = long(fight(cards([key, own + SHIM]), { ...setup, game: countsOf(key, own) }));
      lifted.work("0@0 1@1 3@5");
      forged.work("1@1 3@5");
      expect(left(lifted, key)).toEqual(left(forged, key));
      if (!ridesDigs(KINDS[key].course)) continue;
      // It fires at its own metal again, and what it adds to a dig is still the Step Up's.
      for (const row of ["4@5", "5@5", "6@4"]) expect(left(lifted.work(row), key)).toEqual(left(forged.work(row), key));
    }
  });

  it("the course's view says the tier it stands at, and nothing of one that no longer stands lifted", () => {
    const f = long(fight(["shim", "motherlode", "shim", "wall", "cart", "shim"], setup)).work("0@0 1@1 2@2 3@3");
    const stands = () => (f.screen.mech![COURSE] as CourseView).blocks.flatMap((b) => (b.stands === null ? [] : [[b.stands.name, b.stands.lift]]));
    expect(stands()).toEqual([["Mother Lode", SHIM], [KINDS.wall.name, undefined]]);
    f.work("5@4 4@5");
    expect((f.screen.mech![COURSE] as CourseView).beside).toMatchObject([{ name: "Ore Cart", lift: SHIM }]);
  });
});
