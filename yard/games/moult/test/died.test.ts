// The last page says the blow she died of as the fight showed it, and what her Shell stopped of it. It said what was left
// of her health: "for 6" under a blow of 21 (a film of a run, 2026-12-23). She ends every turn, with 6 health and 4 Shell.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { tallyOf } from "../mechanics/tally.ts";

type Said = { readonly e?: string; readonly target?: { readonly unit: string }; readonly amount?: number; readonly absorbed?: number; readonly children?: readonly Said[] };
/** What a step said, with what stands inside its blocks. */
const all = (events: readonly unknown[]): readonly Said[] => (events as readonly Said[]).flatMap((e) => (e.children === undefined ? [e] : all(e.children)));

it("the last blow is as hard as the fight showed it", () => {
  let told = 0;
  for (const { id } of Object.values(game.content.cases)) {
    let state: GameState = newRun(game, { seed: seed(1), difficulty: "hard", deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
    Object.assign(state.run, { act: Number(id.slice(1, 2)), hp: 6 });
    startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
    for (let i = 0; i < 40 && state.screen.screen === "encounter"; i++) {
      state.screen.enc.player.block = 4;
      const end = legalActions(game, state).find((l) => l.action.t === "endTurn");
      if (end === undefined) break;
      const went = step(game, state, end.action);
      if (!went.ok) throw new Error(`${id}: not ended`);
      state = went.state;
      const by = tallyOf(state.run)?.by;
      if (state.screen.screen === "encounter" || by?.blow === undefined) continue;
      const hit = all(went.events).filter((e) => e.e === "hit" && e.target?.unit === "player").at(-1)!;
      expect({ id, n: by.blow.n, shell: by.blow.shell }).toEqual({ id, n: hit.amount, shell: hit.absorbed });
      told++;
    }
  }
  expect(told).toBeGreaterThan(20);
});

it("all the hits of one card on one foe are one blow, and what two foes take is not added up", () => {
  const struck = (card: string, room: string) => {
    const state: GameState = newRun(game, { seed: seed(1), difficulty: "hard", deck: Array.from({ length: 5 }, () => ({ card, upgraded: false })) } as never);
    startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    Object.assign(state.screen.enc.player, { energy: 9 });
    let now = state, most = 0;
    for (let i = 0; i < 2; i++) {
      const went = step(game, now, legalActions(game, now).find((l) => l.action.t === "play")!.action);
      if (!went.ok || went.state.screen.screen !== "encounter") throw new Error("not played");
      now = went.state;
      const by = new Map<string, number>();
      for (const e of all(went.events)) if (e.e === "hit" && e.target?.unit !== "player") by.set(JSON.stringify(e.target), (by.get(JSON.stringify(e.target)) ?? 0) + e.amount!);
      most = Math.max(most, ...by.values());
    }
    if (now.screen.screen !== "encounter") throw new Error("over");
    return [(now.screen.enc.mech!["moult" as never] as unknown as { tally: { blow: { n: number } } }).tally.blow.n, most];
  };
  for (const [card, room, least] of [["four", "a1_wallfish", 4], ["cut", "a1_wallfish", 6]] as const) {
    const [told, was] = struck(card, room);
    expect([card, told]).toEqual([card, was]);
    expect(was).toBeGreaterThanOrEqual(least);
  }
});
