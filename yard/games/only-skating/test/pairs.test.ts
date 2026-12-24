// Two that win most fights together are met far apart (docs/yard/only-skating/pairs.md): the owner, 2026-12-23, "it feels
// good to break the game; I guess I'm just a little disappointed because I got it in like my first couple of fights". The
// strongest pairs are written here as counted by players/pairs.ts; what is held is where a run finds their halves.

import { describe, expect, it } from "vitest";
import { initialRun, relicPool, seed } from "../../../packages/core/src/index.ts";
import type { ActNo } from "../../../packages/core/src/index.ts";
import { FIRST_PARTS, game } from "../content/index.ts";
import { CARD_KEYS, PART_KEYS, part } from "../content/keys.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { POOL } from "../mechanics/line/cards.ts";
import type { BlessingId } from "../mechanics/types.ts";

/** The strongest two together, a part or a gift first: what both are worth beyond the two alone, counted before any was moved. */
const TOGETHER: readonly (readonly [PartKey | BlessingId | CardKey, PartKey | BlessingId | CardKey])[] = [
  ["flat_bar", "nine_hundred"],
  ["flat_bar", "triple_flip"],
  ["blood_tape", "triple_flip"],
  ["flat_bar", "impossible"],
  ["sawdust", "powerslide"],
  ["sawdust", "bank_it"],
  ["pro_model", "too_easy"],
  ["sawdust", "push"],
  ["wood_chipper", "nine_hundred"],
  ["sponsors_sticker", "triple_flip"],
  ["flat_bar", "long_rail"],
  ["pro_model", "red_mist"],
  ["double_set", "broken_record"],
  ["flat_bar", "double_flip"],
  ["pro_model", "kinetic"],
  ["double_set", "bolts"],
  ["patchwork_deck", "kitchen_sink"],
  ["swellbow", "loose_trucks"],
  // What the owner's local agent met at the first Stash, whole.
  ["bald_grip_tape", "foresight"],
  ["foresight", "afterglow"],
  // The strongest two cards, by packages/sim's census of every two: half the fights won by turn 2 with both in the first hand.
  ["primo", "seeing_stars"],
  ["take_the_hit", "primo"],
  ["showboat", "juggling_act"],
];

/** What wins the fights of Act 1 beside whatever card the first of them gave: with the Chipper, 15 of the 21 cards that offer can hold won the second fight by turn 2, and none without. */
const WITH_ANY_REWARD: readonly PartKey[] = ["wood_chipper"];

const isPart = (x: string): x is PartKey => (PART_KEYS as readonly string[]).includes(x);
const isCard = (x: string): x is CardKey => (CARD_KEYS as readonly string[]).includes(x);
/** The first act a run can hope for it in: a boss's from the act after the first boss, and a rare card, three in a hundred of those a fight shows, counts with those. */
const from = (x: string): number => (isPart(x) ? (PARTS[x].rarity === "boss" ? 2 : (PARTS[x].since ?? 1)) : isCard(x) ? (POOL[x].rarity === "rare" ? 2 : 1) : blessingDef(x as BlessingId).from);

describe("two that break the game", () => {
  it("are never both at hand in Act 1", () => {
    for (const pair of TOGETHER) expect(Math.max(...pair.map(from)), pair.join(" + ")).toBeGreaterThan(1);
  });

  it("and the part that needs no second half but the first reward is not there in Act 1 either", () => {
    for (const k of WITH_ANY_REWARD) {
      expect(FIRST_PARTS, k).not.toContain(part(k));
      expect(from(k), k).toBeGreaterThan(1);
    }
  });

  it("leave Act 1 the first half of at least four, each hoped with for a second of its own", () => {
    const open = TOGETHER.filter((pair) => pair.some((x) => from(x) === 1));
    expect(new Set(open.map((pair) => pair.find((x) => from(x) > 1))).size).toBeGreaterThanOrEqual(4);
  });

  it("a part held back is offered from its act on, and not before", () => {
    const pool = (act: ActNo): readonly string[] => {
      const run = initialRun(game, { seed: seed(1), difficulty: "regular", forced: {}, deck: [], hp: 70, gold: 0, relics: [], flags: [] });
      run.act = act;
      return relicPool(game, run, ["common", "uncommon", "rare"]);
    };
    const later = PART_KEYS.filter((k) => PARTS[k].since !== undefined && k !== "pro_model");
    expect(later.length).toBeGreaterThan(0);
    for (const k of later) expect([1, 2, 3].map((act) => pool(act as ActNo).includes(part(k))), k).toEqual([1, 2, 3].map((act) => act >= PARTS[k].since!));
  });
});
