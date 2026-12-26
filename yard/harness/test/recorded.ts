// A run of the shell's stub, played by a seeded random choice and recorded as a player's browser records one.

import { readManifest } from "../../packages/core/node/manifest.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import type { ActionKey } from "../../packages/shell/src/engine.ts";
import { RunRecord } from "../../packages/shell/src/session/record.ts";
import { gitCommit } from "../../packages/sim/src/index.ts";

export type Recorded = { readonly text: string; readonly actions: number; readonly ended: "won" | "lost" | null };

/** The stub's rules, as its page has them. */
export const e = (await loadShellClient(readManifest("stub"))).engine;

export function recorded(runId: string, seed: number, difficulty: "regular" | "hard" = "regular"): Recorded {
  const setup = { seed, difficulty, variant: null };
  let state = e.newRun(setup, e.profiles.fresh), ms = 0, r = seed, actions = 0, ended: "won" | "lost" | null = null;
  const rec = RunRecord.start({ id: "stub", engine: e }, { runId, playerId: "p-made-up-0001", commit: gitCommit(), startedAt: "2026-01-02T03:04:05.000Z", setup, client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 1 } }, state, e.profiles.fresh, () => (ms += 900));
  for (; actions < 3000 && ended === null; actions++) {
    const legal = e.legal(e.observe(state));
    r = (r * 1103515245 + 12345) >>> 0;
    const key = legal[Math.floor((r / 2 ** 32) * legal.length)]!.key as ActionKey, s = e.step(state, key);
    if (!s.ok) throw new Error(s.reason);
    rec.commit(key, s.state, false);
    [ended, state] = [e.ended(s.log), s.state];
  }
  rec.finish(state, ended ?? "abandoned", null);
  return { text: rec.allLines().map((l) => `${JSON.stringify(l)}\n`).join(""), actions, ended };
}
