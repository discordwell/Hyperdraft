// Commands for the tests, read off the screen as a player would, so the tests
// hold while the content changes: a run's opening hand is the content's, not
// the test's.

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { legalActions, newRun, observe, seed, step } from "@yard/core";
import type { GameState, ScreenKind } from "@yard/core";
import { noir } from "@yard/content-noir";
import { actionNames } from "@yard/protocol";
import { greedyPolicy, rand } from "@yard/sim";

export function freshDir(prefix: string): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

/** A play that leaves the player on the same turn of the same screen with no choice open: one a batch never stops after. */
export function quietPlay(state: GameState): { readonly name: string; readonly number: number } {
  const named = actionNames(observe(noir, state));
  for (let i = 0; i < named.length; i++) {
    const n = named[i]!;
    if (n.legal.action.t !== "play") continue;
    const r = step(noir, state, n.legal.action);
    if (!r.ok) continue;
    const a = state.screen;
    const b = r.state.screen;
    if (a.screen === "encounter" && b.screen === "encounter" && a.enc.turn === b.enc.turn && b.enc.pending === null) return { name: n.name, number: i + 1 };
  }
  throw new Error("no quiet play on this screen");
}

/** The greedy bot's next action, as the name a player would type. */
export function greedyCommand(state: GameState, r: ReturnType<typeof rand>): string {
  const chosen = greedyPolicy(r, legalActions(noir, state), state, noir);
  return actionNames(observe(noir, state)).find((n) => n.legal.key === chosen.key)!.name;
}

/** The first seed whose greedy run, played with `rand(seed)`, ends and shows at least `kinds` screen kinds. */
export function seedCrossingScreens(kinds: number): number {
  for (let s = 1; s <= 60; s++) {
    const r = rand(s);
    let state = newRun(noir, { seed: seed(s), difficulty: "regular" });
    const seen = new Set<ScreenKind>([state.screen.screen]);
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const chosen = greedyPolicy(r, legalActions(noir, state), state, noir);
      const res = step(noir, state, chosen.action);
      if (!res.ok) throw new Error(`greedy chose an illegal action on seed ${s}`);
      state = res.state;
      seen.add(state.screen.screen);
    }
    if (state.screen.screen === "over" && seen.size >= kinds) return s;
  }
  throw new Error(`no greedy run in seeds 1 to 60 shows ${kinds} screen kinds`);
}
