// Ash: Highballs, and the Cinders they drop into the ash pan (content/cards/ash.ts). Each card's two sides as they read, with # for every number.

import { describe, expect, it } from "vitest";
import { ASH_CARDS } from "../../content/cards/ash.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import type { Named } from "../helpers/card-fights.ts";
import { companyOf, end, order, playCard, ride } from "../helpers/card-fights.ts";
import { theCards } from "../helpers/cards.ts";
import { trainIn } from "../helpers/train-fixture.ts";

/** The most a hand holds. */
const FULL_HAND = 10;

describe("the Ash cards", () => {
  theCards(ASH_CARDS, {
    clinkers_rake: { says: "Play: Burn a Cinder to deal # damage and draw a card; without one, deal #. Couple for #: Burn a Cinder to deal # damage and generate # Heat." },
    ash_blanket: { says: "Play: Gain # Block, plus # for each Cinder you have. Couple: Gain # Block. Whenever a Cinder burns, gain # Block.", grows: [SCALE_COUNTS.cinders] },
    open_her_up: {
      says: "Play: Highball now. Couple: Activate the carriage behind and drop # Cinder into your ash pan.",
      plus: "Play: Highball now. It drops no Cinders. Couple: Activate the carriage behind twice and drop # Cinder into your ash pan.",
    },
    ash_hopper: {
      says: "Play: Burn every Cinder you have. Deal # damage for each; without one, deal #. Couple: Burn every Cinder you have. Deal # damage for each.",
      grows: [SCALE_COUNTS.cinders],
    },
    spark_shower: {
      says: "Play: Burn every Cinder you have. Deal # damage to every foe for each; without one, deal them #. Couple: Burn a Cinder to deal # damage to every foe.",
      grows: [SCALE_COUNTS.cinders],
    },
    blowdown: {
      says: "Play: Gain # energy, draw a card and drop # Cinder into your ash pan. Couple for #: Drop # Cinder into your ash pan and gain # energy.",
      plus: "Play: Gain # energy, draw a card and drop # Cinder into your ash pan. Couple for #: Drop # Cinder into your ash pan, gain # energy and draw a card.",
    },
    slag_shot: { says: "Play: Deal # damage and drop # Cinder into your ash pan. Couple: Deal # damage and drop # Cinder into your ash pan." },
    hot_hooves: { says: "Play: Deal # damage, plus # for each Cinder you have. Couple for #: Deal # damage, plus # for each Cinder burned this fight.", grows: [SCALE_COUNTS.cinders] },
    shake_the_grate: {
      says: "Play: Put # Cinders in your hand and generate # Heat. Couple for #: Whenever you draw a Cinder, draw a card.",
      plus: "Play: Put # Cinders in your hand and generate # Heat. Couple for #: Whenever you draw a Cinder, draw # cards.",
    },
    smoke_signals: {
      says: "Play: Burn every Cinder you have. Draw a card, plus # for each. Couple: Burn a Cinder to draw # cards.",
      grows: [SCALE_COUNTS.cinders],
    },
    burnt_ends: {
      says: "Play: Burn every Cinder you have. Gain # energy and # Block for each. Couple for #: The first two Cinders to burn each turn give you # energy each.",
      grows: [SCALE_COUNTS.cinders],
    },
    fire_drill: {
      says: "Play: Gain # Block. Put out every fire on your train. Couple: Alight carriages burn up a turn later.",
      plus: "Play: Gain # Block. Put out every fire on your train. Couple: Alight carriages burn up two turns later.",
    },
    slingshot: { says: "Play: Put # Cinders in your hand. This turn you can play Cinders for free. Each deals # damage. Couple: You can play Cinders for free. Each deals # damage.", grows: [SCALE_COUNTS.cinders] },
    ashes_to_ashes: { says: "Play: Put # Cinders in your hand, then burn all you have, each for # damage to every foe. Couple: Whenever a Cinder burns, deal # damage to every foe.", grows: [SCALE_COUNTS.cinders] },
    dead_ringers: {
      says: "Play: Couple # new Cinders behind your back carriage. Each does once what that carriage does. Couple: Each dead carriage does what the carriage ahead of it does.",
      plus: "Play: Couple # new Cinders behind your back carriage. Each does once what that carriage does. Couple: Each dead carriage does what the carriage ahead of it does, as if upgraded.",
    },
    till_the_cows_come_home: { says: "Play: Spend all your energy. Highball once, plus once for each energy spent. Couple: Your Highballs activate your train twice, not once.", plus: "Play: Spend all your energy. Highball once, plus once for each energy spent. Couple: Your Highballs activate your train three times, not once.", grows: [SCALE_COUNTS.energy] },
  });

  const BUTTS = ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt"] as const;
  /** The next draws: so many Cinders, then Headbutts. */
  const ashes = (n: number) => [...Array.from({ length: n }, () => "cinder" as const), ...BUTTS];

  it("Slag Shot: damage, and a Cinder in the ash pan, played or coupled", () => {
    const f = playCard(ride({ hand: ["slag_shot"], draw: ashes(0) }), 0, 1);
    expect([f.dealt, f.pan, end(f).cinders]).toEqual([13, 1, 0]);
    expect(playCard(ride({ hand: ["slag_shot+"] }), 0, 1)).toMatchObject({ dealt: 17, pan: 1 });
    expect(end(ride({ cars: ["slag_shot"] }))).toMatchObject({ dealt: 8, pan: 1 });
    expect(end(ride({ cars: ["slag_shot+"] }))).toMatchObject({ dealt: 11, pan: 1 });
  });

  it("Hot Hooves: damage for the Cinders in hand and in the pan; coupled, for those burned this fight", () => {
    const kicked = (card: Named, pan = 0) => playCard(ride({ hand: [card, "cinder", "cinder"], pan }), 0, 1);
    expect([kicked("hot_hooves").dealt, kicked("hot_hooves+").dealt, kicked("hot_hooves").cinders]).toEqual([4 + 2 * 4, 6 + 2 * 5, 2]);
    expect([kicked("hot_hooves", 3).dealt, kicked("hot_hooves+", 3).dealt, kicked("hot_hooves", 3).pan]).toEqual([4 + 5 * 4, 6 + 5 * 5, 3]);
    const after = (card: Named) => end(ride({ cars: [card], was: (t) => void (t.fight.count.burned = 3) })).dealt;
    expect([after("hot_hooves"), after("hot_hooves+")]).toEqual([3 + 6, 3 + 9]);
  });

  it("Hot Potato: two Cinders in hand and Heat; coupled, a card for each Cinder drawn, or two", () => {
    expect(playCard(ride({ hand: ["shake_the_grate"] }), 0)).toMatchObject({ cinders: 2, heat: 6 });
    expect(playCard(ride({ hand: ["shake_the_grate+"] }), 0)).toMatchObject({ cinders: 2, heat: 9 });
    expect(end(ride({ cars: ["shake_the_grate"], draw: ashes(2) }))).toMatchObject({ cards: 5 + 2, cinders: 2 });
    expect(end(ride({ cars: ["shake_the_grate+"], draw: ashes(2) }))).toMatchObject({ cards: 5 + 4, cinders: 2 });
  });

  it("Smoke Signals: every Cinder she has is cards, and one more; coupled, one Cinder is", () => {
    const sent = (card: Named) => playCard(ride({ hand: [card, "cinder", "cinder"], draw: ashes(0) }), 0);
    expect(sent("smoke_signals")).toMatchObject({ cards: 2 + 1, cinders: 0 });
    expect(sent("smoke_signals+")).toMatchObject({ cards: 4 + 1, cinders: 0 });
    expect(end(ride({ cars: ["smoke_signals"], draw: ashes(2) }))).toMatchObject({ cards: 5 - 1 + 2, cinders: 1 });
    expect(end(ride({ cars: ["smoke_signals+"], draw: ashes(2) }))).toMatchObject({ cards: 5 - 1 + 3, cinders: 1 });
    expect(end(ride({ cars: ["smoke_signals"], draw: ashes(0) })).cards).toBe(5);
  });

  it("Burnt Ends: every Cinder she has is energy and Block; coupled, the turn's first two Cinders to burn are energy", () => {
    const ended = (card: Named) => playCard(ride({ hand: [card, "cinder", "cinder"], energy: 1 }), 0);
    expect(ended("burnt_ends")).toMatchObject({ energy: 3, block: 12, cinders: 0 });
    expect(ended("burnt_ends+")).toMatchObject({ energy: 3, block: 18, cinders: 0 });
    for (const [card, energy] of [["burnt_ends", 5], ["burnt_ends+", 5]] as const) {
      expect(end(ride({ cars: [card, "ash_hopper"], draw: ashes(3) })).energy).toBe(energy);
      // Those that burn in the hand as the turn ends pay the next turn.
      expect(end(ride({ cars: [card], hand: ["cinder", "cinder", "cinder"], draw: ashes(0) })).energy).toBe(energy);
    }
  });

  it("Fire Drill: Block, and the fires out; coupled, a carriage about to burn up stays a turn, or two", () => {
    const drilled = (card: Named) => playCard(ride({ hand: [card], cars: ["headbutt", "brace"], alight: { 1: 1, 2: 2 } }), 0);
    expect([drilled("fire_drill").block, drilled("fire_drill+").block, trainIn(drilled("fire_drill").s).alight]).toEqual([8, 12, {}]);
    const laid = (card: Named) => end(ride({ hand: [card], cars: ["headbutt", "headbutt"], alight: { 1: 1 } }), "", { 0: 3 });
    for (const [card, left] of [["fire_drill", 1], ["fire_drill+", 2]] as const) {
      const f = laid(card);
      // Alight, the first Headbutt activates twice.
      expect([order(f).slice(0, 2), Object.values(trainIn(f.s).alight), f.dealt]).toEqual([[1, 2], [left], 3 * 2]);
    }
    expect(order(end(laid("fire_drill")))[0]).toBe(0);
  });

  it("Slingshot: two Cinders in hand, and Cinders to play; coupled, they can be played every turn, for nothing", () => {
    for (const [card, n] of [["slingshot", 7], ["slingshot+", 10]] as const) {
      const f = playCard(ride({ hand: [card, "cinder"], energy: 1 }), 0);
      expect([f.cinders, f.energy]).toEqual([3, 0]);
      expect(playCard(f, 1, 1)).toMatchObject({ dealt: n, cinders: 2, energy: 0 });
      expect(playCard(ride({ hand: ["cinder"], cars: [card], energy: 0 }), 0, 1)).toMatchObject({ dealt: n, cinders: 0 });
    }
  });

  it("Ashes to Ashes: three Cinders and every other she has burn at every foe; coupled, each that burns does", () => {
    const burned = (card: Named) => playCard(ride({ hand: [card, "cinder"], foes: 2 }), 0);
    expect(burned("ashes_to_ashes")).toMatchObject({ each: [4 * 5, 4 * 5], cinders: 0 });
    expect(burned("ashes_to_ashes+").each).toEqual([4 * 8, 4 * 8]);
    const pass = (card: Named) => end(ride({ cars: [card, "ash_hopper"], draw: ashes(2), foes: 2 })).each;
    expect([pass("ashes_to_ashes"), pass("ashes_to_ashes+")]).toEqual([[2 * (15 + 4), 2 * 4], [2 * (15 + 6), 2 * 6]]);
  });

  it("Till the Cows Come Home: a Highball, and one for each energy left; coupled, each Highball makes a pass more; better, two", () => {
    const cars = ["headbutt", "headbutt", "headbutt"] as const;
    const home = (card: Named) => playCard(ride({ hand: [card], cars, energy: 4 }), 0);
    expect([home("till_the_cows_come_home"), home("till_the_cows_come_home+")]).toMatchObject([{ dealt: 4 * 6, energy: 0 }, { dealt: 4 * 6, energy: 0 }]);
    for (const [card, more] of [["till_the_cows_come_home", 1], ["till_the_cows_come_home+", 2]] as const) {
      const f = ride({ cars: [...cars, card] });
      expect([end(f).dealt, end(f, ":hb").dealt]).toEqual([6, 6 + (1 + more) * 6]);
      // The second pass throws no more Cinders than the one would.
      expect(end(f, ":hb").pan).toBe(end(ride({ cars: [...cars, "brace"] }), ":hb").pan);
    }
  });

  it.each([
    ["slag_shot", ["headbutt"], ["ash_hopper"]],
    ["hot_hooves", ["clinkers_rake"], ["ash_hopper"]],
    ["shake_the_grate", ["blowdown"], ["ash_hopper"]],
    ["smoke_signals", ["ash_blanket"], ["ash_hopper"]],
    ["burnt_ends", ["slag_shot"], ["ash_hopper", "clinkers_rake"]],
    ["fire_drill", ["headbutt", "meltdown"], ["ash_hopper"]],
    ["slingshot", ["blowdown"], ["ash_blanket"]],
    ["ashes_to_ashes", ["ash_blanket"], ["spark_shower"]],
    ["till_the_cows_come_home", ["headbutt", "slag_shot"], ["ash_hopper"]],
  ] as const)("%s does what the page says it will in any company", (card, ahead, behind) => {
    for (const c of [card, `${card}+`] as const) companyOf(c, ahead, behind, { heat: 4, foes: 2, draw: ashes(2) });
  });
});
