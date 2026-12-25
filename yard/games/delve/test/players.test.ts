// The test players find the plays a person finds (KEPT.md, bug 33), and what a run opens with wins no fight by itself, even in the
// strongest's hands (bug 26).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, newRun, observe, payloadsOf, seed, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { Card } from "./helpers/asked-fight.ts";
import { fight } from "./helpers/asked-fight.ts";

function press(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key), r = l === null ? null : step(game, s, l.action);
  if (r === null || !r.ok) throw new Error(`${key} is not legal`);
  return r.state;
}
/** The searching player's next press. */
function chosen(g: Game, s: GameState): string {
  const player = makeBot(g, { bot: "t2" });
  player.reset();
  return player.decide(observe(g, s), publicModel(g, s)).key;
}
const KIND = /^delve_/;

describe("the searching player", () => {
  /** The cards of its row on the turn after `stands` was laid, left to right. */
  const row = (deck: readonly Card[], stands: string): string[] => {
    const f = fight(deck, { hp: 70, foes: [{ hp: 999, hit: 5 }], alone: true }).work(stands), key = chosen(f.game, f.s);
    return (payloadsOf(f.game).cards(key.replace("endTurn:", "")) as readonly number[]).map((uid) => f.s.run.deck[uid as never]!.card.replace(KIND, ""));
  };

  // 2026-12-12 (LN89, LN90).
  it("lays the Cairns first, and Drive Home after them", () => {
    expect(row(["wall", "drive", "cairn", "cairn"], "wall@1")).toEqual(["cairn", "cairn", "drive"]);
  });

  // 2026-12-11. Regression: Cairn, wall, Staircase, Pick.
  it("lays Staircase before the wall it lifts", () => {
    const laid = row(["cairn", "wall", "grain", "pick"], "");
    expect(laid).toEqual(expect.arrayContaining(["grain", "wall"]));
    expect(laid.indexOf("grain")).toBeLessThan(laid.indexOf("wall"));
  });

  // 2026-12-09 to 12-24; BRIEF 5.142 (LN32).
  it("wins no first fight on turn one, whichever road the run opens on", () => {
    const roads = new Map<string, GameState>();
    for (let n = 1; n <= 12; n++) {
      const s = newRun(game, { seed: seed(n), difficulty: "regular" });
      for (const { key } of legalActions(game, s)) if (key.startsWith("takeCard:") && !roads.has(key)) roads.set(key, press(s, key));
    }
    expect(roads.size).toBe(6);
    for (const [road, first] of roads) {
      let s = first, key = "";
      while (!key.startsWith("endTurn:")) s = press(s, (key = chosen(game, s)));
      expect([road, s.run.lastEncounter?.result ?? null]).toEqual([road, null]);
    }
  });
});

// 2026-12-24. Regression: walls that stood hit on, so a run won its first fights with nothing laid.
it("walls hit nobody in a Work with nothing laid, beside a Ring Wall either", () => {
  const f = fight(["wall", "fold", "wall", "wall"], { place: "hall", alone: true }).work("wall@1 fold@2 wall2@3 wall3@4");
  expect(f.hits.length).toBeGreaterThan(0);
  expect(f.work().hits).toEqual([]);
});

// Regression (2026-12-22): the row meant to stand for somebody who does not think ahead was the search's.
it("the first-time player lays the hand as it was dealt", () => {
  const bot = makeBot(game, { bot: "first" });
  bot.reset();
  let s = newRun(game, { seed: seed(2), difficulty: "regular" }), works = 0;
  for (let i = 0; i < 200 && works < 6; i++) {
    const { key } = bot.decide(observe(game, s), publicModel(game, s));
    if (s.screen.screen === "encounter" && key.startsWith("endTurn:")) {
      const hand = s.screen.enc.piles.hand.map((c) => c.uid as number), row = payloadsOf(game).cards(key.replace("endTurn:", "")) as readonly number[];
      // One too wide for the blocks left is passed over.
      const fits = (u: number): boolean => Array.from({ length: 8 }, (_, b) => `endTurn:${u}@${b}`).some((k) => legalAction(game, s, k) !== null);
      expect([row[0], row]).toEqual([hand.find(fits), hand.filter((u) => row.includes(u))]);
      works++;
    }
    s = press(s, key);
  }
  expect(works).toBe(6);
});
