// `node loops/play-plan.ts --game <id>`: the runs the input loop's play spec plays on a game the shell draws
// (packages/shell/gfx/input/phone-play.touch.spec.ts), chosen by a rule and not by luck. The second game's slice, 2026-12-09: the
// spec played one run from a random seed by a progress rule that takes any action that moves the game on, and on that
// game such a player loses the first fight, so its runs ended with no reward and no run page on most seeds.
//
// The rule. Seeds from 1 on, SEEDS at the most, are played on the game's engine alone, in Node, by the sim's quick player, on
// Regular, the default variant and a fresh profile: what the page plays with `?seed=N` from a fresh browser. The spec is there
// for the pages and not for the play, and the strong player was at it for ten minutes in one game and for twenty in another
// without one run listed (2026-12-25). A seed is listed when its run wins its first fight
// (the pack's screen leaves that fight for one that is not the run's end) and ends within CAP actions, won or lost, so
// it passes a fight, a reward, the run layer and an ending. It ends once RUNS are listed, fewest actions first, each with
// the engine's keys for every action of its run; the spec makes each by its gesture and plays the next listed seed when
// a run ends before every page kind was seen.
//
// Prints one line of JSON, the plan: the rule, every seed tried with how its run went, and the runs listed. With
// `--out <file>` it writes that line to the file instead, whole or not at all (a file beside it, then renamed), and says
// where: the loops derive the plan once so, before the specs that play it (loops/client.ts `withPlan`).

import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Game } from "../packages/core/src/index.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import type { ActionKey, Engine, GameShape, StateOf } from "../packages/shell/src/engine.ts";
import { gameRefOf, loadGame, makeBot, parseFlags } from "../packages/sim/src/index.ts";
import { enginePlayer } from "./player.ts";
import type { EnginePlayer } from "./player.ts";
import { loopGame, needClient } from "./steps.ts";

/** Seeds tried at most, from 1. */
export const SEEDS = 20;
/** Runs listed at most: the spec's bound. */
export const RUNS = 3;
/** The most actions a listed run takes. */
export const CAP = 600;

/** How one seed's run went on the engine alone. */
export type Tried = { readonly seed: number; readonly firstFight: "won" | "lost" | "none"; readonly result: "won" | "lost" | null; readonly actions: number };
export type PlannedRun = Tried & { readonly difficulty: "regular"; readonly keys: readonly string[] };
export type Plan = { readonly game: string; readonly player: string; readonly rule: string; readonly tried: readonly Tried[]; readonly runs: readonly PlannedRun[] };

/** One seed's run on the engine alone, to its end or CAP actions: its keys, and whether it won its first fight. */
export function playSeed(e: Engine<GameShape>, player: EnginePlayer<GameShape>, seed: number): PlannedRun {
  let s: StateOf<GameShape> = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
  const keys: ActionKey[] = [];
  let firstFight: Tried["firstFight"] = "none";
  let wasFight = player.packState(s).screen.screen === "encounter";
  let result: Tried["result"] = null;
  run: while (keys.length < CAP) {
    for (const key of player.next(s)) {
      const r = e.step(s, key);
      if (!r.ok) throw new Error(`seed ${seed}: the engine refused ${key} at action ${keys.length + 1}: ${r.reason}`);
      s = r.state;
      keys.push(key);
      const screen = player.packState(s).screen.screen;
      if (wasFight && screen !== "encounter" && firstFight === "none") firstFight = screen === "over" ? "lost" : "won";
      wasFight = screen === "encounter";
      result = e.ended(r.log);
      if (result !== null) break run;
    }
  }
  return { seed, difficulty: "regular", firstFight, result, actions: keys.length, keys };
}

/** The plan: every seed tried, and the runs that pass a fight into the run layer and end, fewest actions first. */
export function planOf(game: string, e: Engine<GameShape>, newPlayer: () => EnginePlayer<GameShape>, player: string): Plan {
  const all: PlannedRun[] = [], runs: PlannedRun[] = [];
  for (let seed = 1; seed <= SEEDS && runs.length < RUNS; seed++) {
    const run = playSeed(e, newPlayer(), seed);
    all.push(run);
    if (run.firstFight === "won" && run.result !== null) runs.push(run);
  }
  runs.sort((a, b) => a.actions - b.actions || a.seed - b.seed);
  return {
    game,
    player,
    rule: `seeds from 1 on, at most ${SEEDS}, played on the engine alone by ${player} on Regular until ${RUNS} are listed: each whose run wins its first fight and ends within ${CAP} actions, fewest actions first`,
    tried: all.map(({ seed, firstFight, result, actions }) => ({ seed, firstFight, result, actions })),
    runs,
  };
}

if (import.meta.main) {
  const m = loopGame(process.argv.slice(2));
  const at = process.argv.indexOf("--out");
  const out = at === -1 ? undefined : process.argv[at + 1];
  if (at !== -1 && (out === undefined || out.startsWith("--"))) throw new Error("--out needs a file");
  if (needClient(m, "the play plan").kind !== "shell") throw new Error(`${m.id}'s client has a build of its own: its play is its own e2e`);
  const client = (await loadShellClient(m)) as { readonly engine: Engine<GameShape> };
  const pack: Game = await loadGame(gameRefOf(m));
  const spec = parseFlags(["--skill", "greedy", "--game", m.id]).spec;
  const plan = planOf(m.id, client.engine, () => enginePlayer(client.engine, pack, makeBot(pack, spec)), "the sim's quick player (--skill greedy)");
  if (out === undefined) process.stdout.write(`${JSON.stringify(plan)}\n`);
  else {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(`${out}.${process.pid}`, `${JSON.stringify(plan)}\n`);
    renameSync(`${out}.${process.pid}`, out);
    console.log(`play plan of ${m.id}: ${plan.runs.length} of ${plan.tried.length} seeds listed, written to ${out}`);
  }
}
