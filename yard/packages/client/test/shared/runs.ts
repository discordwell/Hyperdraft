// Drives whole runs through a Session for the client's tests. The policy sees
// the observation; a greedy policy also gets a mirror state stepped with the
// same actions (the session itself never hands its state out).

import type { Difficulty, GameState, Observation } from "@yard/core";
import { newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { BOT_DEFAULTS, SearchBot, publicModel, rand, randomPolicy } from "@yard/sim";
import type { Committed } from "../../src/shared/session/session.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";

export type Policy = "random" | "greedy";

export type RunStep = { readonly session: Session; readonly committed: Committed; readonly index: number };

/** Plays one run to its end (or `cap` actions), calling `onStep` after each accepted action. */
export function playRun(runSeed: number, policy: Policy, onStep: (s: RunStep) => void, opts: { readonly cap?: number; readonly difficulty?: Difficulty } = {}): Session {
  const difficulty = opts.difficulty ?? "regular";
  const session = Session.newRun(noir, { seed: runSeed, difficulty }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
  let mirror: GameState = newRun(noir, { seed: seed(runSeed), difficulty, profile: NEW_CLIENT_PROFILE });
  const r = rand(runSeed * 7919 + 1);
  const bot = new SearchBot(noir, BOT_DEFAULTS, true);
  const cap = opts.cap ?? 600;
  for (let i = 0; i < cap; i++) {
    const obs: Observation = session.obs();
    if (obs.screen.view === "over") break;
    const key = policy === "random" ? randomPolicy(r, obs.legal).key : bot.decide(obs, publicModel(noir, mirror)).key;
    const committed = session.act(key);
    if (!committed.ok) throw new Error(`seed ${runSeed}: ${key} refused: ${committed.reason}`);
    const m = step(noir, mirror, committed.action);
    if (!m.ok) throw new Error(`seed ${runSeed}: mirror refused ${key}`);
    mirror = m.state;
    onStep({ session, committed, index: i });
  }
  return session;
}
