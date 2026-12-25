// How Perkin Loy fights is drawn, a way for each run, and every way ends in the same place: on the floor, spared or not.
// Card for card: what Loy does at the end of a turn is counted off the cards she played in it, and stands over Loy's head from the
// first of them on.
// Her squire: a card that comes back to her hand sells Shell for energy, and on turn five Loy has all of it on and hits her with it.

import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { createLog, dealtAct, gainFavor, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { LEFT } from "../content/story.ts";
import { LOYS } from "../mechanics/beasts/loy.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** The fight, with these cards in her hand and energy for all of them. */
function facing(fight: string, hand: string, { flags = [], jars = [], of = game }: { readonly flags?: readonly string[]; readonly jars?: readonly string[]; readonly of?: typeof game } = {}): GameState {
  const state = newRun(of, { seed: seed(5), difficulty: "regular", relics: [], deck: hand.split(" ").map((card) => ({ card, upgraded: false })) } as never);
  Object.assign(state.run, { act: 3, hp: 900, maxHp: 900, flags: [...flags] });
  const sim = { game: of, state, log: createLog(false) };
  for (const jar of jars) gainFavor(sim, jar as never);
  startEncounter(sim, { caseId: fight as never, soured: false, street: null });
  enc(state).player.energy = 20;
  return state;
}
const does = (state: GameState, key: (k: string) => boolean): GameState => {
  const found = legalActions(game, state).find((l) => key(l.key as string));
  if (found === undefined) throw new Error("it cannot be done");
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
};
const plays = (state: GameState, card: string): GameState => {
  const uid = enc(state).piles.hand.find((h) => (state.run.deck[h.uid]?.card as string) === card)?.uid;
  return does(state, (k) => k.startsWith(`play:${uid}`));
};
const moults = (state: GameState): GameState => does(state, (k) => k.startsWith("mech:") && k.includes("moult"));
const ends = (state: GameState): GameState => does(state, (k) => k.startsWith("endTurn"));
/** Every blow that comes at her as she ends the turn now, in its turn. */
function blows(state: GameState): readonly number[] {
  const found = legalActions(game, state).find((l) => l.action.t === "endTurn")!, done = step(game, state, found.action), out: number[] = [];
  const walk = (entries: readonly LogEntry[]): void => { for (const x of entries) if ("block" in x) walk(x.children); else if (x.e === "hit" && x.target.unit === "player") out.push(x.amount); };
  if (done.ok) walk(done.events);
  return out;
}
/** What stands over Loy's head: how hard, how often, and the Shell. */
function over(state: GameState): string {
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("no fight");
  return screen.enemies[0]!.intent!.parts.map((p) => (p.part === "hit" ? `${p.perHit} x${p.hits}` : p.part === "mech" ? `${p.ev} ${p.n}` : p.part)).join(", ");
}

describe("the way Loy fights", () => {
  it("is drawn by the run, and the map names it from the act's first step", () => {
    const acts = game.content.acts.find((a) => a.act === 3)!, drawn = new Set<string>();
    for (let n = 1; n <= 60; n++) {
      const { run } = newRun(game, { seed: seed(n), difficulty: "hard" });
      drawn.add(dealtAct(acts, run).boss.fallback as string);
    }
    expect([...drawn].sort()).toEqual([...LOYS].sort());
    expect(new Set(LOYS.map((id) => game.content.cases[id as never]!.name)).size).toBe(LOYS.length);
  });
  it.each(LOYS.filter((id) => id !== "a3_loy"))("ends on the floor, and she spares Loy or does not: %s", (fight) => {
    const first = facing(fight, "cut cut cut cut cut");
    enc(first).enemies[0]!.hp = 1;
    const down = plays(ends(first), "cut");
    expect(enc(down).enemies.map((e) => e.enemy)).toEqual(["loy"]);
    expect(plays(down, "cut").run.flags).toContain(LEFT.dead);
    const gone = ends(ends(down));
    expect(gone.run.flags).toContain(LEFT.alive);
    expect(gone.run.flags).not.toContain(LEFT.dead);
  });
});

describe("card for card", () => {
  const begins = (hand = "cut cut plate plate cut", jars: readonly string[] = []): GameState => facing("a3_loy_you", hand, { jars });
  /** One hit of Loy's, and the Shell for one card: the numbers are the game's to change. */
  const HIT = Number(/^(\d+) x2, dons 0$/.exec(over(begins()))![1]), SHELL = Number(/dons (\d+)$/.exec(over(plays(begins(), "plate")))![1]);
  it("Loy hits once more for each attack and puts on Shell for each other card, and it is told after each", () => {
    let state = begins();
    const told = [over(state)];
    for (const card of ["cut", "plate", "cut", "plate", "cut"]) told.push(over((state = plays(state, card))));
    expect(told).toEqual([`${HIT} x2, dons 0`, `${HIT} x3, dons 0`, `${HIT} x3, dons ${SHELL}`, `${HIT} x4, dons ${SHELL}`, `${HIT} x4, dons ${2 * SHELL}`, `${HIT} x5, dons ${2 * SHELL}`]);
    expect(blows(state)).toEqual([HIT, HIT, HIT, HIT, HIT]);
    const next = ends(state);
    expect(enc(next).enemies[0]!.block).toBe(2 * SHELL);
    expect(over(next)).toMatch(/ x2, dons 0$/);
  });
  it("no hit takes Loy below the next third of Loy's health in one turn", () => {
    const state = begins("cut cut cut cut cut"), loy = enc(state).enemies[0]!, thirds = [2, 1].map((k) => Math.ceil((loy.maxHp * k) / 3));
    loy.hp = thirds[0]! + 1;
    const next = ends(plays(plays(state, "cut"), "cut"));
    expect(enc(next).enemies[0]!.hp).toBe(thirds[0]);
    enc(next).player.energy = 20;
    expect(enc(plays(next, "cut")).enemies[0]!.hp).toBeLessThan(thirds[0]!);
  });
  it("Loy hits twice if she plays nothing", () => expect(blows(begins())).toEqual([HIT, HIT]));
  it("Loy moults as she does: all the Shell off at once, for 1 Might for every 5 of it", () => {
    const state = begins();
    enc(state).player.block = 10;
    enc(state).enemies[0]!.block = 43;
    const after = moults(state);
    expect(enc(after).enemies[0]).toMatchObject({ block: 0, statuses: { grit: 8 } });
    expect(over(after)).toBe(`${HIT + 8} x2, dons 0`);
  });
  it("a jar is no card", () => {
    const state = begins("cut cut cut cut cut", [Object.keys(game.content.favors ?? {})[0]!]);
    const { screen } = observe(game, state);
    if (screen.view !== "encounter") throw new Error("no fight");
    const jar = screen.rack![0]!.card.uid;
    expect(over(does(state, (k) => k.startsWith(`play:${jar}`)))).toMatch(/ x2, dons 0$/);
  });
});

describe("your squire", () => {
  const begins = (hand = "plate plate plate plate plate"): GameState => facing("a3_loy_squire", hand);
  const offered = (state: GameState): number => enc(state).piles.hand.filter((h) => (state.run.deck[h.uid]?.card as string) === "offer").length;
  const can = (state: GameState): boolean => legalActions(game, state).some((l) => l.action.t === "play" && (state.run.deck[l.action.card]?.card as string) === "offer");
  const hands = (state: GameState): GameState => { enc(state).player.block = TAKES; return plays(state, "offer"); };
  /** What one takes, and each of Loy's own two blows on turn five: the numbers are the game's to change. */
  const TAKES = ((state) => { enc(state).player.block = 500; return 500 - enc(plays(state, "offer")).player.block; })(begins());
  const OWN = Number(/^(\d+) x2$/.exec(over([1, 2, 3, 4].reduce((s) => ends(s), begins())))![1]);

  /** Each of the two with so many handed over. */
  const each = (times: number): number => OWN + (times * TAKES) / 2;

  it("Loy takes the Shell and gives 1 energy, and the card is back in her hand, three times a turn and not a fourth", () => {
    let state = begins();
    enc(state).player.block = 500;
    const { energy } = enc(state).player;
    for (const n of [1, 2, 3]) {
      state = plays(state, "offer");
      expect(enc(state).player).toMatchObject({ block: 500 - n * TAKES, energy: energy + n });
      expect(offered(state)).toBe(n < 3 ? 1 : 0);
    }
    for (const turn of [2, 3, 4]) {
      state = ends(state);
      expect([turn, offered(state)]).toEqual([turn, 1]);
    }
  });
  it("it cannot be played with less Shell on than Loy takes", () => {
    const state = begins();
    enc(state).player.block = TAKES - 1;
    expect(can(state)).toBe(false);
    enc(state).player.block = TAKES;
    expect(can(state)).toBe(true);
  });
  it.each([[0], [1], [3]])("on turn five Loy hits twice with half of it each, wears it and offers no more: handed over %i times", (times) => {
    let state = begins();
    for (let n = 0; n < times; n++) state = hands(state);
    for (const _ of [2, 3, 4]) state = ends(state);
    const last = ends(state);
    expect(enc(last).turn).toBe(5);
    expect(enc(last).enemies[0]).toMatchObject({ enemy: "loy_dressed", block: times * TAKES });
    expect(over(last)).toBe(`${each(times)} x2`);
    expect(blows(last)).toEqual([each(times), each(times)]);
    // The claw comes in one turn: the turn after it is the next move of the order, and it came again (2026-12-24, filmed).
    expect(observe(game, ends(last)).screen).toMatchObject({ enemies: [{ intent: { action: "cuts" } }] });
    expect([last, ends(last), ends(ends(last))].map(offered)).toEqual([0, 0, 0]);
  });
  const told = (s: GameState) => { const { screen } = observe(game, s); if (screen.view !== "encounter") throw new Error("no fight"); return (screen.enemies[0]!.traits ?? []).find((t) => t.id === "inTurns" || t.id === "next") as unknown as { readonly id: string; readonly n: number; readonly turns?: number }; };
  it("turn five has nothing in it that was not told from the first turn on", () => {
    let state = hands(begins());
    for (const turns of [4, 3, 2, 1]) {
      expect(told(state)).toMatchObject(turns > 1 ? { id: "inTurns", n: each(1), times: 2, turns } : { id: "next", n: 2 * each(1) });
      state = ends(state);
    }
    expect(over(state)).toBe(`${each(1)} x2`);
  });
  // Hand players, 2026-12-24: three good decks were through Loy in 3 and 5 turns, had the energy for nothing, and lost 3, 0 and 0 health.
  it("a third of Loy's health gone brings it on the turn after, and the page says so from the hit on", () => {
    let state = hands(begins("cut cut cut cut cut"));
    enc(state).enemies[0]!.hp = Math.ceil((enc(state).enemies[0]!.maxHp * 2) / 3) + 1;
    expect(told(state)).toMatchObject({ id: "inTurns", turns: 4 });
    state = plays(state, "cut");
    expect(told(state)).toMatchObject({ id: "next", n: 2 * each(1) });
    const next = ends(state);
    expect([enc(next).turn, enc(next).enemies[0]!.enemy, over(next)]).toEqual([2, "loy_dressed", `${each(1)} x2`]);
    // It comes once, whatever turn it is.
    expect([next, ends(next), ends(ends(next))].map(offered)).toEqual([0, 0, 0]);
    expect(observe(game, ends(next)).screen).toMatchObject({ enemies: [{ intent: { action: "cuts" } }] });
  });
  it("Loy's health goes on into her Shell", () => {
    let state = begins("cut cut cut cut cut");
    for (const _ of [1, 2, 3]) state = ends(plays(state, "cut"));
    const was = enc(state).enemies[0]!, { hp, maxHp } = was;
    expect(hp).toBeLessThan(maxHp);
    expect(enc(ends(state)).enemies[0]).toMatchObject({ enemy: "loy_dressed", hp, maxHp });
  });
});
