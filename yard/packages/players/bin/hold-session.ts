// A run of HOLD FAST through the command line, for a language model: `node packages/players/bin/hold-session.ts VERB --dir D ...`.
// That game's engine is its own (games/viviston), so session.ts, which plays the games on our core, cannot play it.
//
//   new     --dir D --seed N [--hard] [--knows page|all|none]   begins a run in D (whoever plays it must not see this command: its
//                                       seed says what comes; --knows: what weigh goes by, only what this run has met, or the wiki too, the
//                                       default; none: the run is played without look and weigh)
//   act     --dir D "c1; c2; ..."       does them in order, and stops where something new is to be seen; prints what happened and the screen.
//                                       A command is a thing to do in words, by its number in the list or by its id in the data
//   show    --dir D [--all]             the screen; --all adds the rules, every part, person and arm with its words, and what lies ahead
//   show    --dir D --json              the same as data, always with everything (docs/yard/players/DATA.md); act --json: what happened and
//                                       then the page, as data. --does, with or without --json: what each act of a fight would do now
//                                       stands beside it
//   summary --dir D                     how the run stands or ended, as JSON
//   look    --dir D ["c1; c2" ...]      how a fight goes on if you do these now; with no line, the best few it finds
//   weigh   --dir D                     between fights: the answers on this page, each tried in fights

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { GAME, openHold } from "../src/hold/game.ts";
import type { Hold, RunState } from "../src/hold/game.ts";
import { play, splitCommands, summarize } from "../src/hold/play.ts";
import { holdPage } from "../src/hold/page-of.ts";
import { costsOf, create, load, metaOf, logOf, record, refuse, undoable } from "../src/hold/store.ts";
import type { HoldPage } from "../src/hold/page.ts";
import type { Knows, Line, Meta } from "../src/hold/store.ts";
import { tell } from "../src/hold/tell.ts";
import { laidOut } from "../src/laid-out.ts";
import { FILES, StoreError } from "../src/store.ts";

const USAGE = `usage:
  hold-session new     --dir D --seed N [--hard] [--knows page|all|none]
  hold-session act     --dir D [--all | --json] [--does] "<command>; <command>; ..."
  hold-session show    --dir D [--all | --json] [--does]
  hold-session summary --dir D
  hold-session look    --dir D ["<command>; <command>; ..." ...]
  hold-session weigh   --dir D
A command is a line of the screen's list in its words, as in "Palm a4: take hold of Raider f2; end the turn", or its id in the data. The first one of a call may be its number.
"undo" takes back what was done last, unless it showed something that was hidden.`;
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
    if (a === "--dir" || a === "--seed" || a === "--knows") {
      const v = tail[++i];
      if (v === undefined) throw new UsageError(`${a} needs a value`);
      values.set(a, v);
    } else if (a === "--hard" || a === "--all" || a === "--json" || a === "--does") flags.add(a);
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

/** The page as it was asked for: as data it always has everything. */
async function pageNow({ dir, flags }: Args, h: Hold, state: RunState, lines: readonly Line[]): Promise<HoldPage> {
  const page = holdPage(h, state, { line: lines.length, all: flags.has("--all") || flags.has("--json"), cost: costsOf(h, dir), undoes: undoable(lines)?.words ?? null });
  return flags.has("--does") ? (await import("../src/hold/does.ts")).withDoes(h, state, page) : page;
}

async function cmdNew(a: Args, h: Hold): Promise<void> {
  const typed = a.values.get("--seed"), seed = Number(typed), knows = a.values.get("--knows") ?? "all", difficulty = a.flags.has("--hard") ? "hard" : "regular";
  if (typed === undefined || !/^\d+$/.test(typed) || seed > 0xffffffff) throw new UsageError("--seed takes a whole number from 0 to 4294967295");
  if (knows !== "page" && knows !== "all" && knows !== "none") throw new UsageError(`--knows takes page, all or none: "${knows}"`);
  const state = h.run.newRun({ seed, difficulty });
  create(a.dir, { game: GAME, seed, difficulty, knows }, state);
  out(`New run on ${difficulty}. Its log is ${join(a.dir, FILES.log)}.\n`);
  out(tell(await pageNow(a, h, state, [])));
}

async function cmdShow(a: Args, h: Hold): Promise<void> {
  const { lines, state } = load(h, a.dir), page = await pageNow(a, h, state, lines);
  out(a.flags.has("--json") ? laidOut(page) : tell(page));
}

async function cmdAct(a: Args, h: Hold): Promise<void> {
  const commands = splitCommands(a.rest.join(";"));
  if (commands.length === 0) throw new UsageError('act needs commands, as in act --dir D "Palm a4: take hold of Raider f2; end the turn"');
  const run = load(h, a.dir), done = play(h, run, commands), lines = [...run.lines, ...done.lines];
  record(a.dir, done.lines, done.state);
  if (done.stop?.refused === true) refuse(a.dir, { afterLine: lines.length, command: done.stop.command, reason: done.stop.why });
  const page = await pageNow(a, h, done.state, lines);
  if (a.flags.has("--json")) {
    const did = done.lines.map(({ line, words, happened }) => ({ line, act: words, happened }));
    out(laidOut({ did, ...(done.stop === null ? {} : { stopped: { ...done.stop, notDone: done.left } }), page }));
    return;
  }
  for (const l of done.lines) {
    out(`[${l.line}] ${l.words}`);
    for (const x of l.happened) out(`  > ${x}`);
  }
  const rest = done.left.map((c) => `"${c}"`).join(", ");
  if (done.stop?.refused === true) {
    out(`Not done, "${done.stop.command}": ${done.stop.why}.${rest === "" ? "" : ` Nor was what came after it: ${rest}.`} What can be done stands at the end of the screen below.`);
  } else if (done.stop !== null) out(`Stopped after "${done.stop.command}": ${done.stop.why}. Not done: ${rest}. Read the screen below and send them again if they still fit.`);
  out("");
  out(tell(page));
}

function cmdSummary(a: Args, h: Hold): void {
  const path = join(a.dir, FILES.rejects), rejected = existsSync(path) ? readFileSync(path, "utf8").split("\n").filter((l) => l !== "").length : 0;
  out(JSON.stringify(summarize(h, metaOf(a.dir), logOf(a.dir), rejected), null, 2));
}

function withTools(meta: Meta): Exclude<Knows, "none"> {
  if (meta.knows === "none") throw new UsageError("this run is played without look and weigh");
  return meta.knows;
}
async function cmdLook(a: Args, h: Hold): Promise<void> {
  const { meta, state } = load(h, a.dir);
  withTools(meta);
  const { look } = await import("../src/hold/tools.ts"), lines = await look(h, state, a.rest);
  out("Nothing has changed. Each line was played on the same deals of what the page hides, and on from there by a quick, plain player, so trust how they compare and not the numbers alone. They are compared by blood; what a win brings home stands under each. Blood in the middle of the deals (from the tenth lowest to the tenth highest of a hundred):");
  for (const l of lines) out(l);
}
async function cmdWeigh(a: Args, h: Hold): Promise<void> {
  const { meta, state } = load(h, a.dir), knows = withTools(meta), { weigh } = await import("../src/hold/tools.ts");
  for (const l of (await weigh(h, state, knows)).lines) out(l);
}

async function main(argv: readonly string[]): Promise<number> {
  try {
    const a = parseArgs(argv), h = await openHold();
    if (a.verb === "new") await cmdNew(a, h);
    else if (a.verb === "act") await cmdAct(a, h);
    else if (a.verb === "show") await cmdShow(a, h);
    else if (a.verb === "summary") cmdSummary(a, h);
    else if (a.verb === "look") await cmdLook(a, h);
    else await cmdWeigh(a, h);
    return 0;
  } catch (e) {
    if (e instanceof UsageError) { process.stderr.write(`${e.message}\n${USAGE}\n`); return 2; }
    if (e instanceof StoreError || (e instanceof Error && e.constructor.name === "CannotError")) { process.stderr.write(`${e.message}\n`); return 1; }
    throw e;
  }
}
process.exitCode = await main(process.argv.slice(2));
