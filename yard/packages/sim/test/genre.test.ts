// The player who knows the genre and has never seen the game (`--player genre`; src/genre-draft.ts). The aim of every
// game's Hard is judged by a first run of this one, so what it knows is what a person at the page knows.

import { expect, it } from "vitest";
import type { Game } from "@yard/core";
import { cardTextAt, legalAction, newRun, observe, seed, step } from "@yard/core";
import { makeBot, parseFlags, publicModel, splitFlags } from "../src/index.ts";
import { GenreDraft } from "../src/genre-draft.ts";
import { game as skating } from "../../../games/only-skating/content/index.ts";

const { spec } = parseFlags(splitFlags("--game stub-map --bot greedy"));

/** What it does in the first steps of a run, long before it meets a boss. */
function firstSteps(game: Game, n: number): string[] {
  const bot = new GenreDraft(game, makeBot(game, spec)), did: string[] = [];
  bot.reset();
  for (let s = newRun(game, { seed: seed(n), difficulty: "regular" }); s.screen.screen !== "over" && did.length < 70; ) {
    const { key } = bot.decide(observe(game, s), publicModel(game, s));
    const next = step(game, s, legalAction(game, s, key)!.action, { events: false });
    if (!next.ok) throw new Error(`refused ${key}`);
    did.push(key);
    s = next.state;
  }
  return did;
}

// 2026-12-25: the moment the map named the act's boss it read every word of its moves and traits out of the game's
// content, and took the cards that answer them.
it("knows no more of a boss it has not met than the page shows", () => {
  // The same game, but for bosses that speak of all that one card speaks of.
  const words = Object.values(skating.content.cards).map((c) => cardTextAt({ game: skating, combat: null }, c, 0)).filter((_, i) => i % 3 === 0).join(" ");
  const enemies = Object.fromEntries(Object.entries(skating.content.enemies).map(([id, e]) => [id, e.role === "boss" ? { ...e, traits: [{ id: "loud", name: "Loud", says: words }] } : e]));
  const loud = { ...skating, content: { ...skating.content, enemies } } as Game;
  for (const n of [1, 2, 3, 4]) expect(firstSteps(loud, n)).toEqual(firstSteps(skating, n));
});
