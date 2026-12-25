// A run of PUT IT DOWN through the command line, for a language model: `node packages/players/bin/put-it-down-session.ts VERB --dir D ...`.
// That game stands on packages/run and not on our core, so session.ts can't play it.
//
//   new     --dir D --seed N [--hard] [--knows page|all|none]   begins a run in D (whoever plays it must not see this command: its
//                                       seed says what comes; --knows: what look and weigh go by, only what this run has met, or the wiki
//                                       too, the default; none: the run is played without them). --game is taken as session.ts takes it
//   act     --dir D "c1; c2; ..."       does them in order, and stops where something new is to be seen; prints what happened and the screen
//   show    --dir D [--all]             the screen; --all adds the deck in its words, what lies ahead, who they are and the rules in full
//   summary --dir D                     how the run stands or ended, as JSON
//   look    --dir D ["c1; c2" ...]      how a fight goes on if you do these now; with no line, the best few it finds
//   weigh   --dir D                     between fights: the answers on this page, each tried in fights

import { join } from "node:path";
import { splitCommands } from "../src/hold/play.ts";
import { GAME, newRun, openPid } from "../src/pid/game.ts";
import type { Pid } from "../src/pid/game.ts";
import { play, summarize } from "../src/pid/play.ts";
import { rulesText, screenOf } from "../src/pid/screen.ts";
import { create, load, record, refuse } from "../src/pid/store.ts";
import type { Knows, Meta, Way } from "../src/pid/store.ts";
import { FILES, StoreError } from "../src/store.ts";

const USAGE = `usage:
  put-it-down-session new     --dir D --seed N [--hard] [--knows page|all|none]
  put-it-down-session act     --dir D "<command>; <command>; ..."
  put-it-down-session show    --dir D [--all]
  put-it-down-session summary --dir D
  put-it-down-session look    --dir D ["<command>; <command>; ..." ...]
  put-it-down-session weigh   --dir D
A command is a line of the screen's list in its words, as in "Shove at the boy B; her end down to rung 3; end the turn". The first one of a call may be its number.`;
class UsageError extends Error {}

const VERBS = ["new", "act", "show", "summary", "look", "weigh"] as const;
type Verb = (typeof VERBS)[number];
type Args = { readonly verb: Verb; readonly dir: string; readonly flags: ReadonlySet<string>; readonly values: ReadonlyMap<string, string>; readonly rest: readonly string[] };

function parseArgs([verb, ...tail]: readonly string[]): Args {
  if (verb === undefined) throw new UsageError("no command given");
  if (!(VERBS as readonly string[]).includes(verb)) throw new UsageError(`unknown command "${verb}"`);
  const flags = new Set<string>(), values = new Map<string, string>(), rest: string[] = [];
  for (let i = 0; i < tail.length; i++) {
    const a = tail[i]!;
    if (a === "--dir" || a === "--seed" || a === "--game" || a === "--knows") {
      const v = tail[++i];
      if (v === undefined) throw new UsageError(`${a} needs a value`);
      values.set(a, v);
    } else if (a === "--hard" || a === "--all") flags.add(a);
    else if (a.startsWith("--")) throw new UsageError(`unknown option ${a}`);
    else rest.push(a);
  }
  const dir = values.get("--dir");
  if (dir === undefined) throw new UsageError("--dir is required");
  return { verb: verb as Verb, dir, flags, values, rest };
}

const out = (s: string) => process.stdout.write(`${s}\n`);
// A reader that stops early (`| head`) is not an error.
process.stdout.on("error", (e: NodeJS.ErrnoException) => {
  if (e.code === "EPIPE") process.exit(0);
  throw e;
});

/** The screen. The first one of a run has the rules before it: whoever plays did not see the run begin. */
function print(p: Pid, way: Way, line: number, all: boolean): void {
  if (line === 0 && !all) out(`${rulesText(p).join("\n")}\n(show --all prints these again in full, with your deck, everybody here and the building ahead.)\n`);
  out(`After line ${line} of the log.`);
  out(screenOf(p, way, all));
}

function cmdNew(a: Args, p: Pid): void {
  const typed = a.values.get("--seed"), seed = Number(typed), game = a.values.get("--game") ?? GAME, knows = a.values.get("--knows") ?? "all", difficulty = a.flags.has("--hard") ? "hard" : "regular";
  if (typed === undefined || !/^\d+$/.test(typed) || seed > 0xffffffff) throw new UsageError("--seed takes a whole number from 0 to 4294967295");
  if (game !== GAME) throw new UsageError(`this plays ${GAME} alone: "${game}" is played by session.ts`);
  if (knows !== "page" && knows !== "all" && knows !== "none") throw new UsageError(`--knows takes page, all or none: "${knows}"`);
  create(a.dir, { game: GAME, seed, difficulty, knows });
  out(`New run on ${difficulty}. Its log is ${join(a.dir, FILES.log)}.\n`);
  print(p, { difficulty, start: newRun(p, { seed, difficulty }), steps: [] }, 0, false);
}

function cmdAct(a: Args, p: Pid): void {
  const commands = splitCommands(a.rest.join(";"));
  if (commands.length === 0) throw new UsageError('act needs commands, as in act --dir D "Shove at the boy B; her end down to rung 3; end the turn"');
  const { lines, way } = load(p, a.dir), done = play(p, way, commands, lines.length + 1), last = lines.length + done.lines.length;
  record(a.dir, done.lines);
  for (const l of done.lines) {
    out(`[${l.line}] ${l.words}`);
    for (const x of l.happened) out(`  > ${x}`);
  }
  const rest = done.left.map((c) => `"${c}"`).join(", ");
  if (done.stop?.refused === true) {
    refuse(a.dir, { afterLine: last, command: done.stop.command, reason: done.stop.why });
    out(`Not done, "${done.stop.command}": ${done.stop.why}.${rest === "" ? "" : ` Nor was what came after it: ${rest}.`} What can be done stands at the end of the screen below.`);
  } else if (done.stop !== null) out(`Stopped after "${done.stop.command}": ${done.stop.why}. Not done: ${rest}. Read the screen below and send them again if they still fit.`);
  out("");
  print(p, done.way, last, false);
}

function withTools(meta: Meta): Exclude<Knows, "none"> {
  if (meta.knows === "none") throw new UsageError("this run is played without look and weigh");
  return meta.knows;
}
async function cmdLook(a: Args, p: Pid): Promise<void> {
  const { meta, way } = load(p, a.dir), knows = withTools(meta), { look } = await import("../src/pid/tools.ts"), lines = await look(p, way, a.rest, knows);
  out("Nothing has changed. Each line was played on the same deals of what the page hides, and on from there by a quick, plain player, so trust how they compare and not the numbers alone. They are compared by the rungs left in the end; minutes are not in it. Numbers in the middle of the deals (from the tenth lowest to the tenth highest of a hundred): your rungs, and what each of them wants it.");
  if (a.rest.length === 0) out("These are the best it came upon, and there may be a better one: a line of your own is set beside another when look is given both.");
  for (const l of lines) out(l);
}
async function cmdWeigh(a: Args, p: Pid): Promise<void> {
  const { meta, way } = load(p, a.dir), knows = withTools(meta), { weigh } = await import("../src/pid/tools.ts");
  for (const l of (await weigh(p, way, knows)).lines) out(l);
}

async function main(argv: readonly string[]): Promise<number> {
  try {
    const a = parseArgs(argv), p = await openPid();
    if (a.verb === "new") cmdNew(a, p);
    else if (a.verb === "act") cmdAct(a, p);
    else if (a.verb === "look") await cmdLook(a, p);
    else if (a.verb === "weigh") await cmdWeigh(a, p);
    else {
      const { lines, way, rejected } = load(p, a.dir);
      if (a.verb === "show") print(p, way, lines.length, a.flags.has("--all"));
      else out(JSON.stringify(summarize(p, way, lines.length, rejected), null, 2));
    }
    return 0;
  } catch (e) {
    if (e instanceof UsageError) { process.stderr.write(`${e.message}\n${USAGE}\n`); return 2; }
    if (e instanceof StoreError || (e instanceof Error && e.constructor.name === "CannotError")) { process.stderr.write(`${e.message}\n`); return 1; }
    throw e;
  }
}
process.exitCode = await main(process.argv.slice(2));
