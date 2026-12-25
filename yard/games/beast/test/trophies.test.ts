// The trophies: each does something, and which of them are laid out (KEPT.md, bugs 47 and 48, rulings 15, 27 and 62).

import { describe, expect, it } from "vitest";
import type { ActionKey, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, legalAction, legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, rand } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { CAGE, TROPHY_KEYS } from "../mechanics/types.ts";
import { cageIn } from "./helpers/cage-fixture.ts";

/** What a fight comes to, or the pay after it. */
function comesTo(s: GameState): string {
  if (s.screen.screen !== "encounter") return JSON.stringify([s.run.hp, s.run.gold, s.screen.screen === "reward" ? s.screen.queue.map((c) => c.options.length) : s.screen.screen]);
  const { enc } = s.screen, { bars, hype, inCage, panic } = cageIn(s, game);
  return JSON.stringify([s.run.hp, enc.player.block, bars, hype, inCage, panic, enc.piles.hand.length, enc.enemies.map((e) => e.hp)]);
}
const stepped = (s: GameState, key: ActionKey): GameState | null => {
  const l = s.screen.screen === "encounter" ? legalAction(game, s, key) : null, r = l === null ? null : step(game, s, l.action, { events: false });
  return r?.ok === true ? r.state : null;
};

describe("a trophy", () => {
  it("changes what the same presses come to in some fight, whichever it is", () => {
    // Studio Audience asks for a cell of an earlier fight, and Reading Glasses are for the page he reads at a Rest (stops.test.ts).
    const r = rand(5), idle = new Set<TrophyKey>(TROPHY_KEYS.filter((k) => k !== "studio_audience" && k !== "reading_glasses")), rooms = Object.values(game.content.cases);
    for (let n = 1; n <= 60 && idle.size > 0; n++) {
      const c = rooms[r.below(rooms.length)]!, deck = Array.from({ length: 14 }, () => ({ card: kindId(KIND_KEYS[r.below(KIND_KEYS.length)]!), upgraded: false, tier: r.below(2) }));
      const from = (held: readonly TrophyKey[]): GameState => encounterState(game, { caseId: c.id, difficulty: "regular", soured: false, deck, relics: held.map(trophyId), flags: [], hp: 50, act: c.act }, n);
      const presses: ActionKey[] = [], bare = from([]), came = [comesTo(bare)];
      for (let s = bare; presses.length < 40 && s.screen.screen === "encounter"; ) {
        presses.push(greedyPolicy(r, legalActions(game, s), s, game).key);
        s = stepped(s, presses.at(-1)!)!;
        came.push(comesTo(s));
      }
      for (const k of idle) {
        let s: GameState | null = from([k]);
        if (comesTo(s) !== came[0] || presses.some((key, i) => (s = s === null ? null : stepped(s, key)) === null || comesTo(s) !== came[i + 1])) idle.delete(k);
      }
    }
    expect([...idle]).toEqual([]);
  });

  it("Studio Audience starts a fight with more, the fuller the run's fullest cell", () => {
    const start = ([1, 3] as const).map((heads) => {
      const board = cloneState(newRun(game, { seed: seed(1), difficulty: "regular" })), { run } = board;
      run.map!.at = run.map!.stops.find((x) => x.row === 0)!.id;
      run.day = 2;
      run.relics.push(trophyId("studio_audience"));
      run.mech![CAGE] = { cells: [{ heads, kinds: Array(heads).fill("x"), classes: ["safe"], row: 1 }, { heads: 1, kinds: ["x"], classes: ["safe"], row: 1 }] } as unknown as Json;
      board.screen = { screen: "board" };
      const s = legalActions(game, board).flatMap((l) => ((x) => (x.ok && x.state.screen.screen === "encounter" ? [x.state] : []))(step(game, board, l.action)))[0]!;
      return { hype: cageIn(s, game).hype, block: s.screen.screen === "encounter" ? s.screen.enc.player.block : 0 };
    });
    expect([start[1]!.hype, start[1]!.block]).toEqual([3 * start[0]!.hype, 3 * start[0]!.block]);
    expect(start[0]!.hype).toBeGreaterThan(0);
  });
});
