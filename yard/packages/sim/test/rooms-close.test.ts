// 2026-12-22: a room says what its state is worth to a test player, and in many it is a cost: cards a man keeps, papers signed.
// It was charged at a win and left out of the bound an open case stands under, so the player stood one card short of the end
// until his deck was gone (the Toll on Hill Road, 34 turns), and the room was told as one nobody ends.
// 2026-12-25: so he stood in The Pot, 70 turns, once what it pays had been knocked down to nothing.

import { expect, it } from "vitest";
import type { CaseDef, Game, GameState, PayWay } from "@yard/core";
import { buildExampleState, cardId, legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { evaluate } from "../src/eval.ts";
import { simOf } from "../src/model.ts";

it("a case won is worth more to a test player than the same case still open, however strong he is in it, in every room", () => {
  const rooms = Object.values(noir.content.cases).filter((c) => (c.mech?.["case"] as { rule?: unknown } | undefined)?.rule !== undefined);
  const nothing = (w: PayWay): PayWay => (w.counts === undefined ? w : { ...w, gold: { min: 0, max: 40 }, counts: 0 });
  const broke = (c: CaseDef): CaseDef => {
    const [first, ...more] = c.pays!;
    return { ...c, pays: [nothing(first), ...more.map(nothing)] };
  };
  const counted = rooms.filter((c) => c.pays?.some((w) => w.counts !== undefined));
  const emptied: Game = { ...noir, content: { ...noir.content, cases: { ...noir.content.cases, ...Object.fromEntries(counted.map((c) => [c.id, broke(c)])) } } };
  const deck = ["jab", "duck", "snoop", "rough_up", "sweet_talk", "theory", "gumshoe", "bluff", "roundhouse", "shot_of_rye", "applejack", "shorthand"].map((card, i) => ({ label: `c${i}`, card: cardId(card), upgraded: false }));
  const wrong: string[] = [];
  for (const [game, c] of [...rooms.map((r) => [noir, r] as const), ...counted.map((r) => [emptied, r] as const)]) {
    let s: GameState = buildExampleState(game, { case: c.id, difficulty: "hard", act: c.act, hp: 900, gold: 40, deck, relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
    for (let i = 0, r = 3; i < 60 && s.screen.screen === "encounter"; i++) {
      const [open, won] = [simOf(game, s), simOf(game, s)];
      won.enc.outcome = "victory";
      // This much of anything is as near the win as an open case comes.
      open.enc.player.statuses.grit = 500;
      if (evaluate(won) <= evaluate(open)) wrong.push(`${c.id}${game === emptied ? ", paying nothing now" : ""}, turn ${open.enc.turn}`);
      const can = legalActions(game, s);
      r = (r * 48271) % 2147483647;
      const next = step(game, s, can[r % can.length]!.action);
      if (!next.ok) throw new Error(next.rejected.reason);
      s = next.state;
    }
  }
  expect(counted.length).toBeGreaterThan(0);
  expect(wrong).toEqual([]);
});
