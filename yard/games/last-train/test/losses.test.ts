// What goes off the train, and what comes back: each a carriage, a card or some health that was lost, or found again, where
// it should not have been.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { word } from "../content/foes/rows.ts";
import { game as pack } from "../content/index.ts";
import { BOTTLE_KEYS, bottle, card, fight } from "../content/keys.ts";
import { fightStart, trainOf } from "../players/record.ts";
import { encOf, playsAsSaid } from "./helpers/ahead.ts";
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
});

// Found by the random trains, 24 December: it coupled his bottles, and one that burned up there was promised back and never came.
it("All Change! leaves Doctor Sulfur's bottles in the hand, and couples the rest", () => {
  let s: GameState = fightStart(pack, { caseId: fight("a1_show"), deck: Array.from({ length: 20 }, () => ({ card: card("all_change"), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const bottles: readonly string[] = BOTTLE_KEYS.map((k) => bottle(k));
  const [hand, train] = [(x: GameState) => encOf(x)!.piles.hand.map((h) => x.run.deck[h.uid]!.card as string), (x: GameState) => Object.values(trainOf(x)!.cars).map((c) => x.run.deck[c as never]!["card"] as string)];
  const had = hand(s).filter((c) => bottles.includes(c));
  s = playsAsSaid(pack, s, `play:${encOf(s)!.piles.hand.find((h) => s.run.deck[h.uid]!.card === card("all_change"))!.uid}`);
  expect([had.length > 0, hand(s), train(s)]).toEqual([true, had, Array.from({ length: 4 }, () => card("all_change"))]);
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
