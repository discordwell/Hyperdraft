// The pool's terms at the search's leaf (A3 r1, the integrator, 2026-12-12): each part found a card the searching player
// never laid because the leaf priced nothing it buys (LN90: a measure is untrusted while its player misses the play), and
// proved the term by a probe in its scratch. These are their regressions: each fails with its term taken out of
// mechanics/course/value.ts (`poolTerms`, and the lamplight road term).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { FOE_HP, LEAF, LODE_TERM, WIDER_TURNS, courseValue, orePrice } from "../../mechanics/course/value.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import type { CourseState } from "../../mechanics/types.ts";
import type { Entry } from "../helpers/course-fixture.ts";
import { courseIn, deckOf, edit, fightOf, fixture, raise, read } from "../helpers/course-fixture.ts";

const BRACES: readonly Entry[] = ["brace", "brace", "brace", "brace", "brace"];
const value = (s: GameState): number => courseValue(read(s), courseIn(s));
const t = courseTuning(fixture);
/** M on the meadow (stone), the leaf's price of a card's hit there. */
const m = magnitudeAt(t, 1);

describe("the pool's terms at the leaf (P-quarry, P-lode, P-lamplight, P-neutral)", () => {
  it("the foes' Cracks are worth the health they will take: a Wedge is not laid for nothing (P-quarry)", () => {
    const s = fightOf("tor", BRACES);
    const cracked = edit(s, (es) => void ((es.enc.enemies[0]!.statuses as Record<string, number>)[STATUS_ID.cracks] = 2));
    expect(value(cracked) - value(s)).toBeGreaterThan(0);
  });

  it("the pack's ore and a raise Keld owes are worth their ore: Pay Dirt is not spent for nothing, Keld's Commission is laid (P-neutral)", () => {
    const s = fightOf("tor", BRACES);
    const price = orePrice(fixture, s.run, "fell");
    const withOre = edit(s, (es) => void (es.run.mech = { ...(es.run.mech ?? {}), course: { ore: { "2": 3 } } }));
    expect(value(withOre) - value(s)).toBeCloseTo(3 * price, 6);
    const owed = edit(s, (es) => void (es.run.mech = { ...(es.run.mech ?? {}), course: { ore: {}, free: 1 } }));
    expect(value(owed) - value(s)).toBeCloseTo(t.forgeOre[0]! * price, 6);
  });

  it("the ore put in the pack beside what was dug is worth its price, as the close pays it (P-lode: Ore Cart, Lucky Find)", () => {
    const s = fightOf("tor", BRACES);
    const price = orePrice(fixture, s.run, "fell");
    expect(value(edit(s, (_es, c) => void (c.extra = 2))) - value(s)).toBeCloseTo(2 * price, 6);
  });

  it("a block the course gained is worth a card's hit for three turns, and a frozen block a card's hit lost (P-neutral: Set a Prop, Sand the Blocks)", () => {
    const s = fightOf("tor", BRACES);
    const wider = edit(s, (_es, c) => void (c.len += 1));
    expect(value(wider) - value(s)).toBeCloseTo(WIDER_TURNS * FOE_HP * m, 6);
    const frozen = edit(s, (_es, c) => void ((c.rime = { ...c.rime, n: 1 }) as CourseState["rime"]));
    expect(value(frozen) - value(s)).toBeCloseTo(-FOE_HP * m, 6);
  });

  it("a tier a card keeps for the fight is worth its step on the turns left: Hone is laid for what it keeps (P-edge, LN90)", () => {
    const s = fightOf("tor", ["pick", ...BRACES]);
    const pick = deckOf(s, "pick")[0]!;
    expect(value(edit(s, (_es, c) => void (c.kept = { [pick]: 1 })))).toBeGreaterThan(value(s));
  });

  // Regression (the A3 r1 fixer, 2026-12-12; fights.every-fight-ends): Wren's Rise was worth its hits however many, so
  // with the King down and one of his folk left the searching player laid Spit on Your Hands for 70 Works and never
  // struck (Regular dev seed 1000570).
  it("Wren's Rise is worth the hits it adds, and none past the foes' health", () => {
    const s = fightOf("tor", BRACES);
    const risen = (n: number) => value(edit(s, (es) => void ((es.enc.player.statuses as Record<string, number>)[STATUS_ID.rise] = n)));
    expect(risen(1)).toBeGreaterThan(risen(0));
    expect(risen(2000)).toBeCloseTo(risen(1000), 6);
  });

  // Regression (the A3 r1 fixer, 2026-12-12; fights.every-fight-ends): a kept tier was paid a hit's step on any card, so
  // the searching player honed a drystone wall at every Work and never struck; the wall's mend outgrew three wolves and
  // 38 of 500 Regular runs stalled 100 turns in one fight (dev seed 1000073: Three Wolves, Hone and a Brace each Work).
  it("a tier kept on a card that takes no foe's health (a drystone wall) is paid no hit's step", () => {
    const s = fightOf("tor", ["wall", ...BRACES]);
    const wall = deckOf(s, "wall")[0]!;
    expect(value(edit(s, (_es, c) => void (c.kept = { [wall]: 3 })))).toBeCloseTo(value(s), 6);
  });

  it("a fight whose moves Night Eyes shows is worth a light's reading in the dark (P-lamplight)", () => {
    const s = fightOf("hall", BRACES);
    const shown = edit(s, (_es, c) => void ((c as CourseState & { revealed?: true }).revealed = true));
    expect(value(shown)).toBeGreaterThan(value(s));
  });

  it("the ore beyond the seam's own is worth the Bursts to come while the deck holds one, and nothing without (P-lode)", () => {
    expect(LEAF.lodeTerm).toBe(LODE_TERM);
    const gain = (deck: readonly Entry[]): number => {
      const s = fightOf("tor", deck);
      return value(edit(s, (_es, c) => void (c.beyond = 3))) - value(s);
    };
    expect(gain(["burst", ...BRACES])).toBeGreaterThan(0);
    expect(gain(BRACES)).toBe(0);
  });

  it("a light standing is paid as a road's kind while the deck holds Light the Room, and not without it (P-lamplight, LN167 R2)", () => {
    // A4 r3 (LN468): Lamp Niche keeps no block and is no light now; Moonstone is a light that stands.
    const standing = (deck: readonly Entry[]): number => {
      const s = fightOf("tor", deck);
      return value(edit(s, (es, c) => raise(es, c, deckOf(s, "moonstone")[0]!, 0)));
    };
    expect(standing(["moonstone", "lightroom", ...BRACES]) - standing(["moonstone", "brace", ...BRACES])).toBeGreaterThan(0);
  });
});
