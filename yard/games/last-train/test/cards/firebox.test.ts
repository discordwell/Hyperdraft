// Firebox: Heat made, held and spent (content/cards/firebox.ts). Each card's two sides as they read, with # for every number.

import { describe, expect, it } from "vitest";
import { FIREBOX_CARDS } from "../../content/cards/firebox.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import type { After } from "../helpers/card-fights.ts";
import { companyOf, end, playCard, ride } from "../helpers/card-fights.ts";
import { theCards } from "../helpers/cards.ts";
import { read } from "../helpers/train-fixture.ts";

describe("the Firebox's cards", () => {
  theCards(FIREBOX_CARDS, {
    coal_shovel: { says: "Play: Generate # Heat and draw a card. Couple: Generate # Heat." },
    steam_hammer: { says: "Play: Spend your Heat, up to #. Deal # damage, plus # for each. Couple: Spend # Heat to deal # damage.", grows: [SCALE_COUNTS.heat] },
    bellows: {
      says: "Play: Generate # Heat, plus what your train generated in the last pass. Couple: Generate # Heat; # if the carriage ahead generated Heat this pass.",
      plus: "Play: Generate # Heat, plus twice what your train generated in the last pass. Couple: Generate # Heat; # if the carriage ahead generated Heat this pass.",
      grows: [SCALE_COUNTS.heatAhead, SCALE_COUNTS.heatMade],
    },
    hot_box: { says: "Play: Generate # Heat and gain # Block. Couple: Generate # Heat. Gain # Block for each carriage that generated Heat this pass.", grows: [SCALE_COUNTS.heatMade] },
    scalding_jet: { says: "Play: Spend # Heat to deal # damage to every foe; without it, deal them #. Couple: Spend # Heat to deal # damage to every foe." },
    pressure_valve: { says: "Play: Spend # Heat to draw # cards and gain # energy. Couple for #: Spend # Heat to draw a card and gain # energy." },
    well_done: {
      says: "Play: Deal # damage. If the foe falls, gain # energy and draw a card. Couple: Generate # Heat. If you have # Heat or more, spend it all and deal # damage for each.",
      grows: [SCALE_COUNTS.heat],
    },
    firebox_blast: { says: "Play: Spend all your Heat. Deal # damage for each. Couple: Spend half your Heat. Deal # damage for each.", grows: [SCALE_COUNTS.heat] },
    stokers_pride: {
      says: "Play: Every carriage that generated Heat in the last pass activates. Couple: Generate # Heat. Your carriages generate twice as much Heat.",
      plus: "Play: Every carriage that generated Heat in the last pass activates twice. Couple: Generate # Heat. Your carriages generate three times as much Heat.",
    },
    runaway_boiler: {
      says: "Play or couple: Double your Heat. Take # damage for every # Heat remaining at end of turn.",
      plus: "Play or couple: Triple your Heat. Take # damage for every # Heat remaining at end of turn.",
      grows: [SCALE_COUNTS.heat],
    },
    handful_of_coal: { says: "Play: Generate # Heat. Draw # more card next turn. Couple for #: Generate # Heat for every other carriage that generated Heat this pass.", grows: [SCALE_COUNTS.heatMade] },
    branding_iron: { says: "Play: Deal # damage and generate # Heat. Couple: Deal # damage. Each time the carriage ahead hits a foe, generate # Heat.", grows: [SCALE_COUNTS.hits] },
    steam_curtain: { says: "Play: Gain # Block; # if you've spent Heat this turn. Couple: Whenever you spend Heat, gain # Block.", grows: [SCALE_COUNTS.spent] },
    condenser: {
      says: "Play: Gain back all the Heat you've spent this turn. Couple for #: Whenever you spend Heat, half of it comes back, rounded up.",
      plus: "Play: Gain back twice the Heat you've spent this turn. Couple for #: Whenever you spend Heat, two thirds of it comes back, rounded up.",
      grows: [SCALE_COUNTS.spent],
    },
    slow_roast: { says: "Play: Deal # damage for each Heat generated this turn. Couple: Generate # Heat. Deal # damage for each Heat your train generated this pass.", grows: [SCALE_COUNTS.heatMade] },
    steam_whistle: {
      says: "Play: Spend # Heat to Rattle every foe for # turns and draw # cards; without it, Rattle them for # turn. Couple: Spend # Heat to Rattle every foe for # turn.",
    },
    meltdown: {
      says: "Play: Spend all your Heat. Each deals # damage to every foe. Couple: Generate # Heat. When it's destroyed, spend all your Heat, each for # damage to every foe.",
      grows: [SCALE_COUNTS.heat],
    },
    blast_pipe: { says: "Play: Generate # Heat for each loaded carriage. Couple: Generate # Heat, plus # for each time it has activated this fight.", grows: [SCALE_COUNTS.cars] },
  });

  /** The turns each foe is Rattled for. */
  const rattled = (a: After): number[] => read(a.s, a.game).enc.enemies.map((e) => (e.statuses as Readonly<Record<string, number>>)["shaken"] ?? 0);

  it("Handful of Coal: Heat now and a card more next turn; coupled, Heat for each of the others that made some", () => {
    const [f, plus] = [playCard(ride({ hand: ["handful_of_coal"] }), 0), playCard(ride({ hand: ["handful_of_coal+"] }), 0)];
    expect([f.heat, f.cards, end(f).cards]).toEqual([2, 0, 6]);
    expect([plus.heat, end(plus).cards]).toEqual([4, 6]);
    expect(end(ride({ cars: ["coal_shovel", "headbutt", "coal_shovel", "handful_of_coal"] })).heat).toBe(3 + 3 + 2 * 1);
    expect(end(ride({ cars: ["coal_shovel", "headbutt", "coal_shovel", "handful_of_coal+"] })).heat).toBe(3 + 3 + 2 * 2);
    expect(end(ride({ cars: ["handful_of_coal", "coal_shovel"] })).heat).toBe(3);
  });

  it("Branding Iron: damage and Heat; coupled, damage, and Heat for each hit of the carriage ahead, one for each foe it reaches", () => {
    expect(playCard(ride({ hand: ["branding_iron"] }), 0, 1)).toMatchObject({ dealt: 7, heat: 2 });
    expect(playCard(ride({ hand: ["branding_iron+"] }), 0, 1)).toMatchObject({ dealt: 9, heat: 3 });
    expect(end(ride({ cars: ["buckshot", "branding_iron"] })).heat).toBe(3);
    expect(end(ride({ cars: ["buckshot", "branding_iron+"] })).heat).toBe(6);
    expect(end(ride({ cars: ["scalding_jet", "branding_iron"], heat: 2, foes: 3 })).heat).toBe(3);
    // Another carriage's hits are none of its own, and nor is the one it makes itself.
    expect(end(ride({ cars: ["buckshot", "brace", "branding_iron"] })).heat).toBe(0);
  });

  it("Steam Curtain: Block, twice as much once Heat was spent; coupled, Block each time Heat is", () => {
    for (const [card, cold, hot] of [["steam_curtain", 8, 16], ["steam_curtain+", 11, 22]] as const) {
      const f = ride({ hand: [card, "steam_hammer"], heat: 2 });
      expect(playCard(f, 0).block).toBe(cold);
      expect(playCard(playCard(f, 1, 1), 0).block).toBe(hot);
    }
    expect(end(ride({ cars: ["steam_curtain", "steam_hammer", "steam_hammer"], heat: 4 }))).toMatchObject({ block: 8, dealt: 32 });
    expect(end(ride({ cars: ["steam_hammer", "steam_hammer", "steam_curtain+"], heat: 2 }))).toMatchObject({ block: 6, dealt: 16 });
  });

  it("Condenser: the Heat spent this turn is back, or twice it; coupled, a share of each spending is, rounded up", () => {
    const blasted = (card: "condenser" | "condenser+") => playCard(playCard(ride({ hand: ["firebox_blast", card], heat: 10 }), 0, 1), 1).heat;
    expect([blasted("condenser"), blasted("condenser+")]).toEqual([10, 20]);
    // 3 Heat for two Steam Hammers: what comes back from the first pays the second.
    expect(end(ride({ cars: ["condenser", "steam_hammer", "steam_hammer"], heat: 3 }))).toMatchObject({ dealt: 32, heat: 1 });
    expect(end(ride({ cars: ["condenser+", "steam_hammer", "steam_hammer"], heat: 3 }))).toMatchObject({ dealt: 32, heat: 3 });
  });

  it("Slow Roast: damage for the Heat generated this turn; coupled, Heat of its own and damage for the Heat of this pass; the Heat stays", () => {
    const roasted = (card: "slow_roast" | "slow_roast+") => playCard(playCard(ride({ hand: ["coal_shovel", card], heat: 7 }), 0), 1, 1);
    expect(roasted("slow_roast")).toMatchObject({ dealt: 15, heat: 12 });
    expect(roasted("slow_roast+")).toMatchObject({ dealt: 20, heat: 12 });
    expect(end(ride({ cars: ["coal_shovel", "coal_shovel", "slow_roast"], heat: 7 }))).toMatchObject({ dealt: 16, heat: 15 });
    expect(end(ride({ cars: ["coal_shovel", "coal_shovel", "slow_roast+"], heat: 7 }))).toMatchObject({ dealt: 24, heat: 15 });
    // By itself it hits for its own.
    expect(end(ride({ cars: ["slow_roast"] }))).toMatchObject({ dealt: 4, heat: 2 });
  });

  it("Steam Whistle: every foe Rattled, for longer and with two cards where there is Heat for it; coupled, each pass for a little Heat", () => {
    const blown = (card: "steam_whistle" | "steam_whistle+", heat: number) => playCard(ride({ hand: [card], heat, foes: 2 }), 0);
    expect([rattled(blown("steam_whistle", 3)), blown("steam_whistle", 3).cards, blown("steam_whistle", 3).heat]).toEqual([[2, 2], 2, 0]);
    expect([rattled(blown("steam_whistle", 2)), blown("steam_whistle", 2).cards, blown("steam_whistle", 2).heat]).toEqual([[1, 1], 0, 2]);
    expect([rattled(blown("steam_whistle+", 3)), rattled(blown("steam_whistle+", 2))]).toEqual([[3, 3], [1, 1]]);
    const pass = (card: "steam_whistle" | "steam_whistle+", heat: number) => end(ride({ cars: [card], heat, foes: 2 }));
    expect([rattled(pass("steam_whistle", 2)), pass("steam_whistle", 2).heat, rattled(pass("steam_whistle", 1))]).toEqual([[1, 1], 0, [0, 0]]);
    expect([rattled(pass("steam_whistle+", 1)), pass("steam_whistle+", 1).heat]).toEqual([[1, 1], 0]);
  });

  it("Meltdown: every Heat a hit on every foe; coupled, Heat each pass, and the same as it is destroyed", () => {
    const melted = (card: "meltdown" | "meltdown+") => playCard(ride({ hand: [card], cars: ["headbutt", "brace"], heat: 10, foes: 2 }), 0);
    expect(melted("meltdown")).toMatchObject({ each: [40, 40], heat: 0 });
    expect(melted("meltdown+").each).toEqual([60, 60]);
    // It burns up as the turn ends: 3 to every foe, as any carriage that does.
    const burnt = (card: "meltdown" | "meltdown+") => end(ride({ cars: ["brace", card], alight: { 2: 1 }, heat: 10, foes: 2 }));
    expect(burnt("meltdown")).toMatchObject({ each: [43, 43], heat: 0 });
    expect(burnt("meltdown+").each).toEqual([63, 63]);
    expect(end(ride({ cars: ["meltdown"], heat: 10 }))).toMatchObject({ dealt: 0, heat: 12 });
    expect(end(ride({ cars: ["meltdown+"], heat: 10 }))).toMatchObject({ dealt: 0, heat: 13 });
  });

  it("Well Done: a big hit, more for the kill; coupled, Heat, and all of it as damage once there is enough", () => {
    expect(end(ride({ cars: ["well_done"], heat: 5 }))).toMatchObject({ dealt: 0, heat: 7 });
    expect(end(ride({ cars: ["well_done"], heat: 6 }))).toMatchObject({ dealt: 8 * 5, heat: 0 });
    expect(end(ride({ cars: ["well_done+"], heat: 6 }))).toMatchObject({ dealt: 8 * 7, heat: 0 });
  });

  it("Stoker's Pride: the carriages that made Heat again; coupled, Heat of its own, twice as much as the rest is", () => {
    expect(end(ride({ cars: ["stokers_pride"] })).heat).toBe(2 * 2);
    expect(end(ride({ cars: ["stokers_pride+", "coal_shovel"] })).heat).toBe(3 * (2 + 3));
  });

  it("Blast Pipe: Heat for each carriage; coupled, more each time it activates, for as long as the fight lasts", () => {
    const cars = ["headbutt", "brace", "brace"] as const;
    expect([playCard(ride({ hand: ["blast_pipe"], cars }), 0).heat, playCard(ride({ hand: ["blast_pipe+"], cars }), 0).heat]).toEqual([6, 9]);
    const grown = (card: "blast_pipe" | "blast_pipe+") => {
      const one = end(ride({ cars: [card] }));
      return [one.heat, end(one).heat, end(one, ":hb").heat];
    };
    expect([grown("blast_pipe"), grown("blast_pipe+")]).toEqual([[3, 3 + 4, 3 + 4 + 5], [4, 4 + 6, 4 + 6 + 8]]);
  });

  it.each([
    ["blast_pipe", ["coal_shovel"], ["steam_hammer", "double_shift"]],
    ["well_done", ["coal_shovel"], ["steam_hammer"]],
    ["stokers_pride", ["coal_shovel"], ["slow_roast"]],
    ["handful_of_coal", ["coal_shovel", "hot_box"], ["steam_hammer"]],
    ["branding_iron", ["buckshot"], ["steam_hammer"]],
    ["steam_curtain", ["coal_shovel"], ["steam_hammer", "scalding_jet"]],
    ["condenser", ["coal_shovel"], ["steam_hammer", "steam_hammer"]],
    ["slow_roast", ["coal_shovel", "bellows"], ["steam_hammer"]],
    ["steam_whistle", ["coal_shovel"], ["steam_hammer"]],
    ["meltdown", ["coal_shovel", "runaway_boiler"], ["steam_hammer"]],
  ] as const)("%s does what the page says it will in any company", (card, ahead, behind) => {
    for (const c of [card, `${card}+`] as const) companyOf(c, ahead, behind, { heat: 4, foes: 2 });
  });
});
