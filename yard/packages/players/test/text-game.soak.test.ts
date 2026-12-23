// The game played headlessly by a person or a model (loops-game, 2026-12-05; loops/README.md): a whole Act 1 run
// plays to its end through each of the text game's two doors, `pnpm play --json` (one command a line on stdin) and
// `pnpm play:session` (a run folder, a process a batch of commands). The commands are the expert's choices, sent as a
// player sends them: an action's number from the screen, or its name. The slow tier: a whole run each.

import { spawn, execFileSync } from "node:child_process";
import { createInterface } from "node:readline";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { noir as noirAsWritten } from "@yard/content-noir";
import type { GameState, Observation } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import { actionNames } from "@yard/protocol";
import { SKILLS, gameFromEnv, tuningFlagsFromEnv, makeBot, parseFlags, publicModel, seedsOf, splitFlags } from "@yard/sim";
import { testDir } from "../../tmp/src/test.ts";

/** The game under YARD_TUNING's tuning (`pnpm game:soak --tuning NAME`), the default without it. */
const noir = gameFromEnv(noirAsWritten);

const PLAY = fileURLToPath(new URL("../../protocol/bin/play.ts", import.meta.url));
const SESSION = fileURLToPath(new URL("../bin/session.ts", import.meta.url));
const SEED = seedsOf("dev", 1, 40)[0]!;

/** The expert's run on SEED, its state before each action and the action's key. */
function expertRun(): { readonly states: GameState[]; readonly keys: string[]; readonly end: GameState } {
  const bot = makeBot(noir, parseFlags(splitFlags(SKILLS.expert.flags)).spec);
  bot.reset();
  let state = newRun(noir, { seed: seed(SEED), difficulty: "regular" });
  const states: GameState[] = [];
  const keys: string[] = [];
  while (state.screen.screen !== "over") {
    const obs = observe(noir, state);
    const key = bot.decide(obs, publicModel(noir, state)).key;
    const r = step(noir, state, legalAction(noir, state, key)!.action);
    if (!r.ok) throw new Error("rejected");
    states.push(state);
    keys.push(key);
    state = r.state;
  }
  return { states, keys, end: state };
}

describe("the text game plays a whole Act 1 run to its end", () => {
  const run = expertRun();

  // A scry's answer the list does not hold (rules 86-87: any order of any shown cards) is typed as its key.
  it("through pnpm play --json: a number a line, the screen it prints each time the engine's", async () => {
    const child = spawn("node", [PLAY, "--seed", String(SEED), ...tuningFlagsFromEnv(noirAsWritten), "--json"], { stdio: ["pipe", "pipe", "inherit"] });
    const lines = createInterface({ input: child.stdout });
    let i = 0;
    let last: Observation | null = null;
    for await (const line of lines) {
      const shown = JSON.parse(line) as { observation: Observation; actions: { n: number; key: string }[]; error?: string };
      expect(shown.error).toBeUndefined();
      last = shown.observation;
      if (i === run.keys.length) break;
      expect(shown.observation, `before action ${i}`).toEqual(observe(noir, run.states[i]!));
      child.stdin.write(`${shown.actions.find((a) => a.key === run.keys[i])?.n ?? run.keys[i]}\n`);
      i++;
    }
    child.stdin.end();
    expect(i).toBe(run.keys.length);
    expect(last).toEqual(observe(noir, run.end));
    expect(last!.screen.view).toBe("over");
  }, 600_000);

  it("through pnpm play:session: names in batches, the log replaying to the run's end", () => {
    const dir = join(testDir("yard-text-game-"), "run");
    const session = (...args: string[]) => execFileSync("node", [SESSION, ...args], { encoding: "utf8" });
    session("new", "--dir", dir, "--seed", String(SEED), ...tuningFlagsFromEnv(noirAsWritten));
    const names = run.states.map((s, i) => {
      const obs = observe(noir, s);
      return (actionNames(obs).find((n) => n.legal.key === run.keys[i]) ?? actionNames({ ...obs, legal: [legalAction(noir, s, run.keys[i]!)!] })[0]!).name;
    });
    let done = 0;
    while (done < names.length) {
      // A batch stops when the screen changes under it (a fight ends, a choice opens), so the rest is sent again.
      const out = session("act", "--dir", dir, "--brief", names.slice(done, done + 30).join("; "));
      const applied = [...out.matchAll(/^\[(\d+)\] /gm)].map((m) => Number(m[1]));
      expect(applied.length, out).toBeGreaterThan(0);
      done = applied.at(-1)!;
    }
    const summary = JSON.parse(session("summary", "--dir", dir)) as { result: string; lines: number };
    expect(summary).toMatchObject({ result: run.end.screen.screen === "over" ? run.end.screen.result : "?", lines: names.length });
    expect(session("replay", "--dir", dir)).toContain(`Replayed lines 1 to ${names.length} of ${names.length} from seed ${SEED}: every hash matches.`);
  }, 600_000);
});
