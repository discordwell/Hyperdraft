// The Herd: cows aboard (content/cards/herd.ts). Each card's two sides as they read, with # for every number; then each
// side played through the real rules at both tiers, every turn held to what the page said of it. A cow aboard adds 1 to
// each number of damage and Block its carriage prints.

import { describe, expect, it } from "vitest";
import { HERD_CARDS } from "../../content/cards/herd.ts";
import { word } from "../../content/foes/rows.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";
import { bites, bothTiers, foe, hits, idle, scene } from "../helpers/scene.ts";

describe("the Herd's cards", () => {
  const COWS = [SCALE_COUNTS.cows];
  theCards(HERD_CARDS, {
    cowhand: {
      says: "Play: Deal # damage. Put a cow aboard your front carriage. Couple: Deal # damage. Then a cow climbs aboard this carriage.",
      plus: "Play: Deal # damage. Put # cows aboard your front carriage. Couple: Deal # damage. Then a cow climbs aboard this carriage.",
      grows: COWS,
    },
    buckshot: { says: "Play: Deal # damage five times. Couple: Deal # damage three times.", plus: "Play: Deal # damage seven times. Couple: Deal # damage four times." },
    cattle_car: { says: "Play: Put # cows aboard your front carriage. Couple: Put a cow aboard the carriage ahead.", plus: "Play: Put # cows aboard your front carriage. Couple: Put # cows aboard the carriage ahead.", grows: COWS },
    stock_pen: {
      says: "Play: Gain # Block. Put a cow aboard your back carriage. Couple: Gain # Block for each carriage with a cow aboard.",
      plus: "Play: Gain # Block. Put # cows aboard your back carriage. Couple: Gain # Block for each carriage with a cow aboard.",
      grows: COWS,
    },
    hay_wagon: {
      says: "Play: Put a cow aboard each of your two front carriages. Draw a card. Couple: Whenever a cow climbs aboard another carriage, gain # Block.",
      plus: "Play: Put a cow aboard each of your three front carriages. Draw a card. Couple: Whenever a cow climbs aboard another carriage, gain # Block.",
      grows: COWS,
    },
    round_up: {
      says: "Play: Every cow climbs aboard your front carriage, and it activates. Couple: Every cow climbs aboard this carriage. Deal # damage.",
      plus: "Play: Every cow climbs aboard your front carriage, and it activates twice. Couple: Every cow climbs aboard this carriage. Deal # damage twice.",
      grows: COWS,
    },
    stampede: { says: "Play: Deal # damage to every foe for each cow aboard your train. The cows go back to the cab. Couple: Deal # damage to every foe for each cow aboard your train.", grows: COWS },
    barn_dance: {
      says: "Play: Every carriage with a cow aboard activates. Couple: Whenever a carriage repeats, a cow climbs aboard it.",
      plus: "Play: Every carriage with a cow aboard activates twice. Couple: Whenever a carriage repeats, # cows climb aboard it.",
      grows: COWS,
    },
    sacred_cow: { says: "Play: Gain # Block. No carriage can be destroyed or boarded until your next turn. Couple: Gain # Block. The carriage ahead can't be destroyed or boarded." },
    nobody_left_behind: {
      says: "Play: Put a cow aboard every carriage. Couple: Deal # damage. Whenever another carriage is destroyed, # cows climb aboard this carriage.",
      plus: "Play: Put # cows aboard every carriage. Couple: Deal # damage. Whenever another carriage is destroyed, # cows climb aboard this carriage.",
      grows: [...COWS, SCALE_COUNTS.lost],
    },
    herd_instinct: { says: "Play: Put # cows aboard your front carriage. This turn, every cow counts for every carriage. Couple: Every cow counts for every carriage.", grows: COWS },
    calving_season: {
      says: "Play: Each carriage gains a cow for every cow aboard it. Couple: The carriage ahead gains a cow for every two cows aboard it, and at least one.",
      plus: "Play: Each carriage gains # cows for every cow aboard it. Couple: The carriage ahead gains a cow for each cow aboard it, and at least one.",
      grows: COWS,
    },
    cow_chips: { says: "Play: Deal # damage, and generate # Heat for each cow aboard. Couple: Deal # damage. Generate # Heat, plus # for each cow aboard this carriage.", grows: [SCALE_COUNTS.cows] },
    cowpower: {
      says: "Play: This turn, cows add to Heat and cards too. # cows climb aboard your front carriage, and it activates. Couple: Cows on the carriage ahead add to Heat and cards too.",
      plus: "Play: This turn, cows add to Heat and cards too. # cows climb aboard your front carriage, and it activates. Couple: Every cow aboard adds to Heat and cards too.",
      grows: COWS,
    },
    chuck_wagon: {
      says: "Play: Draw # cards, plus # for each carriage with a cow aboard. Couple: Deal # damage. Whenever you draw an extra card, a cow climbs aboard.",
      grows: [SCALE_COUNTS.drawnPast, SCALE_COUNTS.cows],
    },
    mad_cow: {
      says: "Play: Deal # damage for each time a foe has hit this fight, blocked or not. Couple: Whenever a foe hits, blocked or not, this carriage deals # back and gains a cow.",
      grows: [SCALE_COUNTS.cows, SCALE_COUNTS.hurt],
    },
  });
});

describe("the Herd, played and coupled", () => {
  it("Cowhand: a hit and a cow at the front; coupled, a gun that grows a cow a pass", () => {
    bothTiers("cowhand", (k, n) => {
      const s = scene({ hand: [k], cars: ["brace", "brace"] }).play(k);
      expect([s.foes, s.cows]).toEqual([[200 - n("played", "hit")], [n("played", "cows"), 0]]);
      const climbs = n("coupled", "cows");
      const next = scene({ cars: [k] }).end();
      const hit = n("coupled", "hit");
      expect([next.cows, next.end().foes]).toEqual([[climbs], [200 - hit - (hit + climbs)]]);
    });
  });

  it("Buckshot: a cow aboard counts on every one of its hits", () => {
    for (const [k, played, coupled] of [["buckshot", 5, 3], ["buckshot+", 7, 4]] as const) {
      expect(scene({ hand: [k] }).play(k).foes).toEqual([200 - 2 * played]);
      expect(scene({ cars: [k], cows: { 1: 4 } }).end().foes).toEqual([200 - 5 * coupled]);
    }
  });

  it("Cattle Car: cows at the front, and in the cab with no train; coupled, on the carriage ahead", () => {
    bothTiers("cattle_car", (k, n) => {
      expect(scene({ hand: [k], cars: ["headbutt", "headbutt"] }).play(k).cows).toEqual([n("played", "cows"), 0]);
      expect(scene({ hand: [k] }).play(k).cab).toBe(n("played", "cows"));
      const s = scene({ cars: ["headbutt", k, "headbutt"] }).end();
      expect([s.cows, s.end().foes]).toEqual([[n("coupled", "cows"), 0, 0], [200 - 4 - 4 - n("coupled", "cows")]]);
    });
  });

  // A cow aboard it is 1 more Block, not 1 for each carriage that has a cow: with every cow piled on it, two commons made
  // 140 Block on turn 5.
  it("Stock Pen: Block and cows at the back; coupled, for each carriage with a cow, whatever is aboard them", () => {
    for (const [k, each] of [["stock_pen", 3], ["stock_pen+", 4]] as const) {
      const got = (cows: Readonly<Record<number, number>>): number => scene({ cars: ["headbutt", "headbutt", "headbutt", k], cows }).end().block;
      expect([got({}), got({ 1: 9, 2: 1 }), got({ 1: 9, 4: 5 })]).toEqual([0, 2 * each, 2 * each + 5]);
    }
    bothTiers("stock_pen", (k, n) => {
      const s = scene({ hand: [k], cars: ["headbutt", "headbutt"] }).play(k);
      expect([s.block, s.cows]).toEqual([n("played", "block"), [0, n("played", "cows")]]);
    });
  });

  it("Hay Wagon: a cow on each of the front carriages, and a card; coupled, Block for each cow that climbs on another", () => {
    for (const [k, front, block] of [["hay_wagon", 2, 2], ["hay_wagon+", 3, 4]] as const) {
      const s = scene({ hand: [k], cars: ["brace", "brace", "brace", "brace"] }).play(k);
      expect([s.cows.filter((n) => n === 1).length, s.hand.length]).toEqual([front, 1]);
      expect(scene({ cars: [k, "headbutt"], hand: ["cattle_car"] }).play("cattle_car").block).toBe(0);
      expect(scene({ cars: ["headbutt", k], hand: ["cattle_car"] }).play("cattle_car").block).toBe(2 * block);
    }
  });

  it("Round Up: every cow to the front carriage, which goes; coupled, every cow aboard it", () => {
    for (const [k, times] of [["round_up", 1], ["round_up+", 2]] as const) {
      const s = scene({ hand: [k], cars: ["headbutt", "brace", "brace"], cows: { 2: 3, 3: 2 } }).play(k);
      expect([s.cows, s.foes]).toEqual([[5, 0, 0], [200 - 7 * times]]);
      const next = scene({ cars: ["headbutt", k, "brace"], cows: { 1: 1, 3: 2 } }).end();
      expect([next.cows, next.foes]).toEqual([[0, 3, 0], [200 - 3 - 6 * times]]);
    }
  });

  it("Stampede: every foe for each cow, and they go to the cab for the next carriage laid; coupled, they stay", () => {
    bothTiers("stampede", (k, n) => {
      const foes = [idle(), idle()];
      const s = scene({ hand: [k, "headbutt"], cars: ["brace", "brace"], cows: { 1: 3, 2: 2 }, foes }).play(k);
      expect([s.foes, s.cab, s.cows]).toEqual([foes.map(() => 200 - 5 * n("played", "hit")), 5, [0, 0]]);
      expect(s.end({ lay: { 3: "headbutt" } }).cows).toEqual([0, 0, 5]);
      const next = scene({ cars: ["brace", k], cows: { 1: 3 }, foes }).end();
      expect([next.foes, next.cows]).toEqual([foes.map(() => 200 - 3 * n("coupled", "hit")), [3, 0]]);
    });
  });

  it("Barn Dance: the carriages with cows go; coupled, each repeat is a cow", () => {
    for (const [k, times, cows] of [["barn_dance", 1, 1], ["barn_dance+", 2, 2]] as const) {
      expect(scene({ hand: [k], cars: ["headbutt", "headbutt"], cows: { 1: 3 } }).play(k).foes).toEqual([200 - 5 * times]);
      const s = scene({ cars: ["headbutt", "double_shift", k] }).end();
      expect(s.cows).toEqual([cows, 0, 0]);
    }
  });

  it("Sacred Cow: a turn none can be boarded or destroyed in; coupled, the one ahead never can", () => {
    bothTiers("sacred_cow", (k, n) => {
      const foes = [bites(9), bites(9, "front"), foe([[word("board:front")]]), foe([[word("hook:rear")]])];
      const s = scene({ hand: [k], cars: ["headbutt", "headbutt"], foes }).play(k);
      const next = s.end();
      expect([s.block, next.train]).toEqual([n("played", "block"), ["headbutt", "headbutt"]]);
      expect(next.end().train).not.toEqual(["headbutt", "headbutt"]);
      const coupled = scene({ cars: ["headbutt", k], foes: [bites(9, "front")], alight: { 1: 1 } }).end();
      expect([coupled.train, coupled.block, coupled.health]).toEqual([["headbutt", k], n("coupled", "block"), 80]);
    });
  });

  it("Nobody Left Behind: a cow on every carriage; coupled, cows of its own for each wreck", () => {
    bothTiers("nobody_left_behind", (k, n) => {
      expect(scene({ hand: [k], cars: ["brace", "brace", "brace"] }).play(k).cows).toEqual([1, 1, 1].map(() => n("played", "cows")));
      const s = scene({ hand: ["cut_loose"], cars: [k, "brace"], cows: { 2: 1 } }).play("cut_loose");
      // The wreck's own cow climbs aboard with them.
      expect(s.cows).toEqual([n("coupled", "cows") + 1]);
    });
  });

  it("Herd Instinct: every cow counts on every carriage, for a turn, or while it is coupled", () => {
    for (const k of ["herd_instinct", "herd_instinct+"] as const) {
      const s = scene({ hand: [k, "herd_instinct"], cars: ["headbutt", "headbutt", "headbutt"], cows: { 3: 1 } }).play(k);
      const next = s.end({ lever: "highball" });
      // The Highball's pass is this turn's, with all three on each; the pass after it has 2 on the first and 1 on the last.
      expect([s.cows, next.foes]).toEqual([[2, 0, 1], [200 - 3 * 5 - 4 - 2 - 3]]);
      expect(scene({ cars: ["headbutt", "headbutt", k], cows: { 1: 2, 3: 1 } }).end().foes).toEqual([200 - 2 * 5]);
    }
  });

  it("Calving Season: as many again on each carriage; coupled, the one ahead grows by half or by all, and by one at least", () => {
    for (const [k, by, grown] of [["calving_season", 1, [1, 7]], ["calving_season+", 2, [1, 10]]] as const) {
      expect(scene({ hand: [k], cars: ["brace", "brace", "brace"], cows: { 1: 3, 2: 1 } }).play(k).cows).toEqual([3 + 3 * by, 1 + by, 0]);
      expect([0, 5].map((had) => scene({ cars: ["brace", k], cows: { 1: had } }).end().cows[0])).toEqual([...grown]);
    }
  });

  it("Cow Chips: damage, and Heat for every cow aboard; coupled, for those aboard it", () => {
    bothTiers("cow_chips", (k, n) => {
      const s = scene({ hand: [k], cars: ["brace", "brace"], cows: { 1: 2, 2: 1 } }).play(k);
      expect([s.foes, s.heat]).toEqual([[200 - n("played", "hit")], 3 * n("played", "heat")]);
      const own = KINDS.cow_chips.coupled[k.endsWith("+") ? 1 : 0].find((a) => a.do === "heat") as { readonly plus: number };
      expect(scene({ cars: ["brace", k], cows: { 1: 2 } }).end().heat).toBe(own.plus);
      // A cow adds 1 to the carriage's hit besides, and to no Heat.
      const next = scene({ cars: ["brace", k], cows: { 2: 2 } }).end();
      expect([next.foes, next.heat]).toEqual([[200 - n("coupled", "hit") - 2], own.plus + 2]);
    });
  });

  it("Chuck Wagon: cards, one more for each carriage with a cow; coupled, a cow for every card drawn past the hand", () => {
    for (const [k, draws, hit] of [["chuck_wagon", 2, 2], ["chuck_wagon+", 3, 4]] as const) {
      expect(scene({ hand: [k], cars: ["brace", "brace", "brace"], cows: { 1: 2, 3: 1 } }).play(k).hand).toHaveLength(draws + 2);
      const next = scene({ cars: ["mail_car", "mail_car", k] }).end();
      // The two carriages ahead draw a card each, so two cows are aboard as its hit comes.
      expect([next.cows, next.foes]).toEqual([[0, 0, 2], [200 - hit - 2]]);
    }
  });

  it("Mad Cow: a hit for each of theirs, stopped or not; coupled, each answered, a cow harder every time", () => {
    bothTiers("mad_cow", (k, n) => {
      const s = scene({ hand: ["brace"], draw: [k], cars: ["brace"], foes: [hits(3), hits(30)], block: 3 }).end();
      expect([s.play(k).foes, s.play(k, 1).foes]).toEqual([[200 - 2 * n("played", "hit"), 200], [200, 200 - 2 * n("played", "hit")]]);
      const next = scene({ cars: [k], foes: [hits(3), hits(3)], block: 3 }).end();
      expect([next.foes, next.cows]).toEqual([[200 - n("coupled", "hit"), 200 - n("coupled", "hit") - 1], [2]]);
    });
  });
});
