// What a stop page shows (DESIGN 1.3), read from a run folder. page.ts draws it; write.ts writes it.
//
// From the run folder, `runs/<game>/`:
//   run.json, state.json           the stops, the grade so far, the open bands, the stages that ran for the first time
//   intake.jsonl                   "Read as": every row made from the owner's words since the last stop, and every
//                                  reading the owner changed with one word
//   decisions.tsv                  "Decided in your seat"
//   journal.jsonl                  "If something built is wrong": each time the owner sent the run back (`yard back`)
//   changes.tsv                    "Changes": header row, then one change a line. Columns read by name: at, stage,
//                                  path, before, after, cause, probe, confirm, power (up, down, none), effect (eases,
//                                  hardens), why. Cuts (power down) first.
//   caps.tsv                       caps removed and caps kept (5.5): cap, state (removed, kept), why
//   results/ + journal.jsonl       questions: a result's `questions` field, [{ask, default, why}], from results
//                                  returned since the last stop
//   verdicts/*.json                each core band's value and state; the measured value beside every † target
// From the stop's own folder, `runs/<game>/stops/<n>/`, written by the stages before the page:
//   play.json                      [{label, href?, command?, note?}]: what to play. Without it the page names the
//                                  builds the stop should serve and the command that serves them.
//   copy.json                      the stop's play copy (run/play-copy.ts): the first screen names the command that
//                                  serves it and its address, and shows the pictures it carries.
//   look/                          pictures (png, jpg, webp, gif, svg), with look.json [{file, caption, measures?}]
//   spoilers/                      folded shut: <name>.json as {title, columns, rows}, or <name>.md as text
//   questions.json                 questions the session adds by hand: [{ask, default, why}]
// From the run folder too, asks.jsonl: each open ask addressed to the owner is a question, first (T1-notice).
// From the harness: the ledger (rows, marks), the targets († and invented ones), the registry (a check's target).
// From the game (story.ts): its manifest's title and hook, its bible's villain; at the theme, its one page and screens.
// From the game's recorded frames (`loops/.cache/<game>/facts`, `pnpm gfx`): the intro's screens, and each drawn as its
// stand-in. The slice is the owner's first play, and a picture not made yet may be a stand-in there; the page names it.
// From the owner's recorded runs of the game (balance.ts: the play server's folder, playtests/runlogs and the folders
// `yard owner-runs` reads), since the stop before this one was reached: "Your play", the balance read (BRIEF 5.23, 5.24).

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { openHarness } from "../checks/registry.ts";
import type { Registry } from "../checks/registry.ts";
import { STAGES, stageOf } from "../graph.ts";
import { holderWords, marksPage, scopeWords } from "../ledger/render.ts";
import { type LedgerRow, parseRows } from "../ledger/schema.ts";
import { ownerAsks, readAsks } from "../run/asks.ts";
import { readDecisions, type Decision } from "../run/decisions.ts";
import { readJournal } from "../run/journal.ts";
import { ownerReadings } from "../run/referee.ts";
import { type Grade, type RunConfig, type RunState, type StopNo, firstRuns, gradeOf, readRun, readState } from "../run/state.ts";
import { advisoryListsOf, readVerdictFiles } from "../run/verdict.ts";
import type { Limit, Target } from "../targets.ts";
import { LIMITS } from "../targets.ts";
import { type IntakeEntry, readIntakeLog } from "../intake/apply.ts";
import { noteStates } from "../brief/late-notes.ts";
import { ownerBacks } from "../brief/back.ts";
import { backLine } from "../run/carry.ts";
import { packUrl, readManifest } from "../../packages/core/node/manifest.ts";
import type { Game } from "../../packages/core/src/index.ts";
import { variantsOf } from "../../packages/core/src/variant.ts";
import type { Manifest } from "../../packages/core/src/manifest.ts";
import { type StoryHead, storyHeadOf } from "./story.ts";
import { openFacts } from "../checks/screen/facts.ts";
import { INTRO_SIZE, introFactsOf } from "../readers/intro.ts";
import { type BalanceRead, balanceFolders, readBalance } from "./balance.ts";
import { type OpenThing, changedLines, dayOf, openThings, plainQuestion } from "./first.ts";
import { COPY_FRAMES, COPY_FRAMES_LIST, type PlayCopy, clientImports, conesLacking, playAddress, readCopy } from "../run/play-copy.ts";
import { yardDir } from "../run/lanes.ts";

export const STOP_TITLES: Readonly<Record<StopNo, string>> = { 1: "The theme", 2: "Act 1", 3: "The finished game" };

export type PlayItem = { readonly label: string; readonly href: string | null; readonly command: string | null; readonly note: string };
export type Change = { readonly at: string; readonly stage: string; readonly path: string; readonly before: string; readonly after: string; readonly cause: string; readonly probe: string; readonly confirm: string; readonly power: string; readonly effect: string; readonly why: string };
export type ReadAs = { readonly id: string; readonly quote: string; readonly rule: string; readonly reading: string; readonly held: string; readonly changed: string | null; readonly other: string | null };
/** A question to the owner. `plain`: the question as said to him, in words with no id, which its writer gave (an ask's
 * `plain`, a result's or the session's question's); the first screen says it, or the ask's words by the plain rule. */
export type Question = { readonly id: string; readonly ask: string; readonly default: string; readonly why: string; readonly from: string; readonly plain?: string };
export type Picture = { readonly file: string; readonly caption: string; readonly measures: string; readonly uri: string | null };
export type Spoiler = { readonly title: string; readonly table: { readonly columns: readonly string[]; readonly rows: readonly (readonly string[])[] } | null; readonly text: string | null };
export type Dagger = { readonly id: string; readonly what: string; readonly line: string; readonly source: string; readonly measured: string };
export type Band = { readonly check: string; readonly state: string; readonly value: string; readonly source: string };

/**
 * The page's first screen (first.ts), in its order: how to play it, the game's own pictures at one size, what changed,
 * the worst still open in plain words, and what is the owner's to decide. Each list is cut to the screen's budget of
 * words (LIMITS `stop.first-screen-words`) by the writer, line by line from its end.
 */
export type FirstScreen = {
  /** The command, run from the checkout's `yard/`, and the address it serves; `built`: the copy's stage and day, or null
   * when no copy is recorded (the command then builds, and `lacks` says what the checkout must add first). */
  readonly play: { readonly command: string; readonly address: string; readonly built: string | null; readonly lacks: readonly string[] };
  readonly pictures: readonly { readonly uri: string; readonly caption: string }[];
  readonly changed: readonly string[];
  readonly worst: readonly string[];
  readonly decide: readonly string[];
};

export type StopData = {
  readonly game: string;
  /** What an owner with five minutes needs, before anything else. */
  readonly first: FirstScreen;
  /** Every open item, worst first, with the words its stage listed (ids and all): the folded list. */
  readonly openAll: readonly OpenThing[];
  /** The stop's play copy, or null. */
  readonly copy: PlayCopy | null;
  /** What the page shows first: the title, the hook and the villain; at the theme, the one page and the screens. */
  readonly story: StoryHead;
  readonly n: StopNo;
  readonly title: string;
  readonly theme: string;
  readonly now: string;
  /** Since when this page reports: the last stop's leaving, or the run's start. */
  readonly since: string;
  /** "waiting for you", "passed without you", "not reached yet", "left". */
  readonly standing: string;
  readonly grade: Grade | null;
  readonly bands: readonly Band[];
  readonly open: readonly string[];
  readonly play: readonly PlayItem[];
  readonly playRecorded: boolean;
  readonly changes: readonly Change[];
  readonly caps: { readonly removed: readonly string[]; readonly kept: readonly string[] };
  readonly easing: { readonly eases: number; readonly hardens: number; readonly total: number };
  readonly readAs: readonly ReadAs[];
  readonly decided: readonly Decision[];
  /** The advisory lists the stages hold open, each line as its check wrote it (the cold read's list among them). */
  readonly listed: readonly { readonly stage: string; readonly check: string; readonly lines: readonly string[] }[];
  readonly daggers: readonly Dagger[];
  readonly look: readonly Picture[];
  readonly notMeasured: readonly string[];
  readonly questions: readonly Question[];
  readonly spoilers: readonly Spoiler[];
  /** The marks page (1.3), its rows drawn as "Read as" draws them. */
  readonly marks: { readonly head: readonly string[]; readonly sections: readonly { readonly title: string; readonly rows: readonly ReadAs[] }[] } | null;
  readonly lateNotes: { readonly total: number; readonly red: readonly string[] };
  /** Each time since the last stop the owner sent the run back (`yard back`): the stages done again, those kept, his rows. */
  readonly backs: readonly { readonly at: string; readonly to: readonly string[]; readonly keep: readonly string[]; readonly notes: readonly string[]; readonly following: readonly string[] }[];
  /**
   * The intro as the recorded frames draw it: how many screens, and each screen drawn as its picture's stand-in (from 1,
   * with its picture's key); null when no frames of it are read.
   */
  readonly intro: { readonly screens: number; readonly standIns: readonly { readonly screen: number; readonly picture: string }[] } | null;
  /**
   * The balance read of the owner's recorded runs since the stop before (balance.ts); a sentence in its place for a game
   * the shell does not draw or with no manifest.
   */
  readonly yourPlay: BalanceRead | { readonly missing: string; readonly maintainer?: string };
  /** The maintainer's part, folded shut: what the owner's parts leave out (ids, files, a speaker's workshop id). */
  readonly maintainer: readonly { readonly title: string; readonly lines: readonly string[] }[];
  /** What could not be read, in words: the page says so instead of guessing. */
  readonly unread: readonly string[];
};

export type StopInput = {
  /** The run folder. */
  readonly dir: string;
  readonly n: StopNo;
  readonly now: string;
  /** The state to draw, when the caller holds a newer one than state.json (advance, mid-transition). */
  readonly state?: RunState;
  /** The harness folder; null reads no ledger, targets or registry. */
  readonly harness?: string | null;
  /** The marks page first (1.3: it heads the first page of the acceptance run). */
  readonly marks?: boolean;
  /** The total bytes of pictures embedded in the page. */
  readonly pictureBudget?: number;
  /** The game's manifest, when the caller holds it: a test's fixture game. Read by the run's game id otherwise. */
  readonly manifest?: Manifest;
  /** The folder whose `loops/.cache/<game>/facts` holds the recorded frames: the manifest root's `yard/` by default. */
  readonly facts?: string;
  /** The folders the owner's recorded runs are read from: balance.ts `balanceFolders` of the manifest root's `yard/` by default. */
  readonly runs?: readonly string[];
  /** The checkout the session plays from (the trunk's): its shared git folder holds the play copy, and its cones are read
   * for what the game's client imports. The manifest's root by default. */
  readonly repo?: string;
};

const QUESTIONS_AT_THE_THEME = 5;
// The bytes of pictures a page embeds, before base64 makes four bytes of three: 10 MB of pictures is 13.4 MB in the
// page, which with its words stays under the 16 MB a published page may be (the third game's theme page at a budget
// of 12 MB was 16.5 MB once its screens were read, 2026-12-11).
const PICTURE_BUDGET = 10 * 1024 * 1024;

/** The proxies of 3.8: what cannot be measured, printed on every page and never as a pass. */
export const NOT_MEASURABLE = [
  "Fun, and whether finding the strategy is fun.",
  "Tension, and whether a scene feels right.",
  "Which style the owner loves.",
  "Whether the difficulty feels right before a verdict exists.",
  "Motion and sound: not judged.",
  "Not built for phones.",
];

// ---- small readers ------------------------------------------------------------------------------------------------

function readTsv(file: string): Record<string, string>[] {
  if (!existsSync(file)) return [];
  const [head, ...lines] = readFileSync(file, "utf8").split("\n");
  const cols = (head ?? "").split("\t").map((c) => c.trim().toLowerCase());
  return lines.filter((l) => l.trim() !== "").map((l) => Object.fromEntries(l.split("\t").map((v, i) => [cols[i] ?? `col${i}`, v.trim()])));
}

function readJson(file: string, unread: string[]): unknown {
  if (!existsSync(file)) return undefined;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    unread.push(`${file.split("/").slice(-3).join("/")} does not parse`);
    return undefined;
  }
}

const str = (v: unknown): string => (typeof v === "string" ? v : v === undefined || v === null ? "" : String(v));
const obj = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

const MIME: Readonly<Record<string, string>> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };

// ---- the parts ------------------------------------------------------------------------------------------------------

/** The game's variants by its pack (core `variantsOf`), the default first; null, said in `unread`, when it does not load. */
async function variantsOfGame(manifest: Manifest | null, unread: string[]): Promise<readonly { readonly name: string; readonly title: string; readonly about: string; readonly isDefault: boolean }[] | null> {
  if (manifest === null) return null;
  try {
    const pack = (await import(packUrl(manifest))) as Readonly<Record<string, Game>>;
    return variantsOf(pack[manifest.pack.export]!);
  } catch (e) {
    unread.push(`the game's variants did not load from its pack (${(e as Error).message.split("\n")[0]})`);
    return null;
  }
}

/**
 * What to play. The first screen's line: the stop's play copy, served by the command from the checkout's `yard/` at the
 * play server's own address; with no copy recorded, the command that builds the client where it is run, and what the
 * checkout must add first for the client's imports. The other ways to play (the text game, each variant, each open
 * direction) are folded below it.
 */
async function playOf(dir: string, n: StopNo, run: RunConfig, manifest: Manifest | null, repo: string | null, unread: string[]): Promise<{ items: PlayItem[]; recorded: boolean; first: FirstScreen["play"]; copy: PlayCopy | null }> {
  const game = run.game;
  const copy = readCopy(dir, n);
  const first: FirstScreen["play"] =
    copy !== null
      ? { command: `pnpm yard play --game ${game}`, address: playAddress(), built: `Built from ${/^the /.test(stageOf(copy.stage).title) ? "" : "the "}${stageOf(copy.stage).title} as it passed on ${dayOf(copy.built)}.`, lacks: [] }
      : { command: `pnpm yard play --game ${game} --build`, address: playAddress(), built: null, lacks: repo === null ? [] : conesLacking(repo, clientImports(repo, game).outside) };
  const raw = readJson(join(dir, "stops", `${n}`, "play.json"), unread);
  if (Array.isArray(raw)) {
    const items = raw.map(obj).map((x) => ({ label: str(x["label"]) || "Play", href: str(x["href"]) || null, command: str(x["command"]) || null, note: str(x["note"]) }));
    return { items, recorded: true, first, copy };
  }
  const serve = (variant: string) => `pnpm yard play --game ${game} --variant ${variant}`;
  // Each of the game's other variants by the name the game gives it (the second game's slice, 2026-12-09: the stops named
  // variants `base` and `bold-1` the game did not have, through a command that did not exist yet).
  const wanted: PlayItem[] = [
    ...(n === 1 ? [{ label: "The text game", href: null, command: `pnpm yard play --game ${game} --text`, note: "The probe pack." }] : []),
    ...(n === 1 ? [] : ((await variantsOfGame(manifest, unread)) ?? []).filter((v) => !v.isDefault).map((v) => ({ label: v.title, href: null, command: serve(v.name), note: v.about }))),
  ];
  for (const d of readDirections(dir)) for (const v of d.variants) if (!wanted.some((w) => w.command === serve(v))) wanted.push({ label: v, href: null, command: serve(v), note: `"${d.words}": ${d.axis}.` });
  return { items: wanted, recorded: false, first, copy };
}

/** The pictures a play copy carries for the first screen, as data URIs, within `budget` bytes; with what they used. */
function copyPictures(repo: string | null, copy: PlayCopy | null, budget: number): { readonly pictures: FirstScreen["pictures"]; readonly used: number } {
  if (repo === null || copy === null) return { pictures: [], used: 0 };
  const folder = join(yardDir(repo), copy.folder);
  const list = join(folder, COPY_FRAMES, COPY_FRAMES_LIST);
  if (!existsSync(list)) return { pictures: [], used: 0 };
  let used = 0;
  const pictures: { uri: string; caption: string }[] = [];
  try {
    for (const x of JSON.parse(readFileSync(list, "utf8")) as { file: string; caption: string }[]) {
      const file = join(folder, x.file);
      if (!existsSync(file)) continue;
      const size = statSync(file).size;
      if (used + size > budget) break;
      used += size;
      pictures.push({ uri: `data:${MIME[extname(file).toLowerCase()] ?? "image/png"};base64,${readFileSync(file).toString("base64")}`, caption: x.caption });
    }
  } catch {
    return { pictures: [], used: 0 };
  }
  return { pictures, used };
}

/** Open directions (`yard direction`), for the play part: each served as two builds. */
export function readDirections(dir: string): { readonly words: string; readonly axis: string; readonly variants: readonly string[] }[] {
  const file = join(dir, "directions.jsonl");
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .split("\n")
    .filter((l) => l.trim())
    .flatMap((l) => {
      try {
        const x = JSON.parse(l) as { words?: string; axis?: string; variants?: string[] };
        return [{ words: str(x.words), axis: str(x.axis), variants: Array.isArray(x.variants) ? x.variants.map(String) : [] }];
      } catch {
        return [];
      }
    });
}

function changesOf(dir: string, since: string): { changes: Change[]; easing: StopData["easing"] } {
  const all = readTsv(join(dir, "changes.tsv")).map(
    (r): Change => ({ at: r["at"] ?? "", stage: r["stage"] ?? "", path: r["path"] ?? "", before: r["before"] ?? "", after: r["after"] ?? "", cause: r["cause"] ?? r["cause-table"] ?? "", probe: r["probe"] ?? "", confirm: r["confirm"] ?? "", power: (r["power"] ?? "").toLowerCase(), effect: (r["effect"] ?? r["eases"] ?? "").toLowerCase(), why: r["why"] ?? "" }),
  );
  const easing = { eases: all.filter((c) => c.effect === "eases").length, hardens: all.filter((c) => c.effect === "hardens").length, total: all.length };
  const recent = all.filter((c) => c.at === "" || c.at >= since);
  const rank = (c: Change) => (c.power === "down" ? 0 : c.power === "up" ? 2 : 1);
  return { changes: [...recent].sort((a, b) => rank(a) - rank(b)), easing };
}

function capsOf(dir: string): StopData["caps"] {
  const rows = readTsv(join(dir, "caps.tsv"));
  const line = (r: Record<string, string>) => `${r["cap"] ?? ""}${r["why"] ? `: ${r["why"]}` : ""}`;
  return { removed: rows.filter((r) => r["state"] === "removed").map(line), kept: rows.filter((r) => r["state"] === "kept").map(line) };
}

const MARK_WORDS: Readonly<Record<string, string>> = { "owner-number": "owner number", philosophy: "design philosophy" };
const readingOf = (r: LedgerRow): string => `${MARK_WORDS[r.mark] ?? r.mark}, ${r.binding}, ${scopeWords(r.scope)}`;
const asRow = (r: LedgerRow, registry: Registry | null, changed: string | null = null): ReadAs => ({
  id: r.id,
  quote: r.quote,
  rule: r.rule,
  reading: readingOf(r),
  held: registry === null ? r.holder.kind : holderWords(r, registry),
  changed,
  other: r.otherReading ?? null,
});

/** The marks page in ledger/render.ts's order and sections, each row as "Read as" draws it. */
function marksOf(rows: readonly LedgerRow[], registry: Registry): NonNullable<StopData["marks"]> {
  const m = marksPage(rows, registry);
  const byId = new Map(rows.map((r) => [r.id, r]));
  return {
    head: m.head,
    sections: m.sections.map((sec) => ({ title: sec.title, rows: sec.lines.flatMap((l) => {
      const r = byId.get(l.slice(0, l.indexOf(" · ")));
      return r === undefined ? [] : [asRow(r, registry)];
    }) })),
  };
}

function readAsOf(entries: readonly IntakeEntry[], rows: readonly LedgerRow[], registry: Registry | null, since: string, n: StopNo): ReadAs[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const out: ReadAs[] = [];
  for (const e of entries) {
    if (n !== 1 && e.at < since) continue;
    for (const id of e.rows) {
      const r = byId.get(id);
      if (r === undefined) continue;
      // A row bound or rebound by `yard note --bind` says what held it before (nothing, for a row it wrote).
      const was = e.kind === "word" ? (e.before ?? "?").replace(/game:[a-z0-9-]+|every-game/g, (x) => scopeWords(x as LedgerRow["scope"])).replace("owner-number", "owner number").replace("philosophy", "design philosophy") : e.kind === "bind" && e.before !== undefined && e.before !== "no row" ? `held by ${e.before}` : null;
      out.push(asRow(r, registry, was === null ? null : `was ${was}`));
    }
  }
  return out;
}

/** The default a stop page shows for an ask to the owner that names none. */
export const NO_DEFAULT = "none: nothing is taken until you answer";

/**
 * The owner's verdicts on his game that a stop holds (a kept `verdict` row of this game, held by the stop's questions):
 * each is asked again at every stop after he said it, with "it still is" as its default (row LN135, 2026-12-12: "Okay
 * so Block World, fun actually." No check reads fun; the next stop asks him whether it still is).
 */
export function verdictQuestions(rows: readonly LedgerRow[], game: string, reachedSince: string): readonly Question[] {
  return rows
    .filter((r) => r.mark === "verdict" && r.binding === "kept" && r.scope === `game:${game}` && r.holder.kind === "stop" && r.holder.part === "Questions" && r.date <= reachedSince.slice(0, 10))
    .map((r) => ({ id: "", ask: `On ${dayOf(r.date)} you said: “${r.quote.trim()}” ${r.rule} Is it still so?`, plain: `On ${dayOf(r.date)} you said: “${r.quote.trim()}” Is it still so?`, default: "it still is", why: `Row ${r.id}: your verdict, asked again at each stop.`, from: `row ${r.id}` }));
}

/**
 * Each step back the runner carried instead of taking (LN384), still open: an ask to the owner in plain words with the
 * one command that sends the game back. Its default is the game going on as built.
 */
export function carriedBackQuestions(s: RunState): readonly Question[] {
  return STAGES.flatMap((g) =>
    (s.stages[g.id]!.backs ?? [])
      .filter((b) => b.closed === null)
      .map((b) => {
        const line = backLine(s.game, b);
        return { id: "", ask: line, plain: line, default: `the game goes on as built${b.at === null ? "" : `, and ${b.at} takes what it can`}`, why: `${b.from} round ${b.round}: the runner does not send a game back by itself when that would undo work.`, from: `${b.from} round ${b.round}` };
      }),
  );
}

function questionsOf(dir: string, n: StopNo, since: string, unread: string[], verdicts: readonly Question[] = [], backs: readonly Question[] = []): { questions: Question[]; overflow: Question[] } {
  if (n === 3) return { questions: [], overflow: [] };
  // An ask to the owner is a choice only the owner makes (the third game's licence notice, T1-notice, 2026-12-10). Before,
  // the page read no ask, so a stage that wrote "the choice is the owner's: carry it to stop 1" reached nobody. First,
  // so the theme's cap on questions never drops one into "Decided in your seat".
  const found: Question[] = [...backs, ...ownerAsks(readAsks(dir)).map((a) => ({ id: "", ask: a.what.trim(), default: a.default?.trim() || NO_DEFAULT, why: `Ask ${a.id}, from ${a.from || "a stage"}${a.path ? `, about ${a.path}` : ""}.`, from: `ask ${a.id}`, ...(a.plain ? { plain: a.plain } : {}) })), ...verdicts];
  const add = (x: Record<string, unknown>, from: string) => {
    const ask = str(x["ask"]).trim();
    const plain = str(x["plain"]).trim();
    if (ask) found.push({ id: "", ask, default: str(x["default"]).trim() || "as built", why: str(x["why"]).trim(), from, ...(plain ? { plain } : {}) });
  };
  for (const r of readJournal(dir)) {
    if (r.event !== "result" || r.at < since || typeof r["result"] !== "string") continue;
    const res = obj(readJson(join(dir, r["result"]), unread));
    if (Array.isArray(res["questions"])) for (const q of res["questions"]) add(obj(q), `${String(r.stage)} round ${String(r.round)}`);
  }
  // A referee's readings of owner rows, each taken one way where another was open (harness unit HW, gap 3): asked here
  // so he can overrule one before it is built, its default the reading as taken. A finding of tuning that no stage could
  // take is asked here too, so nothing a referee found is lost between the stage and him.
  const referees = ownerReadings(dir, readJournal(dir), since);
  for (const r of referees.readings) found.push({ id: "", ask: `The ${r.stage} referee read one of your rows this way: ${r.what} Is that your meaning?`, plain: `${r.what} Is that what you meant?`, default: "as read", why: `${r.stage} round ${r.round}'s referee listed it as a reading for you to overrule.`, from: `${r.stage} round ${r.round}'s referee` });
  for (const r of referees.dropped) found.push({ id: "", ask: `The ${r.stage} referee found this, and no stage left could take it: ${r.what} Should a stage take it?`, plain: `${r.what.replace(/ \(not carried: [^)]*\)$/, "")} Should it be done?`, default: "no stage takes it", why: `${r.stage} round ${r.round}'s referee found it for a stage that has ended.`, from: `${r.stage} round ${r.round}'s referee` });
  const extra = readJson(join(dir, "stops", `${n}`, "questions.json"), unread);
  if (Array.isArray(extra)) for (const q of extra) add(obj(q), "the session");
  const numbered = found.map((q, i) => ({ ...q, id: `Q${i + 1}` }));
  const cap = n === 1 ? QUESTIONS_AT_THE_THEME : numbered.length;
  return { questions: numbered.slice(0, cap), overflow: numbered.slice(cap) };
}

function lookOf(dir: string, n: StopNo, budget: number, unread: string[]): Picture[] {
  const folder = join(dir, "stops", `${n}`, "look");
  if (!existsSync(folder)) return [];
  const notes = readJson(join(dir, "stops", `${n}`, "look.json"), unread);
  const meta = new Map((Array.isArray(notes) ? notes : []).map(obj).map((x) => [str(x["file"]), x]));
  const files = readdirSync(folder).filter((f) => MIME[extname(f).toLowerCase()] !== undefined).sort((a, b) => {
    const ia = [...meta.keys()].indexOf(a);
    const ib = [...meta.keys()].indexOf(b);
    return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib) || a.localeCompare(b);
  });
  let used = 0;
  return files.map((f) => {
    const m = meta.get(f) ?? {};
    const size = statSync(join(folder, f)).size;
    const fits = used + size <= budget;
    if (fits) used += size;
    return {
      file: f,
      caption: str(m["caption"]) || f.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      measures: str(m["measures"]),
      uri: fits ? `data:${MIME[extname(f).toLowerCase()]};base64,${readFileSync(join(folder, f)).toString("base64")}` : null,
    };
  });
}

function spoilersOf(dir: string, n: StopNo, unread: string[]): Spoiler[] {
  const folder = join(dir, "stops", `${n}`, "spoilers");
  if (!existsSync(folder)) return [];
  const out: Spoiler[] = [];
  for (const f of readdirSync(folder).sort()) {
    const words = f.replace(/\.[^.]+$/, "").replace(/^\d+[-_]/, "").replace(/[-_]+/g, " ");
    const name = words.charAt(0).toUpperCase() + words.slice(1);
    if (f.endsWith(".json")) {
      const x = obj(readJson(join(folder, f), unread));
      const columns = Array.isArray(x["columns"]) ? x["columns"].map(str) : [];
      const rows = Array.isArray(x["rows"]) ? x["rows"].map((r) => (Array.isArray(r) ? r.map(str) : columns.map((c) => str(obj(r)[c])))) : [];
      out.push({ title: str(x["title"]) || name, table: { columns, rows }, text: null });
    } else if (f.endsWith(".md") || f.endsWith(".txt")) out.push({ title: name, table: null, text: readFileSync(join(folder, f), "utf8") });
  }
  return out;
}

function daggersOf(targets: Readonly<Record<string, Target>> | null, registry: Registry | null, values: ReadonlyMap<string, string>): Dagger[] {
  if (targets === null) return [];
  const checkOf = new Map<string, string>();
  if (registry !== null) for (const c of registry.checks.values()) if (c.target) checkOf.set(c.target, c.id);
  const daggers = Object.entries(targets)
    .filter(([, t]) => t.source === "ledger†" || t.source === "invented")
    .map(([id, t]) => {
      const check = checkOf.get(id);
      return { id, what: t.what, line: t.line, source: t.source, measured: check === undefined ? "no check reads it" : values.get(check) ?? "not measured in this run" };
    });
  // A proposed limit a registered check decides by (its `heldBy` names the check): a line the owner gave no number
  // for, printed on every page so he can move it (the strength check's, ledger LN70, harness unit HQ).
  const checks = [...(registry?.checks.keys() ?? [])];
  const held = Object.entries(LIMITS as Readonly<Record<string, Limit>>).flatMap(([id, l]) => {
    const check = l.proposed ? checks.find((c) => l.heldBy.includes(`\`${c}\``)) : undefined;
    return check === undefined ? [] : [{ id, what: l.what, line: `${Array.isArray(l.value) ? l.value.join(", ") : String(l.value)} ${l.unit}`, source: "proposed", measured: values.get(check) ?? "not measured in this run" }];
  });
  return [...daggers, ...held];
}

// ---- the whole page -------------------------------------------------------------------------------------------------

/** The intro's screens and stand-ins, from the recorded frames; null when none are read. */
async function introOf(root: string, game: string, unread: string[]): Promise<StopData["intro"]> {
  const got = await openFacts({ root, gameId: game });
  // A game with no client or no frames yet has no intro to read; frames of another build are said.
  if (!("set" in got)) {
    if (got.state === "untrusted") unread.push(`the intro's pictures (${got.why})`);
    return null;
  }
  let screens = 0;
  const standIns = new Map<number, string>();
  for (const p of got.set.pages()) {
    const f = p.size === INTRO_SIZE && p.frame.tags.includes("intro") ? introFactsOf(p.facts) : null;
    if (f === null) continue;
    screens = Math.max(screens, f.screens?.length ?? 1);
    if (f.standIn === true) standIns.set((f.at ?? 0) + 1, f.screens?.[f.at ?? 0]?.picture ?? "");
  }
  if (screens === 0) return null;
  return { screens, standIns: [...standIns].sort((a, b) => a[0] - b[0]).map(([screen, picture]) => ({ screen, picture })) };
}

/** The balance read of the owner's runs since `since` (null: every run), or why the page has none. */
async function yourPlayOf(m: Manifest | null, since: string | null, folders: readonly string[] | undefined, unread: string[]): Promise<StopData["yourPlay"]> {
  if (m === null) return { missing: "No manifest, so no run of yours is read." };
  const { clientOf } = await import("../../packages/core/node/manifest.ts");
  if (clientOf(m) === null) return { missing: "No build of this game can be played yet: the slice is its first." };
  const yard = join(m.root, "yard");
  const { shown } = await import("../cmd/owner-runs.ts");
  try {
    const { gitCommit } = await import("../../packages/sim/src/index.ts");
    const read = await readBalance({ manifest: m, folders: folders ?? (await balanceFolders(yard)), shown: (f) => shown(yard, f), since, commit: gitCommit() });
    return read ?? { missing: "Your runs of this game are read apart from this page.", maintainer: `This game is not drawn by the shell: pnpm yard owner-runs --game ${m.id} reads its people's runs.` };
  } catch (e) {
    unread.push(`your recorded runs (${e instanceof Error ? e.message.split("\n")[0] : String(e)})`);
    return { missing: "Your recorded runs could not be read: the page's footer says why." };
  }
}

/** The maintainer's part for the telling: each speaker the cast does not name, by the workshop's id, as the page shows them. */
function speakersOf(t: StoryHead["told"]): StopData["maintainer"] {
  if ("missing" in t || t.speakers.length === 0) return [];
  return [{ title: `The telling: ${t.speakers.length} speakers the cast does not name`, lines: t.speakers.map((x) => `${x.id}: "${x.shown}", ${x.from}, first in ${x.first}.`) }];
}

/** The maintainer's part: the run ids, files, builds and target ids the owner's parts leave out. */
function maintainerOf(play: StopData["yourPlay"]): StopData["maintainer"] {
  if ("missing" in play) return play.maintainer === undefined ? [] : [{ title: "Your play", lines: [play.maintainer] }];
  const lines = [
    ...play.runs.map((r) => `${r.run}: ${r.file}, build ${r.build ?? "unknown"}${r.readOn === null ? "" : ", read on that build (this one cannot replay it)"}, seed ${r.seed}${r.variant === null ? "" : `, variant ${r.variant}`}.`),
    ...play.refused.map((r) => `${r.run} not replayed: ${r.file}, build ${r.build ?? "unknown"}: ${r.reason}.`),
    ...play.departures.map((d) => `${d.target}: ${d.says}`),
    ...play.players.map((p) => `${p.name === play.reference ? "The strongest test player" : "Also tried"}: ${p.name} (${p.flags}), ${p.won} won of ${p.starts} starts played to an end.`),
    ...play.unmade.map((x) => `A test player a build names and could not make: ${x}.`),
    `Read from: ${play.folders.join(", ") || "no folder on disk"}.`,
  ];
  return [{ title: "Your play: the runs, the targets and the folders", lines }];
}

export async function readStop(i: StopInput): Promise<StopData> {
  const unread: string[] = [];
  const run = readRun(i.dir);
  const s = i.state ?? readState(i.dir);
  const n = i.n;
  const prev = n === 1 ? null : s.stops[`${(n - 1) as StopNo}`].left;
  const since = prev ?? run.created;
  const stop = s.stops[`${n}`];
  // The page is written while its stage runs, a moment before the stop is reached.
  const page = STAGES.find((g) => g.stop === n);
  const due = stop.reached !== null || (page !== undefined && ["ready", "running", "gating", "done"].includes(s.stages[page.id]!.status));
  const withOwner = run.stops.includes(n);
  const standing = stop.left !== null ? (withOwner ? "left" : "passed without you") : !withOwner ? "passes without you" : due ? "waiting for you" : "not reached yet";

  let rows: readonly LedgerRow[] = [];
  let registry: Registry | null = null;
  let targets: Readonly<Record<string, Target>> | null = null;
  if (i.harness) {
    try {
      const h = await openHarness(i.harness);
      ({ rows, registry, targets } = h);
    } catch (e) {
      const file = join(i.harness, "ledger", "rows.json");
      if (existsSync(file)) rows = parseRows(JSON.parse(readFileSync(file, "utf8"))).rows;
      unread.push(`the harness's registry did not open (${e instanceof Error ? e.message.split("\n")[0] : String(e)}); holders are shown by kind`);
    }
  }

  // Verdicts: the newest value and state of each check.
  const runs = join(i.dir, "..");
  const values = new Map<string, string>();
  const bands: Band[] = [];
  const { files } = readVerdictFiles(runs, run.game);
  const latest = new Map<string, { v: (typeof files)[number]["verdicts"][number]; cls: string }>();
  for (const f of files) for (const v of f.verdicts) latest.set(v.check, { v, cls: f.classes[v.check] ?? "" });
  for (const [id, { v, cls }] of latest) {
    const value = v.value === undefined ? v.state : `${Math.round(v.value * 100) / 100}${v.interval ? ` (${Math.round(v.interval[0] * 100) / 100} to ${Math.round(v.interval[1] * 100) / 100})` : ""}`;
    values.set(id, value);
    if (cls === "band") {
      const target = registry?.checks.get(id)?.target;
      const t = target === undefined ? undefined : targets?.[target];
      bands.push({ check: id, state: v.state, value, source: t === undefined ? "unknown" : t.source });
    }
  }

  // The story's head first (story.ts): its pictures come out of the page's budget before the look's.
  let manifest: Manifest | null = i.manifest ?? null;
  if (manifest === null)
    try {
      manifest = readManifest(run.game);
    } catch {
      // said in place on the page: "no manifest"
    }
  const budget = i.pictureBudget ?? PICTURE_BUDGET;
  const repo = i.repo ?? manifest?.root ?? null;
  const { items: play, recorded: playRecorded, first: playLine, copy } = await playOf(i.dir, n, run, manifest, repo, unread);
  // The first screen's pictures come out of the page's budget first, then the story's, then the look's.
  const shots = copyPictures(repo, copy, budget);
  const story = await storyHeadOf(manifest, run.game, n, budget - shots.used);

  const grade = n === 1 ? null : gradeOf(s);
  // A measured gate's open tuning (LN377): its bands are listed with where each was carried; its advisories carried too.
  const open = STAGES.flatMap((g) => [
    ...s.stages[g.id]!.listed.bands.map((b) => `${g.id}: ${b}`),
    ...(s.stages[g.id]!.carried ?? []).filter((c) => c.cls !== "band").map((c) => `${g.id}: ${c.check}, ${c.cls === "advisory" ? "open tuning" : "a gate that leaves the game playable"} carried to ${c.to ?? "this page"}`),
  ]);
  const { changes, easing } = n === 1 ? { changes: [], easing: { eases: 0, hardens: 0, total: 0 } } : changesOf(i.dir, since);
  const entries = readIntakeLog(i.dir);
  const readAs = readAsOf(entries, rows, registry, since, n);
  const { questions, overflow } = questionsOf(i.dir, n, since, unread, verdictQuestions(rows, run.game, i.now), carriedBackQuestions(s));
  const decided = [
    ...readDecisions(i.dir).filter((d) => d.at >= since),
    ...overflow.map((q): Decision => ({ at: i.now, stage: q.from, kind: "owner-seat", what: `${q.ask} Taken: ${q.default}.`, alternative: "ask the owner", evidence: "", overrule: `say the answer: "${q.ask}"`, key: `q|${q.ask}` })),
  ];
  const prose = rows.filter((r) => r.holder.kind === "brief" && r.holder.observation === null && (r.scope === "every-game" || r.scope === `game:${run.game}`));
  // Told while its check is built (DESIGN 1.5): prose alone until then.
  const told = rows.filter((r) => r.holder.kind === "pending" && r.holder.told !== undefined && (r.scope === "every-game" || r.scope === `game:${run.game}`));
  const humanRuns = [...latest.entries()].find(([id]) => /(^|\.)c0$|owner-runs|human-runs/.test(id))?.[1].v;
  const firsts = firstRuns(s);
  const notMeasured = [
    ...NOT_MEASURABLE,
    `${prose.length} ledger ${prose.length === 1 ? "row is" : "rows are"} held by prose alone${prose.length ? `: ${prose.map((r) => r.id).join(", ")}` : ""}.`,
    ...(told.length ? [`${told.length} more ${told.length === 1 ? "is" : "are"} told in the briefs while ${told.length === 1 ? "its" : "their"} check is built: ${told.map((r) => r.id).join(", ")}.`] : []),
    humanRuns === undefined ? "Human runs: none recorded. No number on this page has met a person's play." : `Human runs: ${humanRuns.evidence}`,
    `${firsts.length} ${firsts.length === 1 ? "stage" : "stages"} ran for the first time under the harness${firsts.length ? `: ${firsts.join(", ")}` : ""}.`,
    ...rows.filter((r) => r.holder.kind === "none" && (r.scope === "every-game" || r.scope === `game:${run.game}`)).map((r) => `${r.id}: ${r.holder.kind === "none" ? r.holder.proxy : ""}`),
  ];
  const states = existsSync(join(i.dir, "late-notes.md")) ? noteStates(i.dir, readJournal(i.dir)) : [];
  const yourPlay = await yourPlayOf(manifest, n === 1 ? null : s.stops[`${(n - 1) as StopNo}`].reached, i.runs, unread);
  // A band's plain words: its target's own line of what it measures (targets.ts), never its check's id.
  const bandWords = (listed: string): string | null => {
    const target = registry?.checks.get(listed.split(" ")[0] ?? "")?.target;
    const t = target === undefined ? undefined : targets?.[target];
    return t === undefined ? null : `${t.what} is out of its band.`;
  };
  const openAll = openThings(i.dir, s, bandWords);
  const decide = questions.map((q) => `${plainQuestion(q.ask, q.plain)} ${q.default === NO_DEFAULT ? "Nothing is taken until you answer." : `If you say nothing: ${q.default}.`.replace(/\.\.$/, ".")}`);
  const first: FirstScreen = { play: playLine, pictures: shots.pictures, changed: changedLines(i.dir, s, n, run.created), worst: openAll.flatMap((x) => (x.plain === null ? [] : [x.plain])).slice(0, 5), decide };
  if (i.marks && registry === null) unread.push("the marks page was asked for, and it needs the harness's registry");
  return {
    game: run.game,
    first,
    openAll,
    copy,
    story: story.head,
    n,
    title: STOP_TITLES[n],
    theme: run.theme,
    now: i.now,
    since,
    standing,
    grade,
    bands,
    open,
    play,
    playRecorded,
    changes,
    caps: n === 1 ? { removed: [], kept: [] } : capsOf(i.dir),
    easing,
    readAs,
    decided,
    listed: STAGES.flatMap((g) => {
      const held = s.stages[g.id]!.listed.advisories.map((a) => a.split(" ")[0]!);
      if (held.length === 0) return [];
      const lists = advisoryListsOf(i.dir, g.id);
      return held.flatMap((check) => ((lists.get(check)?.length ?? 0) > 0 ? [{ stage: g.id, check, lines: lists.get(check)! }] : []));
    }),
    daggers: daggersOf(targets, registry, values),
    look: lookOf(i.dir, n, budget - shots.used - story.used, unread),
    intro: manifest === null ? null : await introOf(i.facts ?? join(manifest.root, "yard"), run.game, unread),
    notMeasured,
    questions,
    spoilers: spoilersOf(i.dir, n, unread),
    marks: i.marks && registry !== null ? marksOf(rows, registry) : null,
    lateNotes: { total: states.length, red: states.filter((x) => x.state === "red").map((x) => x.row.id) },
    yourPlay,
    maintainer: [...maintainerOf(yourPlay), ...speakersOf(story.head.told)],
    backs: ownerBacks(readJournal(i.dir))
      .filter((b) => b.at >= since)
      .map((b) => ({ at: b.at, to: b.to, keep: b.keep, notes: b.notes, following: b.stages.filter((x) => x.how === "following").map((x) => x.id) })),
    unread,
  };
}
