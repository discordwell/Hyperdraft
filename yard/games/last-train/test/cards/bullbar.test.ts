// Bull Bar: Block, and what it does when they hit it (content/cards/bullbar.ts). Each card's two sides as they read, with #
// for every number; then each side played through the real rules at both tiers, every turn held to what the page said of it.

import { describe, expect, it } from "vitest";
import { BULL_BAR_CARDS } from "../../content/cards/bullbar.ts";
import { word } from "../../content/foes/rows.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";
import { bites, bothTiers, foe, hits, idle, scene } from "../helpers/scene.ts";

describe("the Bull Bar's cards", () => {
  theCards(BULL_BAR_CARDS, {
    cowcatcher: {
      says: "Play: Gain # Block. Couple: Gain # Block. Whenever your Block stops a hit completely, a cow climbs aboard this carriage.",
      plus: "Play: Gain # Block. Couple: Gain # Block. Whenever your Block stops a hit completely, # cows climb aboard this carriage.",
      grows: [SCALE_COUNTS.cows],
    },
    bull_bar: { says: "Play: Gain # Block and deal # damage. Couple: Gain # Block. Deal # damage for each carriage that has gained you Block this pass.", grows: [SCALE_COUNTS.walls] },
    buffer_stop: { says: "Play: Gain # Block now and # more next turn. Couple: Gain # Block; # if this is your back carriage." },
    pressure_cooker: {
      says: "Play: Lose all your Block. Gain # Heat for each. Couple: Block you still have as your turn starts becomes Heat.",
      plus: "Play: Lose all your Block. Gain # Heat for each. Couple: Block you still have as your turn starts becomes Heat, # for each.",
      grows: [SCALE_COUNTS.block],
    },
    armour_plate: { says: "Play: Gain # Block, and # more for each carriage a foe is going for. Couple: Gain # Block, and # more for each carriage a foe is going for.", grows: [SCALE_COUNTS.named] },
    cow_tipping: {
      says: "Play: Deal damage equal to your Block. Couple: Deal damage equal to half of your Block.",
      plus: "Play: Deal damage equal to one and a half times your Block. Couple: Deal damage equal to your Block.",
      grows: [SCALE_COUNTS.block],
    },
    beef_up: { says: "Play: For the rest of this fight, whenever you gain Block, gain # more. Couple: Whenever you gain Block, gain # more." },
    barbed_wire: {
      says: "Play: Gain # Block. Until your next turn, a foe takes # damage each time it hits. Couple: A foe that climbs aboard a carriage, or hits one, takes # damage.",
      grows: [SCALE_COUNTS.hurt],
    },
    circle_the_wagons: { says: "Play: Gain # Block for each carriage on your train. Couple: Gain # Block for each carriage on your train that makes Block.", grows: [SCALE_COUNTS.cars] },
    emergency_brake: { says: "Play: Gain # Block. Your train makes no pass as your next turn starts. Couple: Gain # Block. The carriage behind sits out this pass." },
    ram: { says: "Play: Lose all your Block. Deal # damage for each. Couple: Lose half your Block. Deal # damage for each.", grows: [SCALE_COUNTS.block] },
    iron_hide: {
      says: "Play: Double your Block, and keep it next turn. Couple: You keep your Block between turns.",
      plus: "Play: Triple your Block, and keep it next turn. Couple: You keep your Block between turns. Gain # Block.",
      grows: [SCALE_COUNTS.block],
    },
    holy_cow: {
      says: "Play: Until your next turn, foes' hits deal nothing to you or your train. Couple: Once a fight, a hit that gets past your Block destroys this carriage instead, and deals nothing.",
      plus: "Play: Until your next turn, foes' hits deal nothing to you or your train. Draw # cards. Couple: Once a fight, a hit that gets past your Block destroys this carriage instead, and hits deal nothing until your next turn.",
    },
    cowlossus: { says: "Play: Deal # damage for every # health you have. Couple: A foe that goes for a carriage goes for this one. It isn't destroyed until it has taken # damage.", grows: [SCALE_COUNTS.health] },
  });
});

describe("Bull Bar, played and coupled", () => {
  it("Cowcatcher: its Block, and a cow for each hit your Block stops whole", () => {
    bothTiers("cowcatcher", (k, n) => {
      expect(scene({ hand: [k] }).play(k).block).toBe(n("played", "block"));
      const held = scene({ cars: [k], foes: [hits(4), hits(20)], block: 4 }).end();
      expect([held.cows, held.block]).toEqual([[n("coupled", "cows")], n("coupled", "block") + n("coupled", "cows")]);
    });
  });

  it("Bull Bar: Block and a hit; coupled, a hit for each carriage that has gained Block, itself among them", () => {
    bothTiers("bull_bar", (k, n) => {
      const s = scene({ hand: [k] }).play(k);
      expect([s.block, s.foes]).toEqual([n("played", "block"), [200 - n("played", "hit")]]);
      expect(scene({ cars: ["brace", "headbutt", "buffer_stop", k] }).end().foes).toEqual([200 - 2 - n("coupled", "hit") * 3]);
    });
  });

  it("Buffer Stop: Block now and as much next turn; coupled, more at the back", () => {
    bothTiers("buffer_stop", (k, n) => {
      const s = scene({ hand: [k] }).play(k);
      expect([s.block, s.end().block]).toEqual([n("played", "block"), n("played", "next")]);
      expect(scene({ cars: ["headbutt", k] }).end().block).toBe(n("coupled", "block", 0));
      expect(scene({ cars: [k, "headbutt"] }).end().block).toBe(n("coupled", "block", 1));
    });
  });

  it("Pressure Cooker: all your Block as Heat, now, or as each turn starts", () => {
    bothTiers("pressure_cooker", (k, n) => {
      const s = scene({ hand: [k], block: 9 }).play(k);
      expect([s.block, s.heat]).toEqual([0, 9 * n("played", "heat")]);
      const next = scene({ cars: [k, "brace"], foes: [hits(3)], block: 9 }).end();
      expect([next.block, next.heat]).toEqual([2, 6 * n("coupled", "while")]);
    });
  });

  it("Armour Plate: more for each carriage they go for, the card counted as your turn stands", () => {
    bothTiers("armour_plate", (k, n) => {
      const foes = [bites(5, "rear"), bites(5, "front"), hits(5)];
      const s = scene({ hand: [k], cars: ["brace", "brace"], foes }).play(k);
      expect(s.block).toBe(n("played", "block") * 3);
      // As the next pass comes to it, both name it: it is one carriage.
      expect(scene({ cars: [k], foes }).end().train).toEqual([]);
      expect(scene({ cars: [k], foes: [bites(0)] }).end().block).toBe(2 + n("coupled", "block"));
    });
  });

  it("Cow Tipping: hits for your Block, or a share of it, and you still have it", () => {
    for (const [k, played, coupled] of [["cow_tipping", 20, 10], ["cow_tipping+", 30, 20]] as const) {
      const s = scene({ hand: [k], block: 20 }).play(k);
      expect([s.block, s.foes]).toEqual([20, [200 - played]]);
      const next = scene({ cars: ["iron_hide", k], block: 20 }).end();
      expect([next.block, next.foes]).toEqual([20, [200 - coupled]]);
    }
  });

  it("Beef Up: every gain of Block is more, a card's and a carriage's, and two of them add up", () => {
    bothTiers("beef_up", (k, n) => {
      const s = scene({ hand: [k, "brace", "brace"], cars: ["brace"] }).play(k);
      expect(s.play("brace").block).toBe(5 + n("played", "while"));
      expect(s.end().block).toBe(2 + n("played", "while"));
      expect(scene({ cars: [k, "brace", "brace"] }).end().block).toBe(2 * (2 + n("coupled", "while")));
    });
  });

  it("Barbed Wire: each hit costs the foe, Daisy's or a carriage's; coupled, each one on a carriage and each foe that climbs on", () => {
    bothTiers("barbed_wire", (k, n) => {
      const s = scene({ hand: [k], cars: ["brace"], foes: [hits(3), bites(3)] }).play(k);
      expect(s.block).toBe(n("played", "block"));
      const next = s.end();
      expect([next.foes, next.end().foes]).toEqual([[200 - n("played", "hit"), 200 - n("played", "hit")], next.foes]);
      const coupled = scene({ cars: [k, "brace"], foes: [hits(3), bites(3), foe([[word("board:front")]])] }).end();
      expect(coupled.foes).toEqual([200, 200 - n("coupled", "hit"), 200 - n("coupled", "hit")]);
    });
  });

  it("Circle the Wagons: Block for every carriage; coupled, for every one that makes Block, itself among them", () => {
    bothTiers("circle_the_wagons", (k, n) => {
      expect(scene({ hand: [k], cars: ["brace", "headbutt", "coal_shovel"] }).play(k).block).toBe(3 * n("played", "block"));
      expect(scene({ cars: [k, "headbutt", "buffer_stop"] }).end().block - scene({ cars: ["headbutt", "headbutt", "buffer_stop"] }).end().block).toBe(2 * n("coupled", "block"));
    });
  });

  it("Emergency Brake: Block, and no pass next turn; coupled, the carriage behind misses this one", () => {
    bothTiers("emergency_brake", (k, n) => {
      const s = scene({ hand: [k], cars: ["headbutt"] }).play(k);
      const next = s.end();
      expect([s.block, next.foes, next.end().foes]).toEqual([n("played", "block"), [200], [198]]);
      const coupled = scene({ cars: ["headbutt", k, "headbutt", "headbutt"] }).end();
      expect([coupled.block, coupled.foes]).toEqual([n("coupled", "block"), [196]]);
    });
  });

  it("Steer Into It: all your Block for one hit; coupled, half of it", () => {
    bothTiers("ram", (k, n) => {
      const s = scene({ hand: [k], block: 15 }).play(k);
      expect([s.block, s.foes]).toEqual([0, [200 - 15 * n("played", "hit")]]);
      const next = scene({ cars: ["iron_hide", k], block: 15 }).end();
      expect([next.block, next.foes]).toEqual([8, [200 - 7 * n("coupled", "hit")]]);
    });
  });

  it("Iron Hide: your Block doubled and there next turn, and gone the turn after; coupled, it never goes", () => {
    for (const [k, by, more] of [["iron_hide", 2, 0], ["iron_hide+", 3, 4]] as const) {
      const s = scene({ hand: [k], block: 10 }).play(k);
      const next = s.end();
      expect([s.block, next.block, next.end().block]).toEqual([10 * by, 10 * by, 0]);
      const hide = scene({ cars: [k], foes: [hits(3)], block: 10 }).end();
      expect([hide.block, hide.end().block]).toEqual([7 + more, 4 + 2 * more]);
    }
  });

  it("Holy Cow: a turn no hit does anything in; coupled, it goes in the place of the first that would get past your Block", () => {
    for (const [k, drawn, past] of [["holy_cow", 0, 20], ["holy_cow+", 2, 0]] as const) {
      const s = scene({ hand: [k], cars: ["brace"], foes: [bites(20), hits(20)] }).play(k);
      const next = s.end();
      expect([s.hand.length, next.health, next.train]).toEqual([drawn, 80, ["brace"]]);
      // The first hit takes 5 of the Block and no more; the second would get past what is left.
      const coupled = scene({ cars: ["headbutt", k], foes: [hits(5), hits(20), hits(20)], block: 9 }).end();
      expect([coupled.health, coupled.train]).toEqual([80 - Math.max(0, past - 4), ["headbutt"]]);
    }
  });

  // Holy Cow with a Spare Parts behind it, two carriages and nothing played, held seven of the game's twelve hard fights for ever.
  it("Holy Cow: whatever couples it again, it saves her once a fight", () => {
    for (const k of ["holy_cow", "holy_cow+"] as const) {
      const once = scene({ cars: [k, "spare_parts+"], foes: [hits(20)] }).end();
      expect([once.health, once.train]).toEqual([80, [k, "spare_parts+"]]);
      const twice = once.end();
      expect([twice.health < 80, twice.train]).toEqual([true, [k, "spare_parts+"]]);
    }
  });

  it("Cowlossus: a hit for every 2 health; coupled, they all go for it, and it stands till it has taken its number", () => {
    bothTiers("cowlossus", (k, n) => {
      expect(scene({ hand: [k] }).play(k).foes).toEqual([200 - 40]);
      const inAll = n("coupled", "while", 1);
      const s = scene({ cars: ["headbutt", k, "headbutt"], foes: [bites(9), bites(9, "front")] }).end();
      expect([s.train, s.health]).toEqual([["headbutt", k, "headbutt"], 80]);
      let now = s;
      for (let taken = 18; taken < inAll; taken += 18) now = now.end();
      expect(now.train).toEqual(["headbutt", null, "headbutt"]);
    });
  });

  // Regression: it said it isn't destroyed until it has taken 30 damage, and a hook, a fire and your own crane took it whole.
  it("Cowlossus: no hook, fire or card takes it off before that", () => {
    const hook = scene({ cars: ["headbutt", "cowlossus", "headbutt"], foes: [foe([[word("hook")]])] }).end();
    expect(hook.train).toEqual(["headbutt", "cowlossus", "headbutt"]);
    expect(scene({ cars: ["cowlossus"], alight: { 1: 1 } }).end().train).toEqual(["cowlossus"]);
    expect(scene({ cars: ["cowlossus"], hand: ["cut_loose"] }).play("cut_loose").train).toEqual(["cowlossus"]);
  });
});
