// What stands works at the tier it last fired at. Regression (2026-12-22, a player's Hard run, twice): Raise the Fold
// lifted a tier by a Cairn or by Night's Bargain said 24, 72 and 144 on its face, and the walls gained the 12 and 36 of its
// own metal; Prospector's Lamp's dig and Shale Wall's Cracks were read the same way. Here every card that stands is lifted,
// and does what the same card forged that high does, its counts by its own metal kept, which is what its face says.

import { describe, expect, it } from "vitest";
import type { Game } from "../../../../packages/core/src/index.ts";
import { game as PACK } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { cardDefOf, KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { idleAt, isTable, sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { NEVER_RAISED, cardText } from "../../mechanics/course/words.ts";
import type { CourseCardData, CourseOp } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { fight } from "../helpers/pack-fight.ts";
import type { Card, Fight, Setup } from "../helpers/pack-fight.ts";

/** The metals a card is lifted from: a table of counts climbs past its last, so none from the last. */
const OWN = [0, 1, 2, 3] as const;
const M = (tier: number): number => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, tier);
const STANDS = (Object.keys(KINDS) as KindKey[]).filter((k) => ["stands", "spike"].includes(KINDS[k].course.kind));

/** The pack with each of the kind's counts by metal (`Steps`) the same at every metal, as it is at `own`; an op whose count is 0 there is left out. */
function countsOf(key: KindKey, own: number): Game {
  const def = cardDefOf(key);
  const d: CourseCardData = KINDS[key].course;
  const level = <T extends object>(x: T): T => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, isTable(v) ? v.map(() => stepsAt(v, own)) : v])) as T;
  const of = (ops: readonly CourseOp[]): CourseOp[] => ops.filter((op) => !idleAt(op, own)).map(level);
  const { onBuild, ...rest } = level(d);
  const built = of(onBuild ?? []);
  const data: CourseCardData = { ...rest, ops: of(d.ops), ...(built.length === 0 ? {} : { onBuild: built }) };
  return { ...PACK, content: { ...PACK.content, cards: { ...PACK.content.cards, [def.id]: { ...PACK.content.cards[def.id]!, mech: { ...def.mech, [COURSE]: data as never } } as typeof def } } };
}

/** The numbers Raise the Fold's walls gained, block by block, in the last Work. */
const mends = (f: Fight): number[] => f.told.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "mended" ? [e.n] : []));

describe("a card that stands, lifted a tier: its face says what it does", () => {
  // Two walls to its left and, from the third Work, one to its right, so a wall is the first the foes strike till then; a
  // footing, a hit, a digger on the face, and Cracks to add to.
  const setup: Setup = { place: "hall", foes: [{ hit: 3, holds: { cracks: 1 } }, { night: true, hit: 2 }, {}], seam: { metal: 0, ore: 5000 } };
  const play = (card: Card, game: Game, lift: number): { readonly told: Fight["told"][]; readonly at: number[] } => {
    const f = fight(["shalewall", card, "turf", "wedgecairn", "pick", "sledge", "wall"], { ...setup, game });
    f.change((c) => {
      c.len = 8;
      if (lift > 0) c.kept = { [String(f.uid(1))]: lift };
    });
    const told: Fight["told"][] = [];
    for (const row of ["0@0 2@1 1@2 3@3 5@4 4@7", "5@4 4@7", "6@5 4@7", "4@7"]) {
      f.work(row);
      // Less the narration of each fire, which says that the row lifted it.
      told.push(f.told.map((e) => (e.e === "mech" && e.ev === "fired" ? { ...e, told: "" } : e)));
    }
    return { told, at: f.fired(1) };
  };

  it.each(STANDS.map((k) => [KINDS[k].name, k] as const))("%s", (_name, key) => {
    for (const own of OWN) {
      const plain = countsOf(key, own);
      const def = PACK.content.cards[kindId(key)]!;
      // The plain pack's counts are one at every metal, so more of its cards say that no forge raises them.
      const said = (text: string | null) => text?.replace(` ${NEVER_RAISED}`, "");
      expect(said(cardText(PACK, def, own + 1, [], own))).toBe(said(cardText(plain, plain.content.cards[def.id]!, own + 1)));
      const lifted = play([key, own], PACK, 1);
      const forged = play([key, own + 1], plain, 0);
      expect(lifted.at.every((t) => t === own + 1), "it fires a tier higher").toBe(true);
      expect(lifted.told).toEqual(forged.told);
    }
  });
});

describe("Raise the Fold, lifted", () => {
  const gives = (walls: number): number => [1, 1, 3, 6][walls]!;
  // The Cairn on block 1, the Fold on block 2, the walls past it, and at the second Work a Brace beside the last of them.
  const course = (relics: readonly string[], lift: Card): Fight =>
    fight([lift, "fold", "wall", "wall", "wall", "brace"], { place: "hall", relics });
  it.each([2, 3])("by a Cairn to its left, with %i other walls: a tier up, as its face says", (walls) => {
    const f = course([], "cairn").work(["0@0", "1@1", "2@2", "3@3", "4@4"].slice(0, 2 + walls).join(" ")).work(`5@${2 + walls}`);
    // Every wall is to the Cairn's right too, so its own mend is a tier up.
    expect(mends(f)).toEqual([...Array.from({ length: walls + 1 }, () => M(2)), gives(walls) * M(2)]);
  });
  it("by Night's Bargain, and at its own metal without it", () => {
    for (const [relics, tier] of [[["delve_bargain"], 2], [[], 1]] as const) {
      const f = course(relics, "brace").work("1@0 2@1 3@2").work("0@3");
      expect(mends(f)).toEqual([M(tier), M(tier), M(tier), gives(2) * M(tier)]);
    }
  });
  it("for one Work: a card laid to its left gives by the tier the Fold last fired at", () => {
    const f = fight(["wall", "chisel", "fold", "wall", "brace", "brace"], { place: "hall" }).work("0@0 2@2 3@3");
    const [plain, up] = [M(1), M(2)];
    // The first wall gains its own; the card on block 2 gives it and the Fold beside it 3 times the Fold's size; then the
    // Fold, a tier up from the Chisel, and the wall past it gain their own.
    expect(mends(f.work("1@1"))).toEqual([plain, 3 * plain, 3 * plain, up, plain]);
    expect(mends(f.work("4@1"))).toEqual([plain, 3 * up, 3 * up, plain, plain]);
    expect(mends(f.work("5@1"))).toEqual([plain, 3 * plain, 3 * plain, plain, plain]);
  });
});
