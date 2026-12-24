// Whose a damage-over-time tick is (ask delve A3-tick-credit; Tuning.tickCredit): where the game says "stacks", each
// tick is shared across the cards that put its stacks on, in proportion to their stacks, and each share's health event
// names its card, so the routes and strength measures credit a route whose damage is ticks. Absent, a tick names no
// source, as the first game's does.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardFace, Game, GameEvent, GameState, Op } from "../../src/index.ts";
import { cardId, cloneState, legalActions, newRun, seed, step } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const face = (n: number): CardFace => ({ cost: 0, keywords: [], effect: [{ op: "applyStatus", status: "bleeding", stacks: n, target: { sel: "chosen" } } as Op] });
const cut = (key: string, n: number): ActionCardDef => ({ id: cardId(`scaffold_${key}`), name: `Cut ${n}`, rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face(n), upgraded: face(n) });
const CUTS = [cut("nick", 2), cut("slash", 1)];

function withCuts(credit: boolean): Game {
  const c = scaffold.content;
  const tuning = credit ? { ...c.tuning, tickCredit: "stacks" as const } : c.tuning;
  return { ...scaffold, content: { ...c, tuning, cards: { ...c.cards, ...Object.fromEntries(CUTS.map((k) => [k.id, k])) }, starterDeck: CUTS.map((k) => k.id) } } as Game;
}

const flat = (blocks: readonly unknown[]): GameEvent[] => blocks.flatMap((b) => ("block" in (b as object) ? flat((b as { children: readonly unknown[] }).children) : [b as GameEvent]));

/** Plays both cuts on the first foe and ends the turn: the foe's ticks as its turn starts. */
function ticks(game: Game): Extract<GameEvent, { e: "hp" }>[] {
  let s: GameState = cloneState(newRun(game, { seed: seed(1), difficulty: "regular" }));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  for (const id of CUTS.map((k) => k.id)) {
    const play = legalActions(game, s).find((l) => l.action.t === "play" && s.run.deck[l.action.card]?.card === id)!;
    const r = step(game, s, play.action);
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  const end = legalActions(game, s).find((l) => l.action.t === "endTurn")!;
  const r = step(game, s, end.action);
  if (!r.ok) throw new Error("refused");
  return flat(r.events).filter((e): e is Extract<GameEvent, { e: "hp" }> => e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0);
}

describe("a damage-over-time tick", () => {
  it("names each card's share where the game credits ticks by stacks", () => {
    const game = withCuts(true);
    const got = ticks(game);
    const by = got.map((e) => [e.by?.src === "card" ? game.content.cards[newRun(game, { seed: seed(1), difficulty: "regular" }).run.deck[e.by.card]!.card]!.name : null, -e.delta]);
    expect(by).toEqual([
      ["Cut 2", 2],
      ["Cut 1", 1],
    ]);
  });

  it("names no source where the game does not (the first game's play)", () => {
    const got = ticks(withCuts(false));
    expect(got.map((e) => [e.by ?? null, -e.delta])).toEqual([[null, 3]]);
  });

  // The stacks' sources were shared by a state and its copies, so a play tried on a copy (a preview, a player's search)
  // was credited in the fight itself, and a run's recorded hash was not the one its replay gave.
  it("is credited to no card that was only tried on a copy of the state", () => {
    const game = withCuts(true);
    const cutOnce = (s: GameState): GameState => {
      const r = step(game, s, legalActions(game, s).find((l) => l.action.t === "play")!.action);
      if (!r.ok) throw new Error("refused");
      return r.state;
    };
    const s = cutOnce(newRun(game, { seed: seed(1), difficulty: "regular" }));
    const was = JSON.stringify(s);
    cutOnce(s);
    cutOnce(cloneState(s));
    expect(JSON.stringify(s)).toBe(was);
  });
});
