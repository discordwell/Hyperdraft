// A run of PONDEROUS through the command line, for a language model: `node packages/players/bin/broadside-session.ts VERB --dir D ...`.
// That game's engine is its own (games/broadside), so session.ts, which plays the games on our core, cannot play it.
//
//   new     --dir D --seed N [--hard] [--knows page|all|none]   begins a run in D (whoever plays it must not see this command: its
//                                       seed says what comes; --knows: what weigh goes by, only what this run has shown, or the wiki too, the
//                                       default; none: the run is played without look and weigh). --game is taken as well: there is one game here
//   act     --dir D "c1; c2; ..."       does them in order, and stops where something new is to be seen; prints what happened and the screen.
//                                       A command is a thing to do in words, by its number in the list or by its id in the data
//   show    --dir D [--all]             the screen; --all adds the rules, every card and part with its words, and all that lies ahead
//   show    --dir D --json              the same as data, always with everything (docs/yard/players/DATA.md); act --json: what happened and
//                                       then the page, as data. --does, with or without --json: what each order of a fight would do now
//                                       stands beside it
//   summary --dir D                     how the run stands or ended, as JSON
//   look    --dir D ["c1; c2" ...]      how a fight goes on if you do these now; with no line, the best few it finds
//   weigh   --dir D                     between fights: the answers at this stop that change what she fights with, each tried in fights

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { splitCommands } from "../src/hold/play.ts";
import { GAME, openShip } from "../src/ship/game.ts";
import type { Ship } from "../src/ship/game.ts";
import type { Knows } from "../src/hold/store.ts";
import { laidOut } from "../src/laid-out.ts";
import { shipPage } from "../src/ship/page-of.ts";
import type { ShipPage } from "../src/ship/page.ts";
import { play, summarize } from "../src/ship/play.ts";
import { begun, create, load, record, refuse } from "../src/ship/store.ts";
import type { Kept, Meta } from "../src/ship/store.ts";
import { tell } from "../src/ship/tell.ts";
import { FILES, StoreError } from "../src/store.ts";

const USAGE = `usage:
  broadside-session new     --dir D --seed N [--hard] [--knows page|all|none]
  broadside-session act     --dir D [--all | --json] [--does] "<command>; <command>; ..."
  broadside-session show    --dir D [--all | --json] [--does]
  broadside-session summary --dir D
  broadside-session look    --dir D ["<command>; <command>; ..." ...]
  broadside-session weigh   --dir D
A command is a line of the screen's list in its words, as in "Gun at port bow; Fire; End turn", or its id in the data. The first one of a call may be its number.`;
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
    if (["--dir", "--seed", "--game", "--knows"].includes(a)) {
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
async function pageNow({ flags }: Args, g: Ship, kept: Kept, line: number): Promise<ShipPage> {
  const page = shipPage(g, kept, { line, all: flags.has("--all") || flags.has("--json") });
  return flags.has("--does") ? (await import("../src/ship/does.ts")).withDoes(g, kept, page) : page;
}

async function cmdNew(a: Args, g: Ship): Promise<void> {
  const typed = a.values.get("--seed"), seed = Number(typed), knows = a.values.get("--knows") ?? "all", difficulty = a.flags.has("--hard") ? "hard" : "regular";
  if (typed === undefined || !/^\d+$/.test(typed) || seed > 0xffffffff) throw new UsageError("--seed takes a whole number from 0 to 4294967295");
  if (knows !== "page" && knows !== "all" && knows !== "none") throw new UsageError(`--knows takes page, all or none: "${knows}"`);
  const kept = begun(g.run.start(seed, difficulty));
  create(a.dir, { game: GAME, seed, difficulty, knows }, kept);
  out(`New run on ${difficulty}. Its log is ${join(a.dir, FILES.log)}.\n`);
  out(tell(await pageNow(a, g, kept, 0)));
}

async function cmdShow(a: Args, g: Ship): Promise<void> {
  const { lines, kept } = load(g, a.dir), page = await pageNow(a, g, kept, lines.length);
  out(a.flags.has("--json") ? laidOut(page) : tell(page));
}

async function cmdAct(a: Args, g: Ship): Promise<void> {
  const commands = splitCommands(a.rest.join(";"));
  if (commands.length === 0) throw new UsageError('act needs commands, as in act --dir D "Gun at port bow; Fire; End turn"');
  const { lines, kept } = load(g, a.dir), done = play(g, kept, commands, lines.length + 1), last = lines.length + done.lines.length;
  record(a.dir, done.lines, done.kept);
  if (done.stop?.refused === true) refuse(a.dir, { afterLine: last, command: done.stop.command, reason: done.stop.why });
  const page = await pageNow(a, g, done.kept, last);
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

function cmdSummary(a: Args, g: Ship): void {
  const path = join(a.dir, FILES.rejects), rejected = existsSync(path) ? readFileSync(path, "utf8").split("\n").filter((l) => l !== "").length : 0, { meta, lines, kept } = load(g, a.dir);
  out(JSON.stringify(summarize(g, meta, kept.run, lines.length, rejected), null, 2));
}

function withTools({ knows }: Meta): Exclude<Knows, "none"> {
  if (knows === "none") throw new UsageError("this run is played without look and weigh");
  return knows;
}
async function cmdLook(a: Args, g: Ship): Promise<void> {
  const { meta, kept } = load(g, a.dir);
  withTools(meta);
  const { look } = await import("../src/ship/tools.ts"), lines = await look(g, kept.run, a.rest);
  out("Nothing has changed. Each line was played on the same deals of what the page hides, and on from there by quick, plain players on both sides, so trust how they compare and not the numbers alone. Against some captains a loss is up to three times as likely as it says, so take any loss told here as a real danger. The lines are compared by hull; what else a win leaves stands under each. Hull in the middle of the deals (from the tenth lowest to the tenth highest of a hundred):");
  for (const l of lines) out(l);
  // Of 22 recorded turns the game's own heads on both sides lost 20 fights of 100, and the look's players as many; but in one of them it was 67 against 19 (2026-12-26).
  // Of twenty recorded turns what a language model had played was better than its best six times, worse three times, and the same eleven times (2026-12-25).
  if (a.rest.length === 0) out("These are the best it finds by itself, and a line you think out is often better: ask about yours as well.");
}
async function cmdWeigh(a: Args, g: Ship): Promise<void> {
  const { meta, kept } = load(g, a.dir), knows = withTools(meta), { weigh } = await import("../src/ship/tools.ts");
  for (const l of (await weigh(g, kept.run, knows)).lines) out(l);
}

async function main(argv: readonly string[]): Promise<number> {
  try {
    const a = parseArgs(argv), g = await openShip();
    if (a.verb === "new") await cmdNew(a, g);
    else if (a.verb === "act") await cmdAct(a, g);
    else if (a.verb === "show") await cmdShow(a, g);
    else if (a.verb === "summary") cmdSummary(a, g);
    else if (a.verb === "look") await cmdLook(a, g);
    else await cmdWeigh(a, g);
    return 0;
  } catch (e) {
    if (e instanceof UsageError) { process.stderr.write(`${e.message}\n${USAGE}\n`); return 2; }
    if (e instanceof StoreError || (e instanceof Error && e.constructor.name === "CannotError")) { process.stderr.write(`${e.message}\n`); return 1; }
    throw e;
  }
}
process.exitCode = await main(process.argv.slice(2));
