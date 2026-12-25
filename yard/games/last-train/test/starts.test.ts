// The fights the game opens by themselves (content/starts.ts): the Slag Run, the three cards of Milk It's and those of You're
// Hired's, their state made with no client.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { caseDef, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { card, fight } from "../content/keys.ts";
import { STARTS, startState } from "../content/starts.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { TRAIN, at } from "../mechanics/types.ts";
import { fightTrain, take, walkTo, winFight } from "./helpers/chart-walk.ts";

const kindOf = (s: GameState, uid: number): string => s.run.deck[uid as never]!.card;
const enc = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`no fight on ${s.screen.screen}`);
  return s.screen.enc;
};
const start = (difficulty: Difficulty = "regular", runSeed = 7): GameState => startState(game, "slag", runSeed, difficulty);

describe("the Slag Run, opened by itself", () => {
  it("opens on turn 1 against two Ladles, with four of the nine new cards coupled and the other five to draw", () => {
    const s = start();
    expect([s.run.act, enc(s).caseId, enc(s).turn, caseDef(game.content, enc(s).caseId).name]).toEqual([2, fight("a2_slag"), 1, "The Slag Run"]);
    const train = fightTrain(s);
    expect([1, 2, 3, 4].map((f) => kindOf(s, train.cars[at(f)]!))).toEqual(["cowhand", "buckshot", "powder_car", "kerosene"]);
    expect([train.flatcars, Object.keys(train.cars).length]).toEqual([6, 4]);
    expect(enc(s).piles.hand.map((h) => kindOf(s, h.uid))).toEqual(STARTS.slag.hand);
    const held = new Set(Object.values(s.run.deck).map((c) => c.card));
    const nine: readonly CardKey[] = ["well_done", "trip_hammer", "kitchen_car", "ash_blanket", "cow_tipping", "powder_car", "kerosene", "cowhand", "buckshot"];
    expect(nine.filter((k) => !held.has(card(k)))).toEqual([]);
  });

  it("runs its first pass with the four: a cow aboard the Cowhand, the Powder Car alight, and the foes hit", () => {
    const s = start();
    const train = fightTrain(s);
    const uid = (f: number): string => String(train.cars[at(f)]!);
    expect([train.cows[uid(1)], train.alight[uid(3)], train.alight[uid(1)]]).toEqual([1, 2, undefined]);
    // Cowhand's 2 and Buckshot's three 1s, each with its cow, all on the weakest foe.
    expect(enc(s).enemies.map((e) => e.maxHp - e.hp)).toEqual([8, 0]);
  });

  it("shows two carriages aimed at, the one that hits hardest and the front one, and the foes set them alight for one more turn end", () => {
    const s = start();
    const train = fightTrain(s);
    const front = train.cars[at(1)]!;
    const best = train.cars[at(2)]!;
    const r = step(game, s, { t: "endTurn", payload: "" }, { events: false });
    if (!r.ok) throw new Error("the turn did not end");
    const after = fightTrain(r.state);
    expect([after.alight[String(front)], after.alight[String(best)]]).toEqual([1, 1]);
  });

  it("is the same on the same seed, draws on differently on another, and plays the same cards against harder foes on Hard", () => {
    expect(start()).toEqual(start());
    const next = (s: GameState): readonly number[] => enc(s).piles.unseen;
    expect(next(start("regular", 7))).not.toEqual(next(start("regular", 8)));
    for (const difficulty of ["regular", "hard"] as const) expect(observe(game, start(difficulty)).legal.length).toBeGreaterThan(1);
    const health = (difficulty: "regular" | "hard"): number => enc(start(difficulty)).enemies.reduce((n, e) => n + e.maxHp, 0);
    expect(health("hard")).toBeGreaterThan(health("regular"));
    expect(Object.values(start("hard").run.deck)).toEqual(Object.values(start("regular").run.deck));
  });

  // Regression: the page after it said a run starts with three bare carriages. Buck's Pick-up comes before the first
  // fight, so a player's first train has four.
  it("says after it how many carriages a new run has", () => {
    const words = ["no", "one", "two", "three", "four", "five", "six"];
    const said = (story.strings ?? []).find((t) => t.path === "start/slag/run")!.text;
    expect(said).toContain(`A run starts with ${words[(newRun(game, { seed: seed(7), difficulty: "regular" }).run.mech![TRAIN] as unknown as TrainRun).flatcars]} bare carriages`);
  });

  it("goes on up Act 2's line once it is won", () => {
    const won = winFight(start()).state;
    expect(won.run.closed).toEqual([fight("a2_slag")]);
    const second = won.run.map!.stops.find((x) => x.row === 1)!;
    const on = walkTo(won, second.id).state;
    expect([on.run.act, on.run.map!.taken.length]).toEqual([2, 2]);
  });
});

describe("Twice Cooked, All Change! and Carry On, opened by themselves", () => {
  const cook = (): GameState => startState(game, "cook", 7);

  it("opens on turn 1 with the first two in the hand, and Carry On coupled by its own rule with the card on top", () => {
    const s = cook();
    expect([s.run.act, enc(s).caseId, enc(s).turn]).toEqual([2, fight("a2_slag"), 1]);
    const hand = enc(s).piles.hand.map((h) => kindOf(s, h.uid));
    expect([...hand].sort()).toEqual(["all_change", "brace", "headbutt", "trip_hammer", "twice_cooked"]);
    const { cars } = enc(s).mech![TRAIN] as unknown as TrainState;
    expect([1, 2, 3, 4, 5, 6, 7].map((f) => (cars[String(f)] === undefined ? null : kindOf(s, cars[String(f)]!)))).toEqual(["dead_mans_switch", "buckshot", "twice_cooked", "cowhand", "carry_on", "headbutt", null]);
  });

  it("has the carriages the Ladles set alight back in the hand of turn 3, upgraded", () => {
    const s = take(take(cook(), "endTurn:").state, "endTurn:").state;
    const back = enc(s).piles.hand.filter((h) => s.run.deck[h.uid]!.tier > 0).map((h) => kindOf(s, h.uid));
    expect(back).toHaveLength(2);
  });
});

describe("Milk It, Moove Over and Go Down Swinging, opened by themselves", () => {
  const milk = (runSeed = 7): GameState => startState(game, "milk", runSeed);

  it("opens on turn 1 with all three in the hand, and Go Down Swinging coupled too", () => {
    const s = milk();
    expect([s.run.act, enc(s).caseId, enc(s).turn]).toEqual([2, fight("a2_committee"), 1]);
    expect(enc(s).piles.hand.map((h) => kindOf(s, h.uid))).toEqual(STARTS.milk.hand);
    expect(STARTS.milk.hand).toEqual(expect.arrayContaining(["milk_it", "moove_over", "go_down_swinging"]));
    expect(STARTS.milk.coupled).toContain("go_down_swinging");
  });

  // The Committee Man destroys the front carriage in his turn: Buffalo Wings hits every foe as it goes.
  it("does the front carriage's Play line as the foes destroy it", () => {
    const s = milk();
    const front = fightTrain(s).cars[at(1)]!;
    const r = take(s, "endTurn:");
    expect(r.events.flatMap((e) => (e.e === "mech" && e.ev === "line" ? [e.about?.card] : []))).toEqual([front]);
    expect(fightTrain(r.state).cars[at(1)]).toBeUndefined();
  });
});

describe("You're Hired, Déjà Moo and Look, No Hooves, opened by themselves", () => {
  it("opens on turn 1 with all three in the hand, and a foe about to hit that the first of them fells: he rides along", () => {
    const s = startState(game, "hired", 7);
    expect([s.run.act, enc(s).caseId, enc(s).turn]).toEqual([2, fight("a2_repo"), 1]);
    const hand = enc(s).piles.hand.map((h) => kindOf(s, h.uid));
    expect(hand).toEqual(STARTS.hired.hand);
    expect(hand).toEqual(expect.arrayContaining(["youre_hired", "deja_moo", "look_no_hooves"]));
    const [bailiff] = enc(s).enemies;
    const r = step(game, s, { t: "play", card: enc(s).piles.hand[0]!.uid, target: bailiff!.uid }, { events: false });
    if (!r.ok) throw new Error("the card is not played");
    expect(enc(r.state).enemies.map((e) => e.uid)).not.toContain(bailiff!.uid);
    expect(kindOf(r.state, fightTrain(r.state).cars[at(5)]!)).toBe("hired_hand");
  });
});

describe("Dead Ringers and Cowpower, opened by themselves", () => {
  it("opens on turn 1 with both in the hand and Heat for the Steam Hammer, and has the energy to play one Dead Ringers, lay the other and play Cowpower", () => {
    let s = startState(game, "ringers", 7);
    expect([s.run.act, enc(s).caseId, enc(s).turn]).toEqual([2, fight("a2_gang"), 1]);
    const { hand } = enc(s).piles;
    expect(hand.map((h) => kindOf(s, h.uid))).toEqual(STARTS.ringers.hand);
    const hp = enc(s).enemies[0]!.hp;
    s = take(s, `play:${hand[0]!.uid}`).state;
    expect([hp - enc(s).enemies[0]!.hp, Object.keys(fightTrain(s).cars)]).toEqual([6, ["1", "2", "3", "4", "5", "6"]]);
    const heat = fightTrain(s).heat;
    s = take(s, `play:${hand[2]!.uid}`).state;
    expect(fightTrain(s).heat - heat).toBe(3 + 4);
    s = take(s, `endTurn:${hand[1]!.uid}@7`).state;
    expect(Object.values(fightTrain(s).cars).map((uid) => kindOf(s, uid))).toContain("dead_ringers");
  });
});
