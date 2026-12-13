// The fights of runs people and lookers played, read for fights that cannot end as the measuring player's are
// (fight-ends.ts `RecordedRun`). Each run's fights are found from its own states: a run log replayed action by action
// (runlog-read.ts), or a looker's walk played again by its player. A fight past the reading's fence, or one the run
// stops inside (a person who left it, a walk cut at the cap), is played from its own start twice: by the run's own
// actions (a walk's player plays it again, step for step), and by a player `width` times as wide as the gate's measuring
// player (a walk's: as wide as its own). It is judged as the measuring player's long fights are (`faultOf`): neither
// ends it, the game's; the wider ends it within the fence, the player's.

import type { Action, Game, GameState } from "@yard/core";
import { cloneState, observe } from "@yard/core";
import { renderObservation } from "@yard/protocol";
import type { Bot } from "./bots.ts";
import { flat } from "./bot.ts";
import type { RecordedEnds, RecordedLong, RecordedRun, TurnFence } from "./fight-ends.ts";
import type { FightTurns, Played } from "./fight-ends-read.ts";
import { isLong, judgeLongFight, playFightBy, playFightLog, runFights, runTo, stallWhy } from "./fight-ends-read.ts";
import { STALL_TURNS } from "./harness.ts";
import { widerSpec } from "./player-cause.ts";
import { loadLogs, readRun } from "./runlog-read.ts";
import type { BotSpec } from "./task.ts";
import { makeBot } from "./task.ts";

/** A fight of a recorded run: its start, the actions the run took in it, and how it went. */
type Met = FightTurns & { readonly start: GameState; readonly actions: readonly Action[] };

/** The fights of a replayed run's steps, in order; one the run stops inside is "capped" (its player left it there). */
export function fightsOfSteps(steps: readonly { readonly action: Action; readonly events: readonly unknown[]; readonly after: GameState }[], first: GameState): Met[] {
  type Open = { case: string; tier: string; act: number; turns: number; start: GameState; actions: Action[] };
  const out: Met[] = [];
  const at: { open: Open | null } = { open: null };
  const enter = (s: GameState): void => {
    if (s.screen.screen === "encounter") at.open = { case: s.screen.enc.caseId, tier: s.screen.enc.tier, act: s.run.act, turns: s.screen.enc.turn, start: s, actions: [] };
  };
  const close = (end: Met["end"]): void => {
    const o = at.open!;
    out.push({ fight: out.length, case: o.case, tier: o.tier, act: o.act, turns: o.turns, end, start: o.start, actions: o.actions });
    at.open = null;
  };
  enter(first);
  for (const st of steps) {
    at.open?.actions.push(st.action);
    for (const e of flat(st.events as never)) {
      if (e.e === "turnStarted" && at.open !== null) at.open.turns = Math.max(at.open.turns, e.turn);
      else if (e.e === "encounterEnded" && at.open !== null) close(e.result === "victory" ? "won" : "lost");
    }
    if (at.open === null && st.after.screen.screen === "encounter") enter(st.after);
  }
  if (at.open !== null) close("capped");
  return out;
}

/** A long fight of a recorded run, played from its start by the run's own player (`own`) and by `wider`, and judged. */
function judgeMet(game: Game, run: string, seed: number, m: Met, own: (start: GameState) => Played, wider: Bot, fence: TurnFence, width: number, cap: number): RecordedLong {
  const start = cloneState(m.start);
  const mine = own(m.start);
  wider.reset();
  const theirs = playFightLog(game, start, wider, cap);
  const enc = start.screen.screen === "encounter" ? start.screen.enc : null;
  const r = {
    seed,
    fight: m.fight,
    case: m.case,
    name: (enc === null ? undefined : game.content.cases[enc.caseId]?.name) ?? m.case,
    tier: m.tier,
    act: m.act,
    player: mine.play,
    wider: theirs.play,
    why: stallWhy(mine.log, fence.far),
    board: mine.last.screen.screen === "encounter" ? renderObservation(observe(game, mine.last)) : "",
  };
  const j = judgeLongFight(r, fence, width);
  // The run's own player plays the fight here, not the gate's strongest one.
  return { ...j, run, says: `${run}: ${j.says.replaceAll("the strongest player", "the run's own player")}` };
}

/** Reads every recorded run for its long fights, judged against the measuring player's `fence`; `spec` is that player's. */
export function readRecorded(game: Game, runs: readonly RecordedRun[], spec: BotSpec, fence: TurnFence, width: number, cap = STALL_TURNS): RecordedEnds {
  const read: { run: string; fights: number; unread?: string }[] = [];
  const long: RecordedLong[] = [];
  for (const r of runs) {
    if (r.kind === "log") {
      const name = `the run ${r.file.split("/").at(-1)}`;
      const { logs, skipped } = loadLogs(game, [r.file], { commit: null });
      const l = logs[0];
      if (l === undefined) {
        read.push({ run: name, fights: 0, unread: skipped[0]?.reason ?? "not read" });
        continue;
      }
      const got = readRun(game, l, null);
      if (!got.ok) {
        read.push({ run: name, fights: 0, unread: got.refusal.reason });
        continue;
      }
      const g = got.run.game;
      const met = fightsOfSteps(got.run.steps, got.run.start);
      read.push({ run: name, fights: met.length });
      const seed = Number(l.log.header.setup.seed);
      const wide = makeBot(g, widerSpec(spec, width));
      for (const m of met.filter((x) => isLong(x, fence))) {
        let i = 0;
        long.push(judgeMet(g, name, seed, m, (start) => playFightBy(g, start, cap, () => m.actions[i++] ?? null), wide, fence, width, cap));
      }
      continue;
    }
    const bot = makeBot(game, r.spec);
    const fights = runFights(game, r.seed, bot, r.difficulty, cap);
    read.push({ run: r.name, fights: fights.length });
    for (const f of fights.filter((x) => isLong(x, fence))) {
      // The walk to the fight's start leaves its player set as it was there, so it plays the fight again step for step.
      const at = runTo(game, r.seed, bot, r.difficulty, f.fight);
      long.push(judgeMet(game, r.name, r.seed, { ...f, start: at, actions: [] }, (start) => playFightLog(game, start, bot, cap), makeBot(game, widerSpec(r.spec, width)), fence, width, cap));
    }
  }
  return { runs: read, long };
}
