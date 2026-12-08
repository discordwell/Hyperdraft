// A scripted player recorded as a person (BUILD.md Q5): no human run is on disk, so `yard owner-runs` and C0 are
// proved on logs a script plays with a known draft. The script takes the cards it names at a reward (and skips one that
// offers none of them), upgrades the cards it names at Study, removes the cards it names at the Fence, prefers the day
// off it names, and leaves every other choice (every fight) to a base bot. Its log's header says `who: human`, as the
// client's does.

import type { ActionKey, Game } from "@yard/core";
import type { RunLog } from "@yard/protocol";
import { assembleLog } from "@yard/protocol";
import type { Bot, Decision } from "../src/index.ts";
import { BOT_DEFAULTS, RUN_DEFAULTS, SearchBot, harnessRecorder, newStats, playMeasuredRun } from "../src/index.ts";

export type Script = {
  /** Cards to take at a card reward, the first offered of them; a reward that offers none of them is skipped. */
  readonly take: readonly string[];
  /** Cards to upgrade at Study, the first upgradable of them; otherwise the base bot's choice. */
  readonly upgrade: readonly string[];
  /** Cards to remove at the Fence while removal is open, the first held of them. */
  readonly remove: readonly string[];
  /** The day off to take whenever the board offers it. */
  readonly dayOff?: "rest" | "study" | "fence";
};

const pick = (key: ActionKey): Decision => ({ key, steps: 0, search: null });

export class ScriptedBot implements Bot {
  readonly name = "scripted";
  private readonly base: Bot;
  private readonly script: Script;
  constructor(base: Bot, script: Script) {
    this.base = base;
    this.script = script;
  }

  reset(): void {
    this.base.reset();
  }

  decide(obs: Parameters<Bot["decide"]>[0], model: Parameters<Bot["decide"]>[1]): Decision {
    const v = obs.screen;
    const legal = obs.legal;
    const cardOf = (uid: number) => obs.run.deck.find((c) => c.uid === uid)?.card;
    if (v.view === "reward" && v.choice.choice === "card") {
      for (const want of this.script.take) {
        const l = legal.find((x) => x.action.t === "takeCard" && x.action.card === want);
        if (l !== undefined) return pick(l.key);
      }
      const skip = legal.find((x) => x.action.t === "skipCard");
      if (skip !== undefined) return pick(skip.key);
    }
    if (v.view === "study") {
      for (const want of this.script.upgrade) {
        const l = legal.find((x) => x.action.t === "upgrade" && cardOf(x.action.card) === want);
        if (l !== undefined) return pick(l.key);
      }
    }
    if (v.view === "fence" && !v.removalUsed) {
      for (const want of this.script.remove) {
        const l = legal.find((x) => x.action.t === "removeCard" && cardOf(x.action.card) === want);
        if (l !== undefined) return pick(l.key);
      }
    }
    if (v.view === "board" && this.script.dayOff !== undefined) {
      const l = legal.find((x) => x.action.t === "offDuty" && x.action.what === this.script.dayOff);
      if (l !== undefined) return pick(l.key);
    }
    return this.base.decide(obs, model);
  }
}

/** The greedy bot's fights under a script, recorded as a person's run on `runSeed`. */
export function scriptedRun(game: Game, runSeed: number, script: Script, o: { readonly difficulty: "regular" | "hard"; readonly runId: string; readonly cap?: number }): RunLog {
  const rec = harnessRecorder(game, runSeed, { difficulty: o.difficulty }, { kind: "human" }, { commit: "scripted0", runId: o.runId, playerId: "p-scripted-0000" });
  playMeasuredRun(game, runSeed, new ScriptedBot(new SearchBot(game, BOT_DEFAULTS, true), script), newStats(), { ...RUN_DEFAULTS, difficulty: o.difficulty, cap: o.cap ?? RUN_DEFAULTS.cap, onStep: rec.onStep });
  const lines = rec.finish();
  if (lines === null) throw new Error("the scripted run took no action");
  return assembleLog(lines);
}
