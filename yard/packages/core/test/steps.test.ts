// Whole runs of four games, pressed at random: what the engine promises of every step of every game (KEPT.md, promises
// 1 to 4; 2026-12-02). The four stand for the kinds there are: the first game with its lead board, a game on a map, one
// with two modules of its own and turns that are no list of cards, and one with every tuning a game may switch on.

import { describe, expect, it } from "vitest";
import type { Action, ActionCardDef, CardFace, Difficulty, Game, GameState, Op, RelicDef } from "../src/index.ts";
import { cardId, legalActions, migrateSave, newRun, relicId, rollBelow, seed, step } from "../src/index.ts";
import type { RngKey } from "../src/rng-keys.ts";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { noir } from "../../content-noir/src/index.ts";
import { game as onMap } from "../../../games/stub-map/content/index.ts";
import { changed, first, withModule } from "./play.ts";

/** Cards whose Bleeding is theirs, cards that stay out once played, and a shop with a second shelf: what a copy once shared with its state. */
function everyTuning(): Game {
  const face = (n: number): CardFace => ({ cost: 0, keywords: [], effect: [{ op: "applyStatus", status: "bleeding", stacks: n, target: { sel: "chosen" } } as Op] });
  const cuts = [1, 2, 1, 2].map((n, i): ActionCardDef => ({ id: cardId(`scaffold_cut_${i}`), name: `Cut ${i}`, rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face(n), upgraded: face(n) }));
  const c = onMap.content, sold = cuts.map((k): ActionCardDef => ({ ...k, id: cardId(`${k.id}_sold`), fenceOnly: true }));
  return { ...onMap, content: { ...c, economy: { ...c.economy, fence: { ...c.economy.fence, secondShelf: { cards: 2 } } }, tuning: { ...c.tuning, tickCredit: "stacks", playedStaysOut: true }, cards: { ...c.cards, ...Object.fromEntries([...cuts, ...sold].map((k) => [k.id, k])) }, starterDeck: [...c.starterDeck, ...cuts.map((k) => k.id)] } };
}

/** With health and money enough that presses at random see more than the first fight. */
const sturdy = (game: Game): Game => ({ ...game, content: { ...game.content, economy: { ...game.content.economy, maxHp: 900, startGold: 600 } } });

const GAMES: Readonly<Record<string, Game>> = { "the first game": sturdy(noir), "a game on a map": sturdy(onMap), "a game of two modules": sturdy(fixture), "a game with every tuning": sturdy(everyTuning()) };

/** Everything in it can be read and nothing written: whoever writes to it throws. */
function frozen<T>(x: T): T {
  if (x !== null && typeof x === "object" && !Object.isFrozen(x)) {
    Object.freeze(x);
    Object.values(x).forEach(frozen);
  }
  return x;
}

/** The numbers of a state that are not whole, by where they stand. */
function broken(x: unknown, at = ""): string[] {
  if (typeof x === "number") return Number.isSafeInteger(x) ? [] : [`${at} ${x}`];
  return x === null || typeof x !== "object" ? [] : Object.entries(x).flatMap(([k, v]) => broken(v, `${at}.${k}`));
}

/** The run a seed's presses make: each step taken from what a save gives back, which nobody may write to. */
function pressed(game: Game, n: number, difficulty: Difficulty, presses: number, log: boolean, saves: boolean): string[] {
  let s: GameState = newRun(game, { seed: seed(n), difficulty });
  const states = [JSON.stringify(s)];
  const roll = (i: number, below: number): number => rollBelow(seed(n), "test:press" as unknown as RngKey, i, below);
  for (let i = 0; i < presses; i++) {
    const legal = legalActions(game, s);
    if (s.screen.screen === "over") return states;
    expect(legal.length, `nothing to press on ${s.screen.screen}`).toBeGreaterThan(0);
    const from = frozen(saves ? migrateSave(JSON.parse(states[i]!)) : s);
    const refused = step(game, from, { t: "play", card: 99999, target: null } as unknown as Action);
    expect(refused.ok).toBe(false);
    // One press is tried and thrown away, as a preview or a searching player does, before the one that counts.
    step(game, from, legal[legal.length - 1]!.action);
    // A turn is ended when nothing else is left to press in it, or by one press in eight.
    const others = legal.filter((l) => l.action.t !== "endTurn");
    const among = others.length > 0 && roll(i, 8) > 0 ? others : legal;
    const r = step(game, from, among[roll(presses + i, among.length)]!.action, { events: log });
    if (!r.ok) throw new Error(`a listed press was refused: ${JSON.stringify(r.rejected)}`);
    s = r.state;
    states.push(JSON.stringify(s));
  }
  return states;
}

describe.each(Object.keys(GAMES))("%s, pressed at random", (name) => {
  it.each([["regular", 1], ["hard", 2], ["regular", 3]] as const)("on %s, seed %i: a step writes to nothing it was given, a saved run goes on as the one never closed, and there is always something to press", (difficulty, n) => {
    const game = GAMES[name]!;
    const played = pressed(game, n, difficulty, 400, true, false);
    const saved = pressed(game, n, difficulty, 400, false, true);
    expect(saved.findIndex((s, i) => s !== played[i])).toBe(-1);
    expect(saved.length).toBe(played.length);
    expect(played.flatMap((s) => broken(JSON.parse(s))).slice(0, 3)).toEqual([]);
  });
});

// 2026-12-24: what reads a turn of the first game threw on the numbers after another's "@", and no turn with a card laid could be
// ended. It is read where a relic asks how many cards were spent.
it("a turn is ended whatever it is made of in its game", () => {
  const laid: string[] = [], turns = ["1@0", "1@0,2@3:hb", "1@a@b"], asks: RelicDef = { id: relicId("asks"), name: "Asks", rarity: "common", passives: { triggers: [], statics: [{ mod: "roomCarry" }] } };
  const plays = withModule({ ...onMap, content: { ...onMap.content, relics: { ...onMap.content.relics, [asks.id]: asks } } }, { endTurn: { none: () => "", menu: () => turns, problem: () => null, name: (x) => x, cards: () => [], search: { seeds: () => turns } }, hooks: { turnEnd: (_es, _s, end) => void laid.push(end.payload) } });
  const s = changed(first(plays, (x) => x.screen.screen === "encounter"), (x) => void x.run.relics.push(asks.id));
  for (const turn of turns) expect(step(plays, s, { t: "endTurn", payload: turn }).ok, turn).toBe(true);
  expect(laid).toEqual(turns);
});
