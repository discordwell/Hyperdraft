// A run of MAKE THEM WORK! through the command line, for a language model: `node packages/players/bin/make-them-work-session.ts VERB --dir D ...`.
// That game stands on packages/run and not on our core, so session.ts can't play it.
//
//   new     --dir D --seed N [--hard]   begins a run in D (whoever plays it must not see this command: its seed says what comes)
//   open    --dir D FILE [NAME]         begins from a saved run: FILE holds one, or several under their names (games/make-them-work/players/states.ts writes them).
//                                       Nor this one, for the file holds the seed
//   show    --dir D [--all] [--moves]   the screen; --all adds his list in its words, the calendar and the rules; --moves what each way to relocate somebody would change
//   show    --dir D --json              the same as data (docs/yard/players/DATA.md, src/mtw/page.ts)
//   act     --dir D "c1; c2; ..."       does them in order, and stops where something new is to be seen; prints what happened, step by step, and the screen.
//                                       A command is a thing to do in words, by its number in the list or by its id in the data
//   try     --dir D [--json] "c"        what one act would do now: both buttons then, with their notes, and both rows. Nothing is done
//   wiki    --dir D [--json] "Lawyer"   what the game's own wiki says of a card, somebody, a word; with no word, what it has
//   summary --dir D                     how the run stands or ended, fight by fight with his patience day by day, as JSON

import { join } from "node:path";
import { splitCommands } from "../src/hold/play.ts";
import { laidOut } from "../src/laid-out.ts";
import { GAME, fightOf, openGame } from "../src/mtw/game.ts";
import type { Mtw } from "../src/mtw/game.ts";
import { mtwPage, triedPage } from "../src/mtw/page-of.ts";
import { play, summarize } from "../src/mtw/play.ts";
import { create, load, record, refuse, savedIn, startOf, stateOf } from "../src/mtw/store.ts";
import type { Meta } from "../src/mtw/store.ts";
import { tell, tellTried } from "../src/mtw/tell.ts";
import { tellWiki, wikiOf } from "../src/mtw/wiki.ts";
import { offersOn, readOf, whyNot } from "../src/mtw/words.ts";
import { FILES, StoreError } from "../src/store.ts";

const USAGE = `usage:
  make-them-work-session new     --dir D --seed N [--hard]
  make-them-work-session open    --dir D FILE [NAME]
  make-them-work-session show    --dir D [--all] [--moves] [--json]
  make-them-work-session act     --dir D [--all] [--json] "<command>; <command>; ..."
  make-them-work-session try     --dir D [--json] "<command>"
  make-them-work-session wiki    --dir D [--json] ["<name or word>"]
  make-them-work-session summary --dir D
A command is a line of the screen's list in its words, as in "Job Offer on the Lawyer; move the Team Lead behind the Lawyer; press the Assistants; end turn", or its id in the data. The first one of a call may be its number.`;
class UsageError extends Error {}

const VERBS = ["new", "open", "show", "act", "try", "wiki", "summary"] as const;
type Verb = (typeof VERBS)[number];
type Args = { readonly verb: Verb; readonly dir: string; readonly flags: ReadonlySet<string>; readonly values: ReadonlyMap<string, string>; readonly rest: readonly string[] };

function parseArgs([verb, ...tail]: readonly string[]): Args {
  if (verb === undefined) throw new UsageError("no command given");
  if (!(VERBS as readonly string[]).includes(verb)) throw new UsageError(`unknown command "${verb}"`);
  const flags = new Set<string>(), values = new Map<string, string>(), rest: string[] = [];
  for (let i = 0; i < tail.length; i++) {
    const a = tail[i]!;
    if (a === "--dir" || a === "--seed" || a === "--game") {
      const v = tail[++i];
      if (v === undefined) throw new UsageError(`${a} needs a value`);
      values.set(a, v);
    } else if (["--hard", "--all", "--json", "--moves"].includes(a)) flags.add(a);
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
const asked = ({ flags }: Args, line: number) => ({ line, all: flags.has("--all") || flags.has("--json"), moves: flags.has("--moves") });

function begin(a: Args, g: Mtw, meta: Meta): void {
  create(a.dir, meta);
  out(`New run on ${meta.difficulty}. Its log is ${join(a.dir, FILES.log)}.\n`);
  out(tell(mtwPage(g, startOf(g, meta), asked(a, 0))));
}
function cmdNew(a: Args, g: Mtw): void {
  const typed = a.values.get("--seed"), seed = Number(typed), game = a.values.get("--game") ?? GAME;
  if (typed === undefined || !/^\d+$/.test(typed) || seed > 0xffffffff) throw new UsageError("--seed takes a whole number from 0 to 4294967295");
  if (game !== GAME) throw new UsageError(`this plays ${GAME} alone: "${game}" is played by session.ts`);
  begin(a, g, { game: GAME, seed, difficulty: a.flags.has("--hard") ? "hard" : "regular" });
}
function cmdOpen(a: Args, g: Mtw): void {
  const [file, name] = a.rest;
  if (file === undefined) throw new UsageError("open needs a file with saved runs, and the name of one where it holds several");
  const start = savedIn(g, file, name);
  begin(a, g, { game: GAME, difficulty: start.difficulty === "hard" ? "hard" : "regular", start });
}
function cmdShow(a: Args, g: Mtw): void {
  const { lines, way } = load(g, a.dir), page = mtwPage(g, way, asked(a, lines.length));
  out(a.flags.has("--json") ? laidOut(page) : tell(page));
}
function cmdAct(a: Args, g: Mtw): void {
  const commands = splitCommands(a.rest.join(";"));
  if (commands.length === 0) throw new UsageError('act needs commands, as in act --dir D "Crate of Cans; press the Lawyer; end turn"');
  const { lines, way } = load(g, a.dir), done = play(g, way, commands, lines.length + 1), last = lines.length + done.lines.length;
  record(a.dir, done.lines);
  if (done.stop?.refused === true) refuse(a.dir, { afterLine: last, command: done.stop.command, reason: done.stop.why });
  const page = mtwPage(g, done.way, asked(a, last));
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
  if (done.stop?.refused === true) out(`Not done, "${done.stop.command}": ${done.stop.why}.${rest === "" ? "" : ` Nor was what came after it: ${rest}.`} What can be done stands on the screen below.`);
  else if (done.stop !== null) out(`Stopped after "${done.stop.command}": ${done.stop.why}. Not done: ${rest}. Read the screen below and send them again if they still fit.`);
  out("");
  out(tell(page));
}
function cmdTry(a: Args, g: Mtw): void {
  const command = a.rest.join(" ").trim(), { way } = load(g, a.dir), f = fightOf(g, stateOf(way));
  if (command === "") throw new UsageError('try needs one command, as in try --dir D "Crate of Cans"');
  if (f === null || f.over !== null) throw new StoreError("try is for a fight: between two of them the page says beside each thing what it brings");
  const r = readOf(offersOn(g, way), command, true);
  if (!r.ok) throw new StoreError(`"${command}": ${whyNot(g, way, command, r.why)}`);
  if (r.offer.kind === "undo") throw new StoreError("undo takes back what was done last: do it, and do that again if you want it");
  const page = triedPage(g, f, r.offer);
  out(a.flags.has("--json") ? laidOut(page) : tellTried(page));
}
function cmdWiki(a: Args, g: Mtw): void {
  const { way } = load(g, a.dir), answer = wikiOf(g, a.rest.join(" ").trim(), g.engine.observe(stateOf(way)).act);
  out(a.flags.has("--json") ? laidOut(answer) : tellWiki(answer));
}
function cmdSummary(a: Args, g: Mtw): void {
  const { lines, way, rejected } = load(g, a.dir);
  out(JSON.stringify(summarize(g, way, lines.length, rejected), null, 2));
}

const DOES: Readonly<Record<Verb, (a: Args, g: Mtw) => void>> = { new: cmdNew, open: cmdOpen, show: cmdShow, act: cmdAct, try: cmdTry, wiki: cmdWiki, summary: cmdSummary };
async function main(argv: readonly string[]): Promise<number> {
  try {
    const a = parseArgs(argv);
    DOES[a.verb](a, await openGame());
    return 0;
  } catch (e) {
    if (e instanceof UsageError) { process.stderr.write(`${e.message}\n${USAGE}\n`); return 2; }
    if (e instanceof StoreError) { process.stderr.write(`${e.message}\n`); return 1; }
    throw e;
  }
}
process.exitCode = await main(process.argv.slice(2));
