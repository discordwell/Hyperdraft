// The fights of runs people and lookers played, read for fights that cannot end as the measuring player's are
// (fight-ends.ts `RecordedRun`). Each run's fights are found from its own states: a run log replayed action by action
// (runlog-read.ts), or a looker's walk played again by its player. A fight past the reading's fence, or one the run
// stops inside (a person who left it, a walk cut at the cap), is played from its own start twice: by the run's own
// actions (a walk's player plays it again, step for step), and by a player `width` times as wide as the gate's measuring
// player (a walk's: as wide as its own). It is judged as the measuring player's long fights are (`faultOf`): neither
// ends it, the game's; the wider ends it within the fence, the player's.

import type { Action, Game, GameState } from "@yard/core";
import { SCHEMA, cloneState, legalAction, newRun, observe, step } from "@yard/core";
import type { RunLog } from "@yard/protocol";
import { renderObservation, setupOf } from "@yard/protocol";
import type { Bot } from "./bots.ts";
import { flat } from "./bot.ts";
import type { RecordedEnds, RecordedLong, RecordedRun, TurnFence } from "./fight-ends.ts";
import type { FightTurns, Played } from "./fight-ends-read.ts";
import { isLong, judgeLongFight, playFightBy, playFightLog, runFights, runTo, stallWhy } from "./fight-ends-read.ts";
import { STALL_TURNS } from "./harness.ts";
import { widerSpec } from "./player-cause.ts";
import { gameOfLog, loadLogs, readRun } from "./runlog-read.ts";
import type { Trap } from "./soft-lock.ts";
import { playOn, whereItStops } from "./soft-lock.ts";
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

/**
 * A log replayed on this engine from its own setup and actions, none of its hashes held, stopping at its first action
 * this engine does not take; null when this engine cannot start its run or takes none of its actions.
 */
export function replayLoose(base: Game, log: RunLog): { readonly game: Game; readonly start: GameState; readonly steps: { readonly action: Action; readonly events: readonly unknown[]; readonly after: GameState }[] } | null {
  let game: Game;
  let s: GameState;
  try {
    game = gameOfLog(base, log);
    s = newRun(game, setupOf(log.header.setup));
  } catch {
    return null;
  }
  const start = s;
  const steps: { action: Action; events: readonly unknown[]; after: GameState }[] = [];
  for (const entry of log.actions) {
    const legal = legalAction(game, s, entry.key);
    if (legal === null) break;
    const r = step(game, s, legal.action, { events: true });
    if (!r.ok) break;
    steps.push({ action: legal.action, events: r.events, after: r.state });
    s = r.state;
  }
  return steps.length === 0 ? null : { game, start, steps };
}

/**
 * A log a game's own client wrote, read as the engine's (ask beast T7-abandoned-run; the third game's logs were never
 * read): its header names the game by its manifest id (`ids`), where the replay asks for the content's name, and its
 * state schema is the client's save version, the core's schema times a hundred plus the client's own (the third game's
 * client wrote 1301 over core schema 13), and a run with no cold open chosen names it "". Any other log is returned as it
 * is.
 */
export function shellLog<L extends { readonly log: { readonly header: { readonly game: string; readonly build: { readonly schema: number }; readonly setup: object } } }>(game: Game, l: L, ids: readonly string[]): L {
  const h = l.log.header;
  if (!ids.includes(h.game)) return l;
  const schema = Math.floor(h.build.schema / 100) === SCHEMA ? SCHEMA : h.build.schema;
  // A run with no cold open chosen says so with an empty name, where the engine takes none.
  const { coldOpen, ...rest } = h.setup as { readonly coldOpen?: string };
  const setup = coldOpen === "" ? rest : h.setup;
  return { ...l, log: { ...l.log, header: { ...h, game: game.content.name, build: { ...h.build, schema }, setup } } };
}

/**
 * Reads every recorded run for its long fights, judged against the measuring player's `fence`; `spec` is that player's.
 * A run that stops inside a fight is played on from where it stops by that player and the wider one (soft-lock.ts).
 * `ids`: the names a log's header may give the game beside its content's name (the shell writes its manifest id: the
 * third game's logs say "beast" where its content is "beast-probe", and none was read).
 */
export function readRecorded(game: Game, runs: readonly RecordedRun[], spec: BotSpec, fence: TurnFence, width: number, cap = STALL_TURNS, ids: readonly string[] = []): RecordedEnds {
  const read: { run: string; fights: number; unread?: string; loose?: string }[] = [];
  const long: RecordedLong[] = [];
  const left: Trap[] = [];
  for (const r of runs) {
    if (r.kind === "log") {
      const name = `the run ${r.file.split("/").at(-1)}`;
      const { logs: loaded, skipped } = loadLogs(game, [r.file], { commit: null });
      const logs = loaded.map((x) => shellLog(game, x, ids));
      const l = logs[0];
      if (l === undefined) {
        read.push({ run: name, fights: 0, unread: skipped[0]?.reason ?? "not read" });
        continue;
      }
      const got = readRun(game, l, null);
      // A log of this game an older engine wrote is refused at its start state or its schema; its own actions are played
      // on this engine instead, as far as each is legal, and the run is said to be read so (HU check "Not held" 9).
      const loose = got.ok ? null : replayLoose(game, l.log);
      if (!got.ok && loose === null) {
        read.push({ run: name, fights: 0, unread: got.refusal.reason });
        continue;
      }
      const g = got.ok ? got.run.game : loose!.game;
      const met = got.ok ? fightsOfSteps(got.run.steps, got.run.start) : fightsOfSteps(loose!.steps, loose!.start);
      read.push({ run: name, fights: met.length, ...(got.ok ? {} : { loose: `${got.refusal.reason}: read on this engine from its own actions, ${loose!.steps.length} of ${l.log.actions.length} legal` }) });
      const seed = Number(l.log.header.setup.seed);
      const wide = makeBot(g, widerSpec(spec, width));
      for (const m of met.filter((x) => isLong(x, fence))) {
        let i = 0;
        long.push(judgeMet(g, name, seed, m, (start) => playFightBy(g, start, cap, () => m.actions[i++] ?? null), wide, fence, width, cap));
      }
      // The fight the run stops inside: a person who meets a soft lock stops playing (ask beast T7-abandoned-run).
      const stops = met.at(-1);
      if (stops !== undefined && stops.end === "capped") left.push(playOn(g, whereItStops(g, stops.start, stops.actions), makeBot(g, spec), wide, cap, { run: name, seed, fight: stops.fight, width }, stops.start));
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
  return { runs: read, long, ...(left.length > 0 ? { left } : {}) };
}
