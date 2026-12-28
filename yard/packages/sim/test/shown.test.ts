// What a run's pages have shown (src/shown.ts, SEARCH.md 5): the tools of somebody who never saw the game know no more.

import type { CaseId, Game, GameState } from "@yard/core";
import { enemyDef, newRun, observe, seed, step, legalAction } from "@yard/core";
import { expect, it } from "vitest";
import { encounterState } from "../src/bot.ts";
import { gameRefOf, manifestOf } from "../src/cli.ts";
import { Shown } from "../src/shown.ts";
import { loadGame } from "../src/task.ts";
import { evenFights } from "../src/weigh.ts";

const fight = (game: Game, kase: string): GameState => encounterState(game, { caseId: kase as CaseId, act: 1, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 5000 }, 1);
const endTurn = (game: Game, s: GameState): GameState => {
  const r = step(game, s, legalAction(game, s, "endTurn:")!.action);
  if (!r.ok) throw new Error("the turn does not end");
  return r.state;
};

// Mothlight's page shows what a foe does next, and only the wiki in what order it goes on; the door played every foe by the wiki (2026-12-25).
it("a foe does what it was seen to do at that point of its round, and else any of what it has shown", async () => {
  const game = await loadGame(gameRefOf(manifestOf("mothlight")));
  const kase = Object.values(game.content.cases).find((c) => c.act === 1 && c.tier === "normal" && c.waves.length === 0 && c.enemies.length === 1 && ((p) => p.then.kind === "cycle" && p.opener.length === 0 && new Set(p.then.order).size > 2)(enemyDef(game.content, c.enemies[0]!.enemy).pattern))!;
  const foe = kase.enemies[0]!.enemy, shown = new Shown(game, "mothlight"), order = (of: Game): readonly string[] => { const { then } = enemyDef(of.content, foe).pattern; return then.kind === "cycle" ? then.order : []; };
  const real = order(game);
  let s = fight(game, kase.id);
  for (let turn = 1; turn <= real.length; turn++, s = endTurn(game, s)) {
    shown.see(s);
    const guesses = shown.known().map(order), seen = real.slice(0, turn);
    for (const its of guesses) expect(its.slice(0, turn)).toEqual(seen);
    for (const move of guesses.flat()) expect(seen).toContain(move);
    // What it has not seen it guesses at in more than one way.
    if (new Set(seen).size > 1 && turn < real.length) expect(new Set(guesses.map((g) => g.join())).size).toBeGreaterThan(1);
  }
});

it("weighs by the fights it has met and no other, made bigger for those it has not", async () => {
  const game = await loadGame(gameRefOf(manifestOf("beast")));
  const kase = Object.values(game.content.cases).find((c) => c.act === 1 && c.tier === "normal")!, shown = new Shown(game, "beast");
  expect(shown.fights(1)).toEqual([]);
  shown.see(fight(game, kase.id));
  const its = shown.fights(1);
  expect(new Set(its.map((t) => t.caseId))).toEqual(new Set([kase.id]));
  expect(its.map((t) => [t.role, t.bigger?.health])).toEqual([["plain", 1], ["hard", 1.3], ["boss", 3], ["ready", 2.2]]);
  // The act after, before its first fight.
  expect(shown.fights(2).map((t) => [t.role, t.bigger?.health])).toEqual([["plain", 2.2], ["hard", 2.2 * 1.3], ["boss", 2.2 * 3], ["ready", 2.2 * 2.2]]);
});

// A deck was grown for somebody's weighing by cards from the whole pool, which only the wiki lists (2026-12-25).
it("a weighing by the pages alone comes out the same whatever cards no page has shown", async () => {
  const game = await loadGame(gameRefOf(manifestOf("beast"))), run = newRun(game, { seed: seed(1), difficulty: "hard" });
  const kase = Object.values(game.content.cases).find((c) => c.act === 1 && c.tier === "normal")!, shown = new Shown(game, "beast"), mine = new Set(Object.values(run.run.deck).map((c) => c.card));
  shown.see(fight(game, kase.id));
  const dear = Object.fromEntries(Object.entries(game.content.cards).map(([id, c]) => [id, mine.has(c.id) || c.type === "junk" ? c : { ...c, base: { ...c.base, cost: 9 }, upgraded: { ...c.upgraded, cost: 9 } }]));
  const other = { ...game, content: { ...game.content, cards: dear } } as Game;
  expect(evenFights(other, run, shown.fights(1))).toEqual(evenFights(game, run, shown.fights(1)));
});
