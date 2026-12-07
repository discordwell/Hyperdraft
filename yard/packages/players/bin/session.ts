// The session driver: `pnpm play:session <command> --dir D ...`. A model
// player plays a whole run through it, one shell call per batch of actions.
//
//   new     --dir D --seed N [--hard] [--tuning NAME]   start a run in D (NAME: one of the game's tunings; default its own)
//   act     --dir D [--brief] "c1; c2"  apply commands in order; print what happened and the screen
//   show    --dir D [--brief] [--all]   print the screen (--all adds relics, deck and piles)
//   story   --dir D                     reprint the last day's story (office-and-city.md §9.3)
//   replay  --dir D [--to LINE]         rebuild the state from the seed and log, checking every hash
//   replay  --dir D --keys              rebuild it by the logged keys alone, against changed content: where it parts from the log
//   summary --dir D                     the result so far, as JSON, from a replay
//   check   --dir D                     validate D/report.json against the schema and the log
//   turns   --dir D [--fights T,T]      the run as game state, a block a turn: status, options, what was done, what followed
//                                       (BRIEF 5.13); --fights elite,boss keeps only those fights' turns

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { noir, noirStory, toldOf } from "@yard/content-noir";
import type { Game, GameState } from "@yard/core";
import { namedTuningOf, observe, withNamedTuning } from "@yard/core";
import type { LogLine, SessionMeta, Where } from "../src/index.ts";
import {
  FILES,
  ReplayError,
  StoreError,
  applyBatch,
  createStore,
  extras,
  load,
  newSession,
  parseReport,
  readLog,
  readMeta,
  readRejections,
  readShown,
  record,
  recordRejection,
  gitCommit,
  writeSessionRunLog,
  replay,
  replayKeys,
  sessionScreen,
  splitCommands,
  storyText,
  stateHash,
  summarize,
  turnRecord,
  where,
  writeShown,
} from "../src/index.ts";

const GAMES: Record<string, Game> = { noir };

const USAGE = `usage:
  session new     --dir D --seed N [--hard] [--tuning NAME]
  session act     --dir D [--brief] "<command>; <command>; ..."
  session show    --dir D [--brief] [--all]
  session story   --dir D
  session replay  --dir D [--to LINE]
  session replay  --dir D --keys
  session summary --dir D
  session check   --dir D
  session turns   --dir D [--fights elite,boss]`;

class UsageError extends Error {}

type Args = { readonly verb: string; readonly dir: string; readonly flags: ReadonlySet<string>; readonly values: ReadonlyMap<string, string>; readonly rest: readonly string[] };

function parseArgs(argv: readonly string[]): Args {
  const [verb, ...tail] = argv;
  if (verb === undefined) throw new UsageError("no command given");
  const flags = new Set<string>();
  const values = new Map<string, string>();
  const rest: string[] = [];
  for (let i = 0; i < tail.length; i++) {
    const a = tail[i]!;
    if (a === "--dir" || a === "--seed" || a === "--to" || a === "--tuning" || a === "--fights") {
      const v = tail[++i];
      if (v === undefined) throw new UsageError(`${a} needs a value`);
      values.set(a, v);
    } else if (a === "--hard" || a === "--brief" || a === "--all" || a === "--keys") flags.add(a);
    else if (a.startsWith("--")) throw new UsageError(`unknown option ${a}`);
    else rest.push(a);
  }
  const dir = values.get("--dir");
  if (dir === undefined) throw new UsageError("--dir is required");
  return { verb, dir, flags, values, rest };
}

function integer(s: string | undefined, what: string, max: number): number {
  const n = Number(s);
  if (s === undefined || !/^\d+$/.test(s) || !Number.isSafeInteger(n) || n > max) throw new UsageError(`${what} takes a whole number from 0 to ${max}`);
  return n;
}

/** The game a session plays: its game under the session's tuning (BRIEF 5.11). */
function gameOf(meta: Pick<SessionMeta, "game" | "tuning">): Game {
  const g = GAMES[meta.game];
  if (g === undefined) throw new StoreError(`unknown game "${meta.game}"`);
  return meta.tuning === undefined ? g : withNamedTuning(g, meta.tuning);
}

const out = (s: string) => process.stdout.write(`${s}\n`);
// A reader that stops early (`| head`) is not an error.
process.stdout.on("error", (e: NodeJS.ErrnoException) => {
  if (e.code === "EPIPE") process.exit(0);
  throw e;
});

function printScreen(game: Game, dir: string, state: GameState, line: number, brief: boolean): void {
  const screen = sessionScreen(game, state, line, brief, readShown(dir));
  writeShown(dir, screen.shown);
  out(screen.text);
}

function cmdNew(a: Args): void {
  const runSeed = integer(a.values.get("--seed"), "--seed", 0xffffffff);
  const tuning = a.values.get("--tuning");
  const { meta, state } = newSession(noir, "noir", runSeed, a.flags.has("--hard") ? "hard" : "regular", tuning);
  createStore(a.dir, meta, state);
  const game = gameOf(meta);
  out(`New run: seed ${runSeed}, ${meta.difficulty}${meta.tuning === undefined ? "" : `, ${namedTuningOf(game)?.title.toLowerCase() ?? meta.tuning}`}. Its log is ${join(a.dir, FILES.log)}; each action you take is a numbered line there.`);
  out("");
  printScreen(game, a.dir, state, 0, false);
}

function cmdAct(a: Args): void {
  const commands = splitCommands(a.rest.join(";"));
  if (commands.length === 0) throw new UsageError('act needs commands, as in act --dir D "play Jab #2 -> Ragpicker 1; end turn"');
  const meta = readMeta(a.dir);
  const game = gameOf(meta);
  const loaded = load(game, a.dir);
  if (loaded.rebuilt !== null) out(`(${loaded.rebuilt}; it was rebuilt from the log.)`);
  const first = loaded.lines.length + 1;
  // The story between cases (office-and-city.md §9.3): each day-turning step's passages, kept on its log line.
  const story = (before: GameState, after: GameState, action: Parameters<typeof toldOf>[2]["action"], events: Parameters<typeof toldOf>[2]["events"]) =>
    storyText(toldOf(noirStory, game.content, { before: observe(game, before), after: observe(game, after), action, events, last: after.run.lastEncounter })?.told ?? null);
  const batch = applyBatch(game, loaded.state, commands, first, story);
  record(a.dir, batch.lines, batch.state);
  // The session as a run log (BRIEF 5.13), in the format the client and the sim's bots write.
  writeSessionRunLog(game, a.dir, meta, [...loaded.lines, ...batch.lines], gitCommit());
  const brief = a.flags.has("--brief");
  for (const l of batch.lines) {
    out(`[${l.line}] ${l.action}`);
    for (const h of l.happened) out(`  > ${h}`);
    // Full mode prints the day's story once; brief mode prints none, and `story` reprints it.
    if (!brief) for (const s of l.story ?? []) out(s);
  }
  const last = first + batch.lines.length - 1;
  const rest = batch.notApplied.map((c) => `"${c}"`).join(", ");
  const stop = batch.stop;
  if (stop?.stop === "rejected") {
    recordRejection(a.dir, { afterLine: last, command: stop.command, reason: stop.reason, at: where(batch.state) });
    out(`Rejected command ${stop.index + 1} of ${commands.length}, "${stop.command}": ${stop.reason}`);
    out(rest === "" ? "Nothing after it was sent." : `Not applied: ${rest}.`);
    out("The legal actions are at the end of the screen below.");
  } else if (stop?.stop === "interrupted") {
    out(`Stopped after command ${stop.index + 1} of ${commands.length} (line ${last}): ${stop.reason}. Not applied: ${rest}. Read the screen below and send them again if they still fit.`);
  }
  out("");
  printScreen(game, a.dir, batch.state, last, a.flags.has("--brief"));
}

/** `story`: the last day's passages again, from the log. */
function cmdStory(a: Args): void {
  const last = readLog(a.dir).findLast((l) => (l.story ?? []).length > 0);
  if (last === undefined) out("No story yet: it starts when the first case closes.");
  else for (const s of last.story ?? []) out(s);
}

function cmdShow(a: Args): void {
  const meta = readMeta(a.dir);
  const game = gameOf(meta);
  const loaded = load(game, a.dir);
  if (loaded.rebuilt !== null) out(`(${loaded.rebuilt}; it was rebuilt from the log.)`);
  printScreen(game, a.dir, loaded.state, loaded.lines.length, a.flags.has("--brief"));
  if (a.flags.has("--all")) out(extras(game, loaded.state));
}

const whereText = (w: Where): string => `act ${w.act} day ${w.day}, HP ${w.hp}, ${w.screen}${w.turn === null ? "" : ` turn ${w.turn}`}${w.case === null ? "" : ` of ${w.case}`}`;

function cmdReplayKeys(game: Game, meta: SessionMeta, lines: readonly LogLine[]): void {
  const r = replayKeys(game, meta, lines);
  out(`Replayed lines 1 to ${r.replayed} of ${lines.length} from seed ${meta.seed} by their keys alone, with no hash checked.`);
  out(r.drift === null ? "The rebuilt run stood where the log did before every line." : `Before line ${r.drift.line} the run stands elsewhere: logged ${whereText(r.drift.logged)}; now ${whereText(r.drift.now)}.`);
  if (r.stop !== null) out(`Stopped at ${r.stop}.`);
  out("");
  out(sessionScreen(game, r.state, r.replayed, false, { encounter: null, texts: [] }).text);
}

function cmdReplay(a: Args): void {
  const meta = readMeta(a.dir);
  const game = gameOf(meta);
  const lines = readLog(a.dir);
  if (a.flags.has("--keys")) return cmdReplayKeys(game, meta, lines);
  const to = a.values.has("--to") ? integer(a.values.get("--to"), "--to", lines.length) : lines.length;
  const state = replay(game, meta, lines, { to });
  out(`Replayed lines 1 to ${to} of ${lines.length} from seed ${meta.seed}: every hash matches.`);
  if (to === lines.length) {
    const path = join(a.dir, FILES.state);
    const onDisk = existsSync(path) ? stateHash(JSON.parse(readFileSync(path, "utf8")) as GameState) : "missing";
    if (onDisk !== stateHash(state)) throw new ReplayError(`${FILES.state} (${onDisk}) does not match the replayed state (${stateHash(state)})`);
    out(`${FILES.state} matches the replayed state (${stateHash(state)}).`);
  }
  out("");
  out(sessionScreen(game, state, to, false, { encounter: null, texts: [] }).text);
}

function cmdTurns(a: Args): void {
  const meta = readMeta(a.dir);
  const fights = a.values.get("--fights");
  const tiers = fights === undefined ? undefined : new Set(fights.split(",").filter((t) => t !== ""));
  const lines = readLog(a.dir);
  out(`Run ${meta.seed}, ${meta.difficulty}${meta.tuning === undefined ? "" : `, ${meta.tuning}`}: ${lines.length} actions, replayed with every hash checked.`);
  for (const l of turnRecord(GAMES[meta.game]!, meta, lines, tiers === undefined ? {} : { tiers })) out(l);
}

function cmdSummary(a: Args): void {
  const meta = readMeta(a.dir);
  out(JSON.stringify(summarize(gameOf(meta), meta, readLog(a.dir), readRejections(a.dir).length), null, 2));
}

function cmdCheck(a: Args): boolean {
  const meta = readMeta(a.dir);
  const lines = readLog(a.dir);
  const path = join(a.dir, FILES.report);
  if (!existsSync(path)) {
    out(`No ${path} yet.`);
    return false;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf8")) as unknown;
  } catch (e) {
    out(`${path} is not JSON: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
  const parsed = parseReport(raw, lines.length);
  if (!parsed.ok) {
    out(`${path} does not fit the report schema:`);
    for (const e of parsed.errors) out(`  - ${e}`);
    return false;
  }
  const truth = summarize(gameOf(meta), meta, lines, 0).result;
  const said = parsed.value.result.outcome;
  if ((truth === "in progress" ? "unfinished" : truth) !== said) {
    out(`${path}: result.outcome is "${said}", but the log shows the run ${truth === "in progress" ? "unfinished" : truth}.`);
    return false;
  }
  const r = parsed.value;
  out(`${path} is valid: ${r.observations.length} observations, ${r.hardest.length} hardest decisions, ${r.picks.length} picks.`);
  return true;
}

function main(argv: readonly string[]): number {
  try {
    const a = parseArgs(argv);
    switch (a.verb) {
      case "new":
        cmdNew(a);
        return 0;
      case "act":
        cmdAct(a);
        return 0;
      case "show":
        cmdShow(a);
        return 0;
      case "story":
        cmdStory(a);
        return 0;
      case "replay":
        cmdReplay(a);
        return 0;
      case "summary":
        cmdSummary(a);
        return 0;
      case "check":
        return cmdCheck(a) ? 0 : 1;
      case "turns":
        cmdTurns(a);
        return 0;
      default:
        throw new UsageError(`unknown command "${a.verb}"`);
    }
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n${USAGE}\n`);
      return 2;
    }
    if (e instanceof ReplayError) {
      process.stderr.write(`REPLAY FAILED: ${e.message}\n`);
      return 1;
    }
    if (e instanceof StoreError) {
      process.stderr.write(`${e.message}\n`);
      return 1;
    }
    throw e;
  }
}

process.exitCode = main(process.argv.slice(2));
