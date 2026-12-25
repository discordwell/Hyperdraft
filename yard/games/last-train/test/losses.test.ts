// What goes off the train, and what comes back: each a carriage, a card or some health that was lost, or found again, where
// it should not have been.

import { describe, expect, it } from "vitest";
import { legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { word } from "../content/foes/rows.ts";
import { game as pack } from "../content/index.ts";
import { fightTrain } from "./helpers/chart-walk.ts";
import { between, inFight } from "./helpers/road-stops.ts";
import type { Held, Setting } from "./helpers/scene.ts";
import { bites, foe, scene } from "./helpers/scene.ts";

const COWLOSSUS: Setting = { cars: ["headbutt", "cowlossus"] };

// 23 December, a look on Hard: a hook, a fire and her own crane took it whole, and the Devil's reach never moved it.
describe("Cowlossus isn't destroyed until it has taken its number", () => {
  it.each(["pull", "kick", "tip", "cut"] as const)("a foe's %s wears it down, and then takes it", (ev) => {
    const aboard = ev === "kick" || ev === "tip" ? { 2: 0 } : {};
    // The saw is for a train that Highballs.
    const turns = [1, 2, 3, 4].reduce((all) => [...all, all.at(-1)!.change({ energy: 9 }).end({ lever: ev === "cut" ? "highball" : "end" })], [scene({ ...COWLOSSUS, foes: [foe([[word(ev, 40)]])], aboard })]);
    expect(turns.map((s) => s.train.includes("cowlossus"))).toEqual(turns.map((_, i) => i < 2));
  });

  it("nor by a hook, a fire or a card of her own", () => {
    expect(scene({ ...COWLOSSUS, foes: [foe([[word("hook:rear")]])] }).end().train).toContain("cowlossus");
    expect(scene({ ...COWLOSSUS, alight: { 2: 1 } }).end().train).toContain("cowlossus");
    expect(scene({ ...COWLOSSUS, hand: ["cut_loose"] }).play("cut_loose").train).toContain("cowlossus");
  });
});

describe("what brings a card back finds it wherever it lies", () => {
  // A cold reader, 23 December: shuffled into the draw pile in between, the card stayed there.
  it("Ghost Car: your last wrecks couple again", () => {
    const wrecked = scene({ hand: ["udder_destruction", "round_trip", "ghost_car"], cars: ["coal_shovel", "headbutt"] }).play("udder_destruction");
    expect([...wrecked.play("round_trip").play("ghost_car").train].sort()).toEqual(["coal_shovel", "headbutt"]);
  });
  it("Return Ticket: the cards played the turn before", () => {
    // The next hand comes from the top of the draw pile, and what was shuffled in lies under it.
    const s = scene({ cars: ["return_ticket"], hand: ["steam_hammer", "round_trip"], heat: 9 }).play("steam_hammer").play("round_trip");
    expect(s.discard).toEqual(["round_trip"]);
    expect(s.end().hand).toEqual(expect.arrayContaining(["steam_hammer", "round_trip"]));
  });
  // 25 December, a stranger: the fire's sign said a Ghost Car's card would be in the hand, and it stood on the train.
  it.each(["headbutt", "twice_cooked"] as const)("a Ghost Car that burns up couples again, and is said to be in no hand, before a %s", (behind) => {
    const s = scene({ cars: ["ghost_car", behind], alight: { 1: 1 } }).end();
    expect([s.train.map((k) => k?.replace("+", "")), s.hand.includes("ghost_car"), s.said!.fire!.gone.map((g) => g.back)]).toEqual([["ghost_car", behind], false, [false]]);
  });
});

// 24 December, random trains: it coupled his bottles, and one that burned up there was promised back and never came.
it("All Change! leaves Doctor Sulfur's bottles in the hand, and couples the rest", () => {
  // He gives the first as the turn ends.
  const s = scene({ foes: "a1_show", draw: ["all_change", "brace", "brace"] }).end();
  const bottles = s.hand.filter((k) => !["all_change", "brace"].includes(k));
  const after = s.play("all_change");
  expect([bottles.length > 0, after.hand, after.train]).toEqual([true, bottles, s.hand.filter((k) => k === "brace")]);
});

// 24 December: a boxcar's place stayed when the boxcar went, and a train of five could hold a sixth card.
it("the place of a boxcar that is destroyed is no place for a card: five carriages stay five", () => {
  let s = inFight(between({ fittings: ["long_siding"], train: { flatcars: 5 } }), "a1_heelers");
  const places = [1, 2, 3].map(() => {
    const most = Math.max(...legalActions(pack, s).flatMap((l) => /^endTurn:\d+@(\d+)$/.exec(l.key)?.[1] ?? []).map(Number));
    const r = step(pack, s, legalAction(pack, s, "endTurn:")!.action);
    if (r.ok) s = r.state;
    return most;
  });
  expect([places, fightTrain(s).flatcars]).toEqual([[5, 5, 5], 5]);
});

// Lost after the fight is won, health is lost for the next one too.
it("no health is lost to a hit once what the carriage does as it goes has felled the last foe", () => {
  const s = scene({ cars: ["powder_car"], foes: [bites(30, "rear", 18)] });
  const won = s.end();
  expect([won.s.screen.screen, won.health]).toEqual(["reward", s.health]);
});

// What a pass remembers of a carriage was kept by its place, and a Coupling Rod gave it to the next one there.
it("Bellows reads the Heat of the carriage now ahead of it, and not of the one that stood there", () => {
  const heat = (hand: readonly Held[]): number => {
    const s = hand.reduce((now, k) => now.play(k), scene({ cars: ["coal_shovel", "bellows", "brace"], hand: ["open_her_up", "overtime", ...hand] }).play("open_her_up"));
    return s.play("overtime").heat - s.heat;
  };
  // The front two activate again: the Shovel (3 Heat) and Bellows, or, the ends changed, the Brace and Bellows.
  expect(heat([])).toBeGreaterThan(heat(["coupling_rod"]) + 3);
});
