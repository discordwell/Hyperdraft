// Wreckers: carriages that are destroyed, and what that does (content/cards/wreckers.ts). Each card's two sides as they
// read, with # for every number; then each side played through the real rules at both tiers, every turn held to what the page
// said of it.

import { describe, expect, it } from "vitest";
import { WRECKERS_CARDS } from "../../content/cards/wreckers.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";
import { bites, bothTiers, hits, idle, scene } from "../helpers/scene.ts";

describe("the Wreckers' cards", () => {
  theCards(WRECKERS_CARDS, {
    powder_car: { says: "Play: Deal # damage to every foe. Couple: When this carriage is destroyed, deal # damage to every foe." },
    kerosene: {
      says: "Play: Set your two back carriages alight. Couple for #: Set the carriage ahead alight.",
      plus: "Play: Set your three back carriages alight. Couple for #: Set the carriages on either side alight.",
    },
    cut_loose: {
      says: "Play: Uncouple your back carriage to your hand. If you do, gain # energy. Couple for #: Uncouple the carriage behind to your hand.",
      plus: "Play: Uncouple your back carriage to your hand. If you do, gain # energy. Couple for #: Uncouple the carriage behind to your hand. If you do, gain # energy.",
    },
    dead_mans_switch: {
      says: "Play: Destroy your back carriage. Every other carriage activates. Couple: When this carriage is destroyed, activate every other carriage.",
      plus: "Play: Destroy your back carriage. Every other carriage activates twice. Couple: When this carriage is destroyed, activate every other carriage twice.",
    },
    straw_cow: {
      says: "Play: Gain # Block; # if a carriage was destroyed since your last turn. Couple: The hit that destroys this carriage goes no further.",
      plus: "Play: Gain # Block; # if a carriage was destroyed since your last turn. Couple: The hit that destroys this carriage goes no further, and you get this card back.",
    },
    loose_coupling: { says: "Play: Destroy your back carriage to gain # Block. Couple: Gain # Block. When this carriage is destroyed, draw # cards." },
    go_down_swinging: {
      says: "Play: Destroy your back carriage. It does its Play line twice as it goes. Couple: Whenever another carriage is destroyed, that one does its Play line.",
      plus: "Play: Destroy your back carriage. It does its Play line three times as it goes. Couple: Whenever another carriage is destroyed, that one does its Play line twice.",
      grows: [SCALE_COUNTS.lost],
    },
    insurance_job: {
      says: "Play: Destroy your back carriage to gain # energy and draw # cards. Couple: When another carriage is destroyed, gain # energy and draw a card next turn.",
      plus: "Play: Destroy your back carriage to gain # energy and draw # cards. Couple: When another carriage is destroyed, gain # energy and draw # cards next turn.",
      grows: [SCALE_COUNTS.lost],
    },
    scrap_heap: { says: "Play: Deal # damage, plus # for each carriage destroyed this fight. Couple: Deal # damage for each carriage destroyed this fight.", grows: [SCALE_COUNTS.lost] },
    wrecking_crane: { says: "Play: Deal # damage. Destroy your back carriage to deal # more. Couple: Destroy the carriage ahead. If you do, deal # damage." },
    kindling: { says: "Play: Deal # damage. Each carriage destroyed since last turn generates # Heat. Couple: Deal # damage. Each carriage destroyed generates # Heat.", grows: [SCALE_COUNTS.lost] },
    twice_cooked: {
      says: "Play: Upgrade your back carriage for this fight and set it alight. Couple: When another carriage burns up, its card comes back upgraded for this fight and costs nothing to couple that turn.",
      plus: "Play: Upgrade your two back carriages for this fight and set them alight. Couple: When another carriage burns up, its card comes back upgraded for this fight and costs nothing to couple or play that turn.",
      grows: [SCALE_COUNTS.lost],
    },
    spare_parts: {
      says: "Play: Couple the last # cards in your discard pile on empty carriages. Couple: Once a turn, when another carriage is destroyed, it couples again next turn.",
      plus: "Play: Couple the last # cards in your discard pile on empty carriages. Couple: Whenever another carriage is destroyed, it couples again next turn.",
      grows: [SCALE_COUNTS.lost],
    },
    ghost_car: {
      says: "Play: Your last # destroyed carriages couple again. Couple: Deal # damage. Each time it's destroyed, it couples again next turn and deals # more.",
      grows: [SCALE_COUNTS.lost],
    },
    rolling_blaze: { says: "Play: Set your train alight. Every carriage activates. Couple: Alight carriages activate three times, not twice.", plus: "Play: Set your train alight. Every carriage activates. Couple for #: Alight carriages activate three times, not twice." },
    udder_destruction: { says: "Play: Destroy every carriage. Each deals # damage to every foe. Couple: When it's destroyed, destroy the others. Each deals # damage to every foe." },
  });
});

const TWO = [idle(), idle()] as const;

describe("Wreckers, played and coupled", () => {
  it("Powder Car: every foe, and every foe again as it goes", () => {
    bothTiers("powder_car", (k, n) => {
      expect(scene({ hand: [k], foes: TWO }).play(k).foes).toEqual(TWO.map(() => 200 - n("played", "hit")));
      const s = scene({ cars: ["headbutt", k], foes: [bites(9), idle()] }).end();
      expect([s.train, s.foes, s.health]).toEqual([["headbutt"], [200 - n("coupled", "hit") - 2, 200 - n("coupled", "hit")], 80]);
    });
  });

  it("Kerosene: the back carriages alight, twice the work and then gone; coupled, the ones beside it", () => {
    for (const [k, played, coupled] of [["kerosene", 2, [true, false]], ["kerosene+", 3, [true, true]]] as const) {
      const s = scene({ hand: [k], cars: ["headbutt", "headbutt", "headbutt", "headbutt"] }).play(k);
      expect(s.end().foes).toEqual([200 - 2 * (4 + played)]);
      const next = scene({ cars: ["headbutt", k, "headbutt"] }).end();
      expect(next.end().end().train).toEqual([coupled[0] ? null : "headbutt", k, ...(coupled[1] ? [] : ["headbutt"])]);
    }
  });

  it("Cut Loose: the back carriage in your hand and energy for it; coupled, the one behind", () => {
    for (const [k, played, coupled] of [["cut_loose", 1, 0], ["cut_loose+", 2, 1]] as const) {
      const s = scene({ hand: [k], cars: ["brace", "powder_car"], energy: 1 }).play(k);
      expect([s.train, s.hand, s.energy, s.foes]).toEqual([["brace"], ["powder_car"], 1 + played, [182]]);
      expect(scene({ hand: [k], energy: 1 }).play(k).energy).toBe(1);
      const next = scene({ cars: [k, "powder_car"] }).end();
      const without = scene({ cars: ["brace"] }).end();
      expect([next.train, next.hand.includes("powder_car"), next.energy - without.energy, next.foes]).toEqual([[k], true, coupled, [182]]);
    }
  });

  it("Dead Man's Switch: the back carriage for a run of the rest; lost, the same", () => {
    for (const [k, times] of [["dead_mans_switch", 1], ["dead_mans_switch+", 2]] as const) {
      const s = scene({ hand: [k], cars: ["headbutt", "headbutt", "brace"] }).play(k);
      expect([s.train, s.foes]).toEqual([["headbutt", "headbutt"], [200 - 4 * times]]);
      expect(scene({ cars: ["headbutt", "headbutt", k], foes: [bites(9)] }).end().foes).toEqual([200 - 4 * times - 4]);
    }
  });

  it("Straw Cow: more Block after a wreck; coupled, one hit stops there, past any hold", () => {
    for (const [k, least, most, back] of [["straw_cow", 7, 13, false], ["straw_cow+", 9, 18, true]] as const) {
      expect(scene({ hand: [k], cars: ["brace"] }).play(k).block).toBe(least);
      expect(scene({ hand: [k, "cut_loose"], cars: ["brace"] }).play("cut_loose").play(k).block).toBe(most);
      // One a foe destroyed in its turn, and one that burned up, were destroyed since your last turn too.
      for (const lost of [{ foes: [bites(3)] }, { alight: { 1: 1 } }]) expect(scene({ cars: ["headbutt"], draw: [k], ...lost }).end().play(k).block).toBe(most);
      const s = scene({ cars: ["headbutt", k], foes: [bites(32), bites(32, "front")] }).end();
      expect([s.train, s.hand.includes(k), s.health]).toEqual([[], back, 80 - 22]);
    }
  });

  it("Loose Coupling: the back carriage for Block, and none without one; lost, it draws", () => {
    bothTiers("loose_coupling", (k, n) => {
      const s = scene({ hand: [k], cars: ["brace", "headbutt"] }).play(k);
      expect([s.block, s.train]).toEqual([n("played", "block"), ["brace"]]);
      expect(scene({ hand: [k] }).play(k).block).toBe(0);
      expect(scene({ cars: [k] }).end().block).toBe(n("coupled", "block"));
      expect(scene({ hand: ["cut_loose"], cars: [k] }).play("cut_loose").hand).toHaveLength(1 + n("coupled", "draw"));
    });
  });

  it("Insurance Job: the back carriage for energy and cards; coupled, each wreck pays next turn", () => {
    bothTiers("insurance_job", (k, n) => {
      const s = scene({ hand: [k], cars: ["brace"], energy: 1 }).play(k);
      expect([s.energy, s.hand.length, s.train]).toEqual([n("played", "energy"), n("played", "draw"), []]);
      const paid = scene({ hand: ["cut_loose", "cut_loose"], cars: [k, "headbutt", "headbutt"] }).play("cut_loose").play("cut_loose").end();
      const plain = scene({ cars: [k] }).end();
      expect([paid.energy - plain.energy, paid.hand.length - plain.hand.length]).toEqual([2 * n("coupled", "next"), 2 * n("coupled", "next", 1)]);
    });
  });

  it("Scrap Heap: more for each carriage gone this fight; coupled, nothing before the first", () => {
    bothTiers("scrap_heap", (k, n) => {
      expect(scene({ hand: [k], cars: ["brace"] }).play(k).foes).toEqual([195]);
      const wrecked = scene({ hand: ["cut_loose", "cut_loose", k], cars: ["brace", "brace"] }).play("cut_loose").play("cut_loose");
      expect(wrecked.play(k).foes).toEqual([200 - 5 - 2 * n("played", "hit")]);
      const s = scene({ cars: [k, "brace", "brace"], foes: [bites(5)] });
      expect([s.end().foes, s.end().end().foes]).toEqual([[200 - n("coupled", "hit")], [200 - 3 * n("coupled", "hit")]]);
      expect(scene({ cars: [k] }).end().foes).toEqual([200]);
    });
  });

  it("Wrecking Crane: a hit, and a harder one for the back carriage; coupled, it eats the one ahead", () => {
    bothTiers("wrecking_crane", (k, n) => {
      expect(scene({ hand: [k] }).play(k).foes).toEqual([200 - n("played", "hit")]);
      const s = scene({ hand: [k], cars: ["brace", "powder_car"] }).play(k);
      expect([s.train, s.foes]).toEqual([["brace"], [200 - n("played", "hit") - 18 - n("played", "hit", 1)]]);
      const next = scene({ cars: ["headbutt", k] }).end();
      expect([next.train, next.foes, next.end().foes]).toEqual([[null, k], [200 - 2 - n("coupled", "hit")], [200 - 2 - n("coupled", "hit")]]);
    });
  });

  it("Spare Parts: the cards just played, coupled; coupled, the first wreck of a turn is back, or every one", () => {
    for (const [k, coupled, back] of [["spare_parts", ["buffer_stop", "headbutt", "brace"], ["headbutt"]], ["spare_parts+", ["graze", "buffer_stop", "headbutt", "brace"], ["headbutt", "powder_car"]]] as const) {
      const s = scene({ hand: ["graze", "buffer_stop", "headbutt", "brace", k], cars: ["coal_shovel"], flatcars: 5, energy: 9 }).play("graze").play("buffer_stop").play("headbutt").play("brace").play(k);
      expect([s.train[0], [...s.train.slice(1)].sort(), s.discard.includes(k)]).toEqual(["coal_shovel", [...coupled].sort(), true]);
      const next = scene({ hand: ["cut_loose"], cars: [k, "powder_car", "headbutt"], foes: [bites(3)] });
      const lost = next.play("cut_loose").end();
      expect([lost.train[0], lost.train.filter((x) => x !== null).slice(1).sort()]).toEqual([k, [...back]]);
    }
  });

  it("Ghost Car: your last wrecks coupled again; coupled, back each time and harder", () => {
    bothTiers("ghost_car", (k, n, tier) => {
      const s = scene({ hand: ["udder_destruction", k], cars: ["brace", "headbutt", "coal_shovel", "buffer_stop"] }).play("udder_destruction").play(k);
      expect(s.train.filter((x) => x !== null)).toHaveLength(n("played", "couple"));
      // It is back as each turn starts, before that turn's pass, so the Crane behind it has it again.
      let ghost = scene({ cars: [k, "wrecking_crane"], foes: [idle(400)] });
      let hp = 400;
      for (const died of [0, 1, 2]) {
        ghost = ghost.end();
        hp -= 5 + died * n("coupled", "hit") + 12;
        expect([ghost.train, ghost.foes], `${tier}, gone ${died} times`).toEqual([[null, "wrecking_crane"], [hp]]);
      }
    });
  });

  // Regression (a cold reader, 2026-12-23): only what still lay in the discard pile came back. Shuffled into the draw pile in
  // between, or drawn since, the card stayed there, and Ghost Car was played for nothing.
  it("Ghost Car: your last wrecks couple again wherever their cards are now", () => {
    for (const k of ["ghost_car", "ghost_car+"] as const) {
      const wrecked = scene({ hand: ["udder_destruction", "round_trip", k], cars: ["coal_shovel", "headbutt"] }).play("udder_destruction");
      const shuffled = wrecked.play("round_trip");
      expect([wrecked.discard, shuffled.discard]).toEqual([expect.arrayContaining(["coal_shovel", "headbutt"]), ["round_trip"]]);
      expect([...shuffled.play(k).train].sort()).toEqual(["coal_shovel", "headbutt"]);
    }
  });

  it("Rolling Blaze: the whole train alight and run; coupled, what is alight goes three times", () => {
    for (const k of ["rolling_blaze", "rolling_blaze+"] as const) {
      const s = scene({ hand: [k], cars: ["headbutt", "headbutt"], energy: 2 }).play(k);
      expect([s.foes, s.end().foes]).toEqual([[200 - 4], [200 - 4 - 8]]);
      expect(scene({ cars: [k, "headbutt", "headbutt"], alight: { 2: 2 } }).end().foes).toEqual([200 - 2 * 4]);
    }
  });

  it("Udder Destruction: the whole train at every foe; coupled, the same as it goes", () => {
    bothTiers("udder_destruction", (k, n) => {
      const s = scene({ hand: [k], cars: ["brace", "brace", "powder_car"], foes: TWO }).play(k);
      expect([s.train, s.foes]).toEqual([[], TWO.map(() => 200 - 18 - 3 * n("played", "hit"))]);
      const next = scene({ cars: ["brace", "brace", k], foes: [bites(9), idle()] }).end();
      expect([next.train, next.foes]).toEqual([[], TWO.map(() => 200 - 2 * n("coupled", "hit"))]);
    });
  });

  it("Kindling: damage, and Heat for what they wrecked since the last turn and what she did in this one; coupled, Heat for each carriage as it goes, itself too", () => {
    bothTiers("kindling", (k, n) => {
      const s = scene({ hand: ["cut_loose"], draw: [k], cars: ["brace", "brace", "brace"], foes: [bites(9), idle()] }).end();
      const lit = s.play(k);
      expect([s.foes[0]! - lit.foes[0]!, lit.heat]).toEqual([n("played", "hit"), n("played", "heat")]);
      const next = scene({ cars: ["brace", "brace", k, "brace"], foes: [bites(9), bites(9, "front")] }).end();
      expect([next.heat, next.foes]).toEqual([2 * n("coupled", "heat"), [200 - n("coupled", "hit"), 200]]);
      expect(scene({ cars: [k], foes: [bites(9)] }).end().heat).toBe(n("coupled", "heat"));
    });
  });

  it("a hit that Block stops wrecks nothing", () => {
    const s = scene({ cars: ["powder_car", "straw_cow"], foes: [bites(9), hits(1)], block: 10 }).end();
    expect([s.train, s.foes]).toEqual([["powder_car", "straw_cow"], [200, 200]]);
  });
});
