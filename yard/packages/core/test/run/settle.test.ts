// What follows the deck by itself (`Mechanic.run.settle`): a module's cards that nobody sets are right on the page the
// step comes to, and in the fight it goes straight on into. The module here keeps one basic card for every three others.

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState, Json, RunStep, Settings, Sim } from "../../src/index.ts";
import { createCard, deckCards, gainPlace, legalActions, newRun, observe, seed, step } from "../../src/index.ts";
import { BASIC, atFence, held, stubMap, walk, withSettings } from "./between.ts";

const NONE: Settings = { menu: () => [], apply: (_sim, r) => r };
const wanted = (s: Pick<GameState, "run">): number => Math.floor(deckCards(s.run).filter((c) => c.card !== BASIC).length / 3);

/** Keeps the basics at the count wanted, and counts what it was asked after. */
function settle(sim: Sim, r: Json, after: RunStep): Json {
  const run = sim.state.run;
  while (held(sim.state) < wanted(sim.state)) createCard(run, BASIC, 0, "run", gainPlace(sim.state, run.nextCardUid));
  while (held(sim.state) > wanted(sim.state)) delete run.deck[deckCards(run).find((c) => c.card === BASIC)!.uid];
  return [...((r as RunStep[] | null) ?? []), after];
}

const plain = withSettings(stubMap, NONE);
const m = plain.rules.mechanics;
const following: Game = { ...plain, rules: { ...plain.rules, mechanics: { ...m, defining: { ...m.defining, run: { init: () => [], close: (_es, _s, r) => r, settle } } } } };
const asked = (s: GameState): RunStep[] => s.run.mech![m.defining.id] as RunStep[];

function take(g: Game, s: GameState, a: Action): GameState {
  const r = step(g, s, a);
  if (!r.ok) throw new Error(`${a.t} refused`);
  return r.state;
}

describe("a module that follows the deck", () => {
  it("is right at every page and every fight of a run", () => {
    let s = newRun(following, { seed: seed(3), difficulty: "regular" });
    const steps = new Set<RunStep>();
    for (let i = 0; i < 1500 && s.screen.screen !== "over"; i++) {
      expect(held(s), `step ${i}, ${s.screen.screen}`).toBe(wanted(s));
      const legal = legalActions(following, s);
      s = take(following, s, (i % 3 === 0 ? legal.find((l) => l.action.t === "skipCard") : undefined)?.action ?? legal[0]!.action);
      for (const x of asked(s)) steps.add(x);
    }
    expect([...steps].sort()).toEqual(["card", "day", "pass", "rest"]);
  });

  it("follows a card bought and one taken out at the shop", () => {
    const s = atFence(following, walk(1, (x) => x.screen.screen === "board", following)!, 999);
    let t = s;
    for (const l of legalActions(following, s).filter((x) => x.action.t === "buyCard").slice(0, 3)) t = take(following, t, l.action);
    expect(held(t)).toBe(held(s) + 1);
    const out = legalActions(following, t).find((l) => l.action.t === "removeCard")!;
    expect(held(take(following, t, out.action))).toBe(wanted(take(following, t, out.action)));
  });
});

describe("a shop that takes no card out", () => {
  const eco = plain.content.economy;
  const none: Game = { ...plain, content: { ...plain.content, economy: { ...eco, fence: { ...eco.fence, removal: "none" } } } };
  const board = walk(1, (x) => x.screen.screen === "board", plain)!;

  it("offers no removal, says so, and refuses one", () => {
    const s = atFence(none, board, 999);
    expect(legalActions(plain, atFence(plain, board, 999)).some((l) => l.action.t === "removeCard")).toBe(true);
    expect(legalActions(none, s).some((l) => l.action.t === "removeCard")).toBe(false);
    const v = observe(none, s).screen;
    expect(v.view === "fence" ? v.noRemoval : null).toBe(true);
    expect("noRemoval" in observe(plain, atFence(plain, board, 999)).screen).toBe(false);
    expect(step(none, s, { t: "removeCard", card: deckCards(s.run)[0]!.uid }).ok).toBe(false);
  });
});
