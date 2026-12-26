// The session driver: `pnpm play:session <command> --dir D ...`. A model
// player plays a whole run through it, one shell call per batch of actions.
//
//   new     --dir D --seed N [--hard] [--game ID] [--tuning NAME] [--arm FORK:ARM] [--knows page|all|none]   start a run in D
//                                       (whoever plays it must not see this command: its seed says what comes)
//                                       (the game by its manifest, default four-dollars; NAME: one of the game's
//                                       tunings, default its own; --arm: an arm of a fork of the game's bible/forks.json,
//                                       its content paths set, so a player seat plays every arm, ask beast T5-armplay; --knows: what look and weigh go by,
//                                       only what the pages of this run have shown, or the wiki too, which is the default; none: without them)
//   act     --dir D [--brief] "c1; c2"  apply commands in order; print what happened and the screen. A command is an act in words,
//                                       by its number in the list or by its id in the data
//   show    --dir D [--brief] [--all]   print the screen (--all adds relics, deck, piles and the map, and tells every word on it again)
//   show    --dir D --json              the same as data, always with everything (docs/yard/players/DATA.md); act --json: what
//                                       happened and then the page, as data. --does, with or without --json: what each act of
//                                       a fight would do now stands beside it, as `try` says it
//   story   --dir D                     reprint the last day's story (office-and-city.md §9.3)
//   replay  --dir D [--to LINE]         rebuild the state from the seed and log, checking every hash
//   replay  --dir D --keys              rebuild it by the logged keys alone, against changed content: where it parts from the log
//   summary --dir D                     the result so far, as JSON, from a replay
//   check   --dir D                     validate D/report.json against the schema and the log
//   turns   --dir D [--fights T,T]      the run as game state, a block a turn: status, options, what was done, what followed
//                                       (BRIEF 5.13); --fights elite,boss keeps only those fights' turns
//   forecast --dir D "<end of turn>"    what that end of the turn would do now, said, changing nothing (a game whose pack
//                                       exports forecastWork: delve's Work, T5 r3)
//   try     --dir D "<command>"         what one action of a fight would do now, said, changing nothing
//   look    --dir D ["c1; c2" "c3" ...] how a fight goes on from here if you do these now: each line played on the same deals of all
//                                       that the page hides, by a quick player after your words, the next turns told and the
//                                       fight's end (@yard/sim ahead.ts, BRIEF 5.172); with no line, the best few it finds
//   wiki    --dir D [--json] "Firewall" what the game's own wiki says of a thing by its name: a foe with its turns, a card and what
//                                       it becomes, a word, an event; or its answer to a question. The first time in a run it takes
//                                       up to 40 seconds. What its page keeps back until the run has met it is told with --anyway
//   weigh   --dir D                     the answers on a screen between fights that change the deck or the relics, each tried in
//                                       the same fights that are still to come (@yard/sim weigh.ts, BRIEF 5.172)
//
// Every command after `new` plays the game the run's meta names, under the tuning it names. The story between cases is
// the pack's, where its manifest names one; a game with none plays without it and says so.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Story, toldOf } from "@yard/content-noir";
import type { Game, GameState } from "@yard/core";
import { applyOverrides, contentHash, namedTuningOf, observe, withNamedTuning } from "@yard/core";
import { DEFAULT_GAME, ManifestError, gameArg, onCore, packUrl, readManifest } from "../../core/node/manifest.ts";
import type { Entries, Reached } from "../../wiki/src/entries.ts";
import { loadTermsFile } from "../../wiki/src/load-terms.ts";
import { actionNames, aheadText, parseCommand, renderIntro } from "@yard/protocol";
import type { Shown } from "@yard/sim";
import type { ForecastWork, LogLine, PageWords, ScreenOptions, SessionMeta, Where } from "../src/index.ts";
import {
  FILES,
  NOTHING_SHOWN,
  ReplayError,
  StoreError,
  applyBatch,
  createStore,
  forecastText,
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
  hiddenIn,
  writeSessionRunLog,
  replay,
  replayKeys,
  laidOut,
  sessionScreen,
  foeBookOf,
  splitCommands,
  noStoryYet,
  pageNow,
  pageWords,
  storyText,
  stateHash,
  summarize,
  tellWiki,
  turnRecord,
  where,
  wikiOf,
  writeShown,
} from "../src/index.ts";

/** A game the session plays: its manifest's id, its Game, the words its page explains, the story between cases and the forecast where the pack has them. */
type Played = { readonly id: string; readonly game: Game; readonly page: PageWords | null; readonly story: StoryOf | null; readonly forecast: ForecastWork | null };
type StoryOf = NonNullable<Parameters<typeof applyBatch>[4]>;

/** Runs begun before games had manifests name the first game by its content's name. */
const OLD_NAMES: Readonly<Record<string, string>> = { noir: DEFAULT_GAME };

async function played(name: string): Promise<Played> {
  const m = onCore(readManifest(OLD_NAMES[name] ?? name));
  const pack = (await import(packUrl(m))) as Record<string, unknown>;
  const game = pack[m.pack.export] as Game | undefined;
  if (game === undefined) throw new ManifestError(`${m.pack.module} has no export ${m.pack.export}`);
  const told = pack["toldOf"] as typeof toldOf | undefined;
  const story = m.story === undefined ? undefined : (pack[m.story] as Story | undefined);
  if (m.story !== undefined && (told === undefined || story === undefined)) throw new ManifestError(`${m.pack.module} must export toldOf and ${m.story}, the story yard/games/${m.id}/game.json names`);
  const file = await loadTermsFile(m);
  return {
    id: m.id,
    game,
    page: file === null ? null : { ...pageWords(game, m.title, file), foes: await foeBookOf(m) },
    forecast: (pack["forecastWork"] as ForecastWork | undefined) ?? null,
    // The story between cases (office-and-city.md §9.3): each day-turning step's passages, kept on its log line.
    story:
      told === undefined || story === undefined
        ? null
        : (before, after, action, events) => storyText(told(story, game.content, { before: observe(game, before), after: observe(game, after), action, events, last: after.run.lastEncounter })?.told ?? null),
  };
}

/**
 * An arm of a fork (the game's bible/forks.json; ask beast T5-armplay): `new --arm FORK:ARM` plays the game with the arm's
 * content paths set, and names it in the run's folder (`arm.json`), so every later command plays the same. A size arm
 * sizes a measure's fights, not the game, and is refused by name.
 */
const ARM_FILE = "arm.json";

function withArm(p: Played, a: Args): Played {
  const named = a.values.get("--arm") ?? (existsSync(join(a.dir, ARM_FILE)) ? (JSON.parse(readFileSync(join(a.dir, ARM_FILE), "utf8")) as { arm: string }).arm : undefined);
  if (named === undefined) return p;
  const [forkId, armName] = named.split(":");
  if (forkId === undefined || armName === undefined || forkId === "" || armName === "") throw new UsageError(`--arm takes FORK:ARM, as in --arm door-price:one-a-bar: "${named}"`);
  const m = readManifest(p.id);
  const file = join(m.root, "yard", "games", m.id, "bible", "forks.json");
  if (!existsSync(file)) throw new UsageError(`${m.id} has no forks (yard/games/${m.id}/bible/forks.json)`);
  // A size arm grows the measure's population, not the game: `size` (a number) or `sizes` (beast's fork gate, round 2:
  // `bossAs`, `count`), each read by the game's own forks runner.
  type Arm = { readonly name: string; readonly sets: Readonly<Record<string, unknown>>; readonly size?: number; readonly sizes?: Readonly<Record<string, unknown>> };
  const forks = (JSON.parse(readFileSync(file, "utf8")) as { forks: readonly { readonly id: string; readonly arms: readonly Arm[] }[] }).forks;
  const fork = forks.find((f) => f.id === forkId);
  if (fork === undefined) throw new UsageError(`${m.id} has no fork "${forkId}"; its forks are ${forks.map((f) => f.id).join(", ")}`);
  const arm = fork.arms.find((x) => x.name === armName);
  if (arm === undefined) throw new UsageError(`fork ${forkId} has no arm "${armName}"; its arms are ${fork.arms.map((x) => x.name).join(", ")}`);
  if (arm.size !== undefined || arm.sizes !== undefined)
    throw new UsageError(`arm ${named} sizes the measure's fights (${arm.size !== undefined ? `size ${arm.size}` : `sizes ${JSON.stringify(arm.sizes)}`}), not the game: a run plays the game as it is`);
  if (a.verb === "new" && !existsSync(join(a.dir, FILES.meta))) {
    mkdirSync(a.dir, { recursive: true });
    writeFileSync(join(a.dir, ARM_FILE), `${JSON.stringify({ arm: named })}\n`);
  }
  const content = Object.entries(arm.sets).map(([path, value]) => ({ path: path.split("."), value }));
  return content.length === 0 ? p : { ...p, game: applyOverrides(p.game, { tuning: [], content }) };
}

const USAGE = `usage:
  session new     --dir D --seed N [--hard] [--game ID] [--tuning NAME] [--arm FORK:ARM] [--knows page|all|none]
  session act     --dir D [--brief | --json] [--does] "<command>; <command>; ..."
  session show    --dir D [--brief | --all | --json] [--does]
  session story   --dir D
  session replay  --dir D [--to LINE]
  session replay  --dir D --keys
  session summary --dir D
  session check   --dir D
  session turns   --dir D [--fights elite,boss]
  session forecast --dir D "<end of turn>"
  session try     --dir D "<command>"
  session look    --dir D ["<command>; <command>; ..." ...]
  session wiki    --dir D [--json] [--anyway] "<name or question>"
  session weigh   --dir D`;

class UsageError extends Error {}

// The one list of verbs: parseArgs refuses any other, and main's switch must answer each (its default is `never`), so a
// verb with a case but no entry here, or the reverse, does not compile (`turns` was refused that way, trunk check B).
const VERBS = ["new", "act", "show", "story", "replay", "summary", "check", "turns", "forecast", "try", "look", "weigh", "wiki"] as const;
type Verb = (typeof VERBS)[number];
const isVerb = (s: string): s is Verb => (VERBS as readonly string[]).includes(s);

type Args = { readonly verb: Verb; readonly dir: string; readonly flags: ReadonlySet<string>; readonly values: ReadonlyMap<string, string>; readonly rest: readonly string[] };

function parseArgs(argv: readonly string[]): Args {
  const [verb, ...tail] = argv;
  if (verb === undefined) throw new UsageError("no command given");
  if (!isVerb(verb)) throw new UsageError(`unknown command "${verb}"`);
  const flags = new Set<string>();
  const values = new Map<string, string>();
  const rest: string[] = [];
  for (let i = 0; i < tail.length; i++) {
    const a = tail[i]!;
    if (a === "--dir" || a === "--seed" || a === "--to" || a === "--game" || a === "--tuning" || a === "--fights" || a === "--arm" || a === "--knows") {
      const v = tail[++i];
      if (v === undefined) throw new UsageError(`${a} needs a value`);
      values.set(a, v);
    } else if (a === "--hard" || a === "--brief" || a === "--all" || a === "--keys" || a === "--json" || a === "--does" || a === "--anyway") flags.add(a);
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

/** The game a session plays: the run's game under the run's tuning (BRIEF 5.11). */
function gameOf(p: Played, meta: Pick<SessionMeta, "tuning">): Game {
  return meta.tuning === undefined ? p.game : withNamedTuning(p.game, meta.tuning);
}

const out = (s: string) => process.stdout.write(`${s}\n`);
// A reader that stops early (`| head`) is not an error.
process.stdout.on("error", (e: NodeJS.ErrnoException) => {
  if (e.code === "EPIPE") process.exit(0);
  throw e;
});

/**
 * The screen's last line where the game forecasts a turn's end: how to ask for it before paying for it (LN32 (4)), with the
 * first end of the turn that the screen names. Regression (a test player of Last Train, 2026-12-25): it spoke of a Work, which is Delve!'s.
 */
function forecastHint(game: Game, state: GameState): { readonly hint?: string } {
  const end = actionNames(observe(game, state)).find((n) => n.legal.action.t === "endTurn" && n.legal.action.payload !== "");
  return end === undefined ? {} : { hint: `To see what an end of the turn would do before you take it: session forecast --dir D "${end.name}"` };
}

function screenOf(game: Game, p: Played, dir: string, state: GameState, line: number, o: ScreenOptions = {}): ReturnType<typeof sessionScreen> {
  const screen = sessionScreen(game, state, line, readShown(dir), { page: p.page, ...(p.forecast !== null && state.screen.screen === "encounter" ? forecastHint(game, state) : {}), ...o });
  writeShown(dir, screen.shown);
  return screen;
}

/** Which page a command asked for. */
const optionsOf = ({ flags }: Args): ScreenOptions => ({ brief: flags.has("--brief") && !flags.has("--json"), all: flags.has("--all") || flags.has("--json"), does: flags.has("--does") });

/** What is said beside the page and is no part of it: with `--json` it goes where it does not stand in the data's way. */
const aside = (a: Args, s: string): void => void (a.flags.has("--json") ? process.stderr : process.stdout).write(`${s}\n`);

function cmdNew(a: Args, p: Played): void {
  const runSeed = integer(a.values.get("--seed"), "--seed", 0xffffffff);
  const tuning = a.values.get("--tuning"), knows = a.values.get("--knows") ?? "all";
  if (knows !== "page" && knows !== "all" && knows !== "none") throw new UsageError(`--knows takes page, all or none: "${knows}"`);
  const { meta, state } = newSession(p.game, p.id, runSeed, a.flags.has("--hard") ? "hard" : "regular", tuning);
  createStore(a.dir, knows === "all" ? meta : { ...meta, knows }, state);
  const game = gameOf(p, meta);
  out(`New run: ${meta.difficulty}${meta.tuning === undefined ? "" : `, ${namedTuningOf(game)?.title.toLowerCase() ?? meta.tuning}`}. Its log is ${join(a.dir, FILES.log)}; each action you take is a numbered line there.`);
  out("");
  // The run opens on the pack's introduction, as the text game's and the shell's do, so a seat never meets the story cold.
  const intro = renderIntro(game.content.intro);
  if (intro !== null) out(`${intro}\n`);
  out(screenOf(game, p, a.dir, state, 0).text);
}

function cmdAct(a: Args, p: Played): void {
  const commands = splitCommands(a.rest.join(";"));
  if (commands.length === 0) throw new UsageError('act needs commands, as in act --dir D "play Jab #2 -> Ragpicker 1; end turn"');
  const meta = readMeta(a.dir);
  const game = gameOf(p, meta);
  const loaded = load(game, a.dir);
  if (loaded.rebuilt !== null) aside(a, `(${loaded.rebuilt}; it was rebuilt from the log.)`);
  const first = loaded.lines.length + 1;
  const batch = applyBatch(game, loaded.state, commands, first, p.story);
  record(a.dir, batch.lines, batch.state);
  // The session as a run log (BRIEF 5.13), in the format the client and the sim's bots write.
  writeSessionRunLog(game, a.dir, meta, [...loaded.lines, ...batch.lines], gitCommit());
  const brief = a.flags.has("--brief"), last = first + batch.lines.length - 1, { stop } = batch;
  if (stop?.stop === "rejected") recordRejection(a.dir, { afterLine: last, command: stop.command, reason: stop.reason, at: where(batch.state) });
  const page = { ...optionsOf(a), above: batch.lines.flatMap((l) => l.happened) };
  if (a.flags.has("--json")) {
    const did = batch.lines.map((l) => ({ line: l.line, act: l.action, happened: l.happened, ...(l.story === undefined ? {} : { story: l.story }) }));
    out(laidOut({ did, ...(stop === null ? {} : { stopped: { command: stop.command, refused: stop.stop === "rejected", why: stop.reason, notDone: batch.notApplied } }), page: screenOf(game, p, a.dir, batch.state, last, page).page }));
    return;
  }
  for (const l of batch.lines) {
    out(`[${l.line}] ${l.action}`);
    for (const h of l.happened) out(`  > ${h}`);
    // Full mode prints the day's story once; brief mode prints none, and `story` reprints it.
    if (!brief) for (const s of l.story ?? []) out(s);
  }
  const rest = batch.notApplied.map((c) => `"${c}"`).join(", ");
  if (stop?.stop === "rejected") {
    out(`Rejected command ${stop.index + 1} of ${commands.length}, "${stop.command}": ${stop.reason}`);
    out(rest === "" ? "Nothing after it was sent." : `Not applied: ${rest}.`);
    out("The legal actions are at the end of the screen below.");
  } else if (stop?.stop === "interrupted") {
    out(`Stopped after command ${stop.index + 1} of ${commands.length} (line ${last}): ${stop.reason}. Not applied: ${rest}. Read the screen below and send them again if they still fit.`);
  }
  out("");
  out(screenOf(game, p, a.dir, batch.state, last, page).text);
}

/** `story`: the last day's passages again, from the log; before any, when the game's story starts. */
function cmdStory(a: Args, p: Played): void {
  // The last day's story, or, for a game told by its map's scenes, the last scene a step played (ask delve
  // A1-story-command), whichever came later.
  const last = readLog(a.dir).findLast((l) => (l.story ?? []).length > 0 || (l.scenes ?? []).length > 0);
  if (last === undefined) out(noStoryYet(p.game));
  else for (const s of (last.story ?? []).length > 0 ? last.story! : last.scenes!) out(s);
}

function cmdShow(a: Args, p: Played): void {
  const game = gameOf(p, readMeta(a.dir));
  const loaded = load(game, a.dir);
  if (loaded.rebuilt !== null) aside(a, `(${loaded.rebuilt}; it was rebuilt from the log.)`);
  const screen = screenOf(game, p, a.dir, loaded.state, loaded.lines.length, optionsOf(a));
  out(a.flags.has("--json") ? laidOut(screen.page) : screen.text);
}

/** `forecast`: what an end of the turn would do now, from the pack's forecast, with nothing logged or changed. */
function cmdForecast(a: Args, p: Played): void {
  const typed = a.rest.join(" ").trim();
  if (typed === "") throw new UsageError('forecast needs an end of the turn, as in forecast --dir D "Work: Pick #1 on 1, Chisel #4 on 2"');
  if (p.forecast === null) throw new UsageError(`${p.id} has no forecast: its pack exports no forecastWork`);
  const game = gameOf(p, readMeta(a.dir));
  const loaded = load(game, a.dir);
  if (loaded.rebuilt !== null) out(`(${loaded.rebuilt}; it was rebuilt from the log.)`);
  for (const l of forecastText(game, loaded.state, typed, p.forecast)) out(l);
}

/** `try`: what an action of the fight would do now, with nothing logged or changed. */
function cmdTry(a: Args, p: Played): void {
  const typed = a.rest.join(" ").trim();
  if (typed === "") throw new UsageError('try needs an action, as in try --dir D "play Jab"');
  const game = gameOf(p, readMeta(a.dir));
  const loaded = load(game, a.dir);
  if (loaded.rebuilt !== null) out(`(${loaded.rebuilt}; it was rebuilt from the log.)`);
  for (const l of aheadText(game, loaded.state, typed, pageNow(game, p.page))) out(l);
}

function withTools(meta: SessionMeta): void {
  if (meta.knows === "none") throw new UsageError("this run is played without look and weigh");
}

/** What this run's pages have shown, for tools that may know no more (`new --knows page`). */
async function shownBy(p: Played, meta: SessionMeta, lines: readonly LogLine[], state: GameState): Promise<Shown> {
  const { Shown } = await import("@yard/sim"), shown = new Shown(gameOf(p, meta), meta.game);
  replay(p.game, meta, lines, { visit: ({ before }) => shown.see(before) });
  shown.see(state);
  return shown;
}

/** `look`: what each of these lines comes to, or the best few there are, with nothing logged or changed. */
async function cmdLook(a: Args, p: Played): Promise<void> {
  const meta = readMeta(a.dir), game = gameOf(p, meta), { state, lines, rebuilt } = load(game, a.dir);
  if (rebuilt !== null) out(`(${rebuilt}; it was rebuilt from the log.)`);
  withTools(meta);
  if (state.screen.screen !== "encounter") throw new UsageError("look needs a fight on the screen");
  // The tool costs the sim's modules, which no other command needs.
  const { coreDoor, findLines, lookAhead, tellLook } = await import("@yard/sim");
  const known = meta.knows === "page" ? (await shownBy(p, meta, lines, state)).known() : [game], door = coreDoor(known[0]!, meta.game, known);
  const keysOf = (typed: string): string[] => {
    let at = door.might(state, 0);
    return splitCommands(typed).map((command, i, all) => {
      const obs = observe(game, at), parsed = parseCommand(command, actionNames(obs), obs, game);
      if (!parsed.ok) throw new UsageError(`"${command}" in "${typed}": ${parsed.error}`);
      at = door.play(at, parsed.legal.key);
      if (door.ends(parsed.legal.key) && i < all.length - 1) throw new UsageError(`"${typed}": a line is one turn, and it ends with "${command}"`);
      return parsed.legal.key;
    });
  };
  const looks = a.rest.length === 0 ? findLines(door, state) : lookAhead(door, state, a.rest.map(keysOf));
  out("Nothing has changed. Each line was played on the same deals of what the page hides, and on from there by a quick, plain player, so trust how they compare and not the numbers alone. Health in the middle of the deals (from the tenth lowest to the tenth highest of a hundred):");
  const kept = door.saves?.(state) ?? [];
  if (kept.length > 0) out(`Saved for later fights: ${kept.map((key) => door.says(state, key)).join("; ")}. The lines found here do it only where you would die without. To see what it does now, ask with a line that has it.`);
  // In the words a player types, for the next command.
  const typed = (at: GameState, key: string): string => actionNames(observe(game, at)).find((n) => n.legal.key === key)?.name ?? door.says(at, key);
  for (const l of tellLook(door, state, looks, typed)) out(l);
}

/** `weigh`: what each answer on this screen makes of the fights to come, with nothing logged or changed. */
async function cmdWeigh(a: Args, p: Played): Promise<void> {
  const meta = readMeta(a.dir), game = gameOf(p, meta), { state, lines, rebuilt } = load(game, a.dir);
  if (rebuilt !== null) out(`(${rebuilt}; it was rebuilt from the log.)`);
  withTools(meta);
  if (state.screen.screen === "encounter" || state.screen.screen === "over") throw new UsageError("weigh needs a screen between two fights; in a fight there is look");
  const { tellWeighed, weighChoice, weighWide } = await import("@yard/sim"), m = readManifest(p.id);
  const by = meta.knows === "page" ? (await shownBy(p, meta, lines, state)).fights(state.run.act) : undefined;
  if (by?.length === 0) {
    out("You have met nobody yet, so there is no fight to try an answer in.");
    return;
  }
  // Its threads find the game by its manifest, so an arm laid over it is weighed here, on one.
  const tried = existsSync(join(a.dir, ARM_FILE)) ? weighChoice(game, state, {}, {}, by) : await weighWide(game, { module: packUrl(m), export: m.pack.export, ...(meta.tuning === undefined ? {} : { tuning: meta.tuning }) }, state, by), named = actionNames(observe(game, state));
  if (tried.length < 2) {
    out("No answer on this screen changes the deck or the relics.");
    return;
  }
  out(`Nothing has changed. Each answer fought the same fights with the same luck, from full health: what a rest, money or anything else outside a fight is worth is not in it, nor what two answers would do together. ${by === undefined ? "They are the fights that can still come" : `They are ${foughtBy(game, by)}`}. All but the plain ones were fought ${by === undefined ? "with the cards a run gets until then, " : ""}by foes just as strong as this deck can match: so it says who is ahead, and not how such a fight will end:`);
  for (const l of tellWeighed(tried, (key) => named.find((n) => n.legal.key === key)?.name ?? key)) out(`  ${l}`);
}

/** The game's wiki as its page has it, made once for a run and kept with it: every fight of the game is played for it. */
async function entriesOf(p: Played, a: Args): Promise<Entries> {
  const at = join(hiddenIn(a.dir), `wiki-${contentHash(p.game.content)}.json`);
  if (existsSync(at)) return JSON.parse(readFileSync(at, "utf8")) as Entries;
  const [{ entriesFrom }, { buildEntries }] = await Promise.all([import("../../wiki/bin/entries.ts"), import("../../wiki/src/build-entries.ts")]);
  // Without how likely one sees each thing, which takes the longest.
  const from = await entriesFrom(readManifest(p.id), { odds: false }).catch((e: unknown) => {
    throw new StoreError(`${p.id}'s wiki cannot be made here, where a part of its page is missing: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
  });
  const made = buildEntries(from);
  writeFileSync(at, JSON.stringify(made));
  return made;
}

/** How far a run has come: its act, and the foes that have stood in it, for which the log is played again only if they are asked for. */
function reachedIn(p: Played, meta: SessionMeta, { state, lines }: Pick<ReturnType<typeof load>, "state" | "lines">): Reached {
  let met: Set<string> | null = null;
  const seen = (into: Set<string>, { screen: s }: GameState): void => void (s.screen === "encounter" && s.enc.enemies.forEach((x) => into.add(x.enemy)));
  const all = (): Set<string> => {
    const foes = new Set<string>();
    replay(p.game, meta, lines, { visit: ({ before }) => seen(foes, before) });
    seen(foes, state);
    return foes;
  };
  return { act: state.run.act, met: { has: (id) => (met ??= all()).has(id) } };
}

/** `wiki`: what the game's own wiki says of a thing. */
async function cmdWiki(a: Args, p: Played): Promise<void> {
  const asked = a.rest.join(" ").trim(), meta = readMeta(a.dir);
  if (asked === "") throw new UsageError('wiki needs a name or a question, as in wiki --dir D "Block"');
  if (meta.knows === "page") throw new UsageError("this run knows only what its own pages have shown, and not the wiki");
  if (meta.tuning !== undefined || existsSync(join(a.dir, ARM_FILE))) aside(a, "(The wiki tells the game as it is, and this run plays it otherwise: a number may differ.)");
  const run = load(gameOf(p, meta), a.dir), { screen } = run.state;
  const answer = wikiOf(await entriesOf(p, a), asked, { hard: meta.difficulty === "hard", fight: screen.screen === "encounter" ? screen.enc.caseId : undefined, reached: reachedIn(p, meta, run), anyway: a.flags.has("--anyway") });
  out(a.flags.has("--json") ? laidOut(answer) : tellWiki(answer));
}

/** The fights that a run has met and what was made of them, in words. */
function foughtBy(game: Game, by: ReturnType<Shown["fights"]>): string {
  const KINDS = { plain: "a plain one", hard: "a hard one", boss: "a boss", ready: "the next act" } as const;
  const nameOf = (t: (typeof by)[number]): string => game.content.cases[t.caseId]!.name, as = by.filter((t) => t.bigger === undefined || (t.bigger.health === 1 && t.bigger.blows === 1)), more = by.filter((t) => !as.includes(t));
  const n = (x: number): string => String(Math.round(10 * x) / 10);
  return [...(as.length === 0 ? [] : [`fights you have met (${[...new Set(as.map(nameOf))].join(", ")})`]), ...(more.length === 0 ? [] : [`a guess at what you have not met: ${more.map((t) => `${nameOf(t)} with ${n(t.bigger!.health)} times the health and ${n(t.bigger!.blows)} times the blows for ${KINDS[t.role]}`).join(", ")}`])].join(", and ");
}

const whereText = (w: Where): string => `act ${w.act} day ${w.day}, HP ${w.hp}, ${w.screen}${w.turn === null ? "" : ` turn ${w.turn}`}${w.case === null ? "" : ` of ${w.case}`}`;

function cmdReplayKeys(game: Game, p: Played, meta: SessionMeta, lines: readonly LogLine[]): void {
  const r = replayKeys(game, meta, lines);
  out(`Replayed lines 1 to ${r.replayed} of ${lines.length} by their keys alone, with no hash checked.`);
  out(r.drift === null ? "The rebuilt run stood where the log did before every line." : `Before line ${r.drift.line} the run stands elsewhere: logged ${whereText(r.drift.logged)}; now ${whereText(r.drift.now)}.`);
  if (r.stop !== null) out(`Stopped at ${r.stop}.`);
  out("");
  out(sessionScreen(game, r.state, r.replayed, NOTHING_SHOWN, { page: p.page }).text);
}

function cmdReplay(a: Args, p: Played): void {
  const meta = readMeta(a.dir);
  const game = gameOf(p, meta);
  const lines = readLog(a.dir);
  if (a.flags.has("--keys")) return cmdReplayKeys(game, p, meta, lines);
  const to = a.values.has("--to") ? integer(a.values.get("--to"), "--to", lines.length) : lines.length;
  const state = replay(game, meta, lines, { to });
  out(`Replayed lines 1 to ${to} of ${lines.length} from the start: every hash matches.`);
  if (to === lines.length) {
    const path = join(hiddenIn(a.dir), FILES.state);
    const onDisk = existsSync(path) ? stateHash(JSON.parse(readFileSync(path, "utf8")) as GameState) : "missing";
    if (onDisk !== stateHash(state)) throw new ReplayError(`${FILES.state} (${onDisk}) does not match the replayed state (${stateHash(state)})`);
    out(`${FILES.state} matches the replayed state (${stateHash(state)}).`);
  }
  out("");
  out(sessionScreen(game, state, to, NOTHING_SHOWN, { page: p.page }).text);
}

function cmdTurns(a: Args, p: Played): void {
  const meta = readMeta(a.dir);
  const fights = a.values.get("--fights");
  const tiers = fights === undefined ? undefined : new Set(fights.split(",").filter((t) => t !== ""));
  const lines = readLog(a.dir);
  out(`Run on ${meta.difficulty}${meta.tuning === undefined ? "" : `, ${meta.tuning}`}: ${lines.length} actions, replayed with every hash checked.`);
  for (const l of turnRecord(p.game, meta, lines, tiers === undefined ? {} : { tiers })) out(l);
}

function cmdSummary(a: Args, p: Played): void {
  const meta = readMeta(a.dir);
  const { seed, ...rest } = summarize(gameOf(p, meta), meta, readLog(a.dir), readRejections(a.dir).length);
  // Whoever still plays could begin the same run again beside it and see what comes.
  out(JSON.stringify(rest.result === "in progress" ? rest : { seed, ...rest }, null, 2));
}

function cmdCheck(a: Args, p: Played): boolean {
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
  const truth = summarize(gameOf(p, meta), meta, lines, 0).result;
  const said = parsed.value.result.outcome;
  if ((truth === "in progress" ? "unfinished" : truth) !== said) {
    out(`${path}: result.outcome is "${said}", but the log shows the run ${truth === "in progress" ? "unfinished" : truth}.`);
    return false;
  }
  const r = parsed.value;
  out(`${path} is valid: ${r.observations.length} observations, ${r.hardest.length} hardest decisions, ${r.picks.length} picks.`);
  return true;
}

async function main(argv: readonly string[]): Promise<number> {
  try {
    const a = parseArgs(argv);
    if (a.verb !== "new" && a.values.has("--game")) throw new UsageError("--game is for new: every later command plays the game the run's meta names");
    // A new run plays the game --game names; every later command, the game its meta names.
    if (a.verb !== "new" && a.values.has("--arm")) throw new UsageError("--arm is for new: every later command plays the arm the run's folder names");
    const p = withArm(await played(a.verb === "new" ? gameArg(argv) : readMeta(a.dir).game), a);
    const verb = a.verb;
    switch (verb) {
      case "story":
        cmdStory(a, p);
        return 0;
      case "new":
        cmdNew(a, p);
        return 0;
      case "act":
        cmdAct(a, p);
        return 0;
      case "show":
        cmdShow(a, p);
        return 0;
      case "replay":
        cmdReplay(a, p);
        return 0;
      case "summary":
        cmdSummary(a, p);
        return 0;
      case "check":
        return cmdCheck(a, p) ? 0 : 1;
      case "turns":
        cmdTurns(a, p);
        return 0;
      case "forecast":
        cmdForecast(a, p);
        return 0;
      case "try":
        cmdTry(a, p);
        return 0;
      case "look":
        await cmdLook(a, p);
        return 0;
      case "weigh":
        await cmdWeigh(a, p);
        return 0;
      case "wiki":
        await cmdWiki(a, p);
        return 0;
      default: {
        const unanswered: never = verb;
        throw new Error(`no case for the verb "${String(unanswered)}"`);
      }
    }
  } catch (e) {
    if (e instanceof ManifestError) {
      process.stderr.write(`${e.message}\n`);
      return 2;
    }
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

process.exitCode = await main(process.argv.slice(2));
