// Whether a game can be walked to its end by its rules alone, with no browser: whole runs by weak players through the
// public functions (`newRun`, `legalActions`, `observe`, `step`), and nothing asked of them but that they come back. It
// answers one question of a stage's end (harness/run/playable.ts): does anything here stop a person from playing on? A
// number that is off, a card that does nothing or a fight that is lost is not its business (bot.ts `tier0Step`, the
// census and the lab read those).
//
// Two arms. At real health a weak player dies in the first act nearly every time, so those runs say little past it: they
// must end. With the hero's health put back before every action the same player walks on through the later acts, which is
// how a crash halfway through is met in seconds. That hero cannot lose, so a long fight there is cut and is no finding.
//
// A fight still going at STALL_TURNS turns at real health is played on by a searching player and one FIGHT_ENDS_WIDTH
// times as wide: only a fight neither ends cannot end. Anything else is a weak player dawdling.

import type { Difficulty, Game, GameState, LegalAction } from "@yard/core";
import { cloneState, legalAction, legalActions, newRun, observe, seed as toSeed, step, variantsOf, withNamedTuning } from "@yard/core";
import type { Bot } from "./bots.ts";
import { greedyPolicy, rand, randomPolicy } from "./bot.ts";
import type { Policy } from "./bot.ts";
import { FIGHT_ENDS_WIDTH } from "./fight-ends.ts";
import { playFightLog } from "./fight-ends-read.ts";
import { STALL_TURNS } from "./harness.ts";
import { SKILLS, parseFlags, splitFlags } from "./cli.ts";
import { publicModel } from "./model.ts";
import { widerSpec } from "./player-cause.ts";
import { makeBot } from "./task.ts";

export type WalkPlayer = "greedy" | "random" | "first";
/** One run to walk: `held`, the hero's health put back before every action. */
export type WalkRun = { readonly arm: "real" | "held"; readonly player: WalkPlayer; readonly difficulty: Difficulty; readonly seed: number; readonly variant: string | null };

/** The kinds a walk can find, of the harness's six (harness/checks/types.ts `UNPLAYABLE`). */
export type WalkKind = "no-start" | "crash" | "refused" | "stuck" | "no-end";
export type WalkFinding = { readonly kind: WalkKind; readonly run: WalkRun; readonly where: string; readonly what: string };
/** How a run went: won, lost, cut short with no finding (and why), or stopped by a finding. */
export type Walked = { readonly run: WalkRun; readonly end: "won" | "lost" | "cut" | "found"; readonly act: number; readonly actions: number; readonly cut: string | null; readonly finding: WalkFinding | null };

/** What the hero's health is put back to: more than any enemy turn takes. */
const HELD_HP = 9999;
/** Actions between two fights past which a run is asked whether it can go on at all. */
const BETWEEN = 2000;
/** The most actions of a run. */
const CAP = 20_000;

/** `<arm>:<player>:<difficulty>:<seed>[:<variant>]`, as `pnpm sim:walk --run` takes it. */
export const walkName = (r: WalkRun): string => [r.arm, r.player, r.difficulty, r.seed, ...(r.variant === null ? [] : [r.variant])].join(":");
export function parseWalk(name: string): WalkRun | null {
  const m = /^(real|held):(greedy|random|first):(regular|hard):(\d+)(?::([a-z0-9-]+))?$/.exec(name);
  return m === null ? null : { arm: m[1] as WalkRun["arm"], player: m[2] as WalkPlayer, difficulty: m[3] as Difficulty, seed: Number(m[4]), variant: m[5] ?? null };
}

/** An error in a sentence: its message, and the line of the repository that threw, with no folder of this machine. */
export function thrown(e: unknown): string {
  const text = e instanceof Error ? e.message.split("\n")[0]! : String(e);
  const at = /[/\\]yard[/\\]((?:games|packages|harness|loops)[/\\][^\s:)]+):(\d+)/.exec(e instanceof Error ? (e.stack ?? "") : "");
  return `${text}${at === null ? "" : ` (yard/${at[1]!.replaceAll("\\", "/")}:${at[2]})`}`;
}

/** Whether a searching player, or a wider one, ends the fight `from` stands in. */
function someoneEnds(game: Game, from: GameState): boolean {
  if (from.screen.screen !== "encounter") return true;
  const spec = parseFlags(splitFlags(SKILLS.expert.flags)).spec;
  const cap = from.screen.enc.turn + STALL_TURNS;
  for (const s of [spec, widerSpec(spec, FIGHT_ENDS_WIDTH)]) {
    const bot = makeBot(game, s);
    bot.reset();
    const end = playFightLog(game, cloneState(from), bot, cap).play.end;
    if (end === "won" || end === "lost") return true;
  }
  return false;
}

/** Whether random play gets from here to the next fight or the run's end: a policy that goes round in circles is no fault of the game's. */
function getsOn(game: Game, from: GameState, seedValue: number): boolean {
  for (let k = 0; k < 3; k++) {
    const r = rand(seedValue + k);
    let s = from;
    for (let i = 0; i < BETWEEN; i++) {
      const legal = legalActions(game, s);
      if (legal.length === 0) return false;
      const res = step(game, s, randomPolicy(r, legal).action, { events: false });
      if (!res.ok) return false;
      s = res.state;
      if (s.screen.screen === "over" || s.screen.screen === "encounter") return true;
    }
  }
  return false;
}

export type WalkHooks = {
  /** Called before each call into the rules, so a watcher can tell a rule that never comes back. */
  readonly tick?: () => void;
  /** Called with true while a searching player judges a long fight, which takes its time, and with false after. */
  readonly judging?: (on: boolean) => void;
};

/** Walks one run. The same run walked twice goes the same way. */
export function walkRun(base: Game, run: WalkRun, hooks: WalkHooks = {}): Walked {
  const tick = hooks.tick ?? (() => undefined);
  const game = run.variant === null ? base : withNamedTuning(base, run.variant);
  let act = 1;
  let actions = 0;
  let where = "a new run";
  const out = (end: Walked["end"], cut: string | null, finding: WalkFinding | null): Walked => ({ run, end, act, actions, cut, finding });
  const found = (kind: WalkKind, what: string): Walked => out("found", null, { kind, run, where, what });
  let s: GameState;
  try {
    tick();
    s = newRun(game, { seed: toSeed(run.seed), difficulty: run.difficulty });
  } catch (e) {
    return found("no-start", `a new run threw: ${thrown(e)}`);
  }
  const r = rand(run.seed);
  const policy: Policy = run.player === "random" ? (rr, legal) => randomPolicy(rr, legal) : greedyPolicy;
  let first: Bot | null = null;
  if (run.player === "first") {
    first = makeBot(game, { bot: "first" });
    first.reset();
  }
  let between = 0;
  for (; ; actions++) {
    act = Math.max(act, s.run.act);
    if (s.screen.screen === "over") return out(s.screen.result, null, null);
    where = s.screen.screen === "encounter" ? `${game.content.cases[s.screen.enc.caseId]?.name ?? s.screen.enc.caseId}, act ${s.run.act}, turn ${s.screen.enc.turn}` : `the ${s.screen.screen} screen, act ${s.run.act}`;
    if (actions >= CAP) return out("cut", `${CAP} actions`, null);
    if (s.screen.screen === "encounter") {
      between = 0;
      if (s.screen.enc.turn > STALL_TURNS) {
        if (run.arm === "held") return out("cut", `a fight past turn ${STALL_TURNS} (${where}): this hero cannot lose it`, null);
        hooks.judging?.(true);
        try {
          return someoneEnds(game, s) ? out("cut", `the player dawdled past turn ${STALL_TURNS} in ${where}`, null) : found("no-end", `neither a searching player nor one ${FIGHT_ENDS_WIDTH} times as wide ends this fight in ${STALL_TURNS} more turns`);
        } catch (e) {
          // The searching player failed, which says nothing of the game.
          return out("cut", `the player that judges a long fight failed: ${thrown(e)}`, null);
        } finally {
          hooks.judging?.(false);
        }
      }
    } else if (++between > BETWEEN) return getsOn(game, s, run.seed) ? out("cut", `the player went round between fights (${where})`, null) : found("no-end", `${BETWEEN} actions with no way to the next fight or the run's end, by this player and by random play`);
    if (run.arm === "held") s = { ...s, run: { ...s.run, maxHp: HELD_HP, hp: HELD_HP } };
    let legal: readonly LegalAction[];
    try {
      tick();
      legal = legalActions(game, s);
      observe(game, s);
    } catch (e) {
      return found("crash", `threw: ${thrown(e)}`);
    }
    if (legal.length === 0) return found("stuck", "no action is offered");
    let chosen: LegalAction;
    try {
      const key = first === null ? null : first.decide(observe(game, s), publicModel(game, s)).key;
      // A key may be an action the list does not spell out (a turn's end with its cards), which the rules read all the same.
      const pick = key === null ? policy(r, legal, s, game) : legalAction(game, s, key);
      if (pick === null) throw new Error(`it chose ${String(key)}, which is not offered`);
      chosen = pick;
    } catch (e) {
      return out("cut", `the player failed: ${thrown(e)}`, null);
    }
    try {
      tick();
      const res = step(game, s, chosen.action, { events: false });
      if (!res.ok) return found("refused", `it offers ${chosen.key} and refuses it`);
      s = res.state;
    } catch (e) {
      return found("crash", `${chosen.key} threw: ${thrown(e)}`);
    }
  }
}

/** The runs a walk plays, in order: the default game at real health, then with its health held, then each variant's. */
export function walkPlan(game: Game): { readonly real: readonly WalkRun[]; readonly held: readonly WalkRun[] } {
  const seeds = (n: number, from: number): number[] => Array.from({ length: n }, (_, i) => from + i);
  const both: readonly Difficulty[] = ["regular", "hard"];
  const variants = variantsOf(game).filter((v) => !v.isDefault).map((v) => v.name as string);
  const real = [
    ...(["random", "greedy", "first"] as const).flatMap((player) => both.flatMap((difficulty) => seeds(10, 1001).map((seed): WalkRun => ({ arm: "real", player, difficulty, seed, variant: null })))),
    ...variants.flatMap((variant) => both.map((difficulty): WalkRun => ({ arm: "real", player: "greedy", difficulty, seed: 1001, variant }))),
  ];
  const held = [
    ...variants.flatMap((variant) => both.map((difficulty): WalkRun => ({ arm: "held", player: "greedy", difficulty, seed: 1001, variant }))),
    ...seeds(12, 1001).flatMap((seed, i): WalkRun[] => [{ arm: "held", player: "greedy", difficulty: both[i % 2]!, seed, variant: null }]),
  ];
  return { real, held };
}

/** In words: how many runs, how they ended, and how far they went. */
export function walkSaid(runs: readonly Walked[]): string {
  const real = runs.filter((w) => w.run.arm === "real");
  const held = runs.filter((w) => w.run.arm === "held");
  const ended = real.filter((w) => w.end === "won" || w.end === "lost").length;
  const far = Math.max(0, ...held.map((w) => w.act));
  return `${ended} of ${real.length} runs to an end at real health; ${held.length} with it held, the furthest to act ${far}`;
}

/**
 * Whether the rules have stopped coming back: no tick since at least `limitS` seconds of this process's own work, unless
 * a searching player is judging a fight. `ticks`: the walk's calls into the rules, and whether it is judging. The
 * processor's time and not the clock's, so a machine too loaded to run the walk is not read as a rule that hangs.
 */
export function hangWatch(ticks: Int32Array, limitS: number, cpu: () => { readonly user: number; readonly system: number } = process.cpuUsage): () => boolean {
  const spent = (): number => { const c = cpu(); return (c.user + c.system) / 1e6; };
  let last = Atomics.load(ticks, 0);
  let since = spent();
  return () => {
    const now = Atomics.load(ticks, 0);
    if (now === last && Atomics.load(ticks, 1) === 0) return spent() - since > limitS;
    last = now;
    since = spent();
    return false;
  };
}
