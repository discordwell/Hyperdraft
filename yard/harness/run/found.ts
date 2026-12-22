// Where a finding goes (DESIGN 2.6; the owner, 2026-12-21, BRIEF 5.89: "report what it found"). A stage lands when its game
// plays; what its end and its reading found besides opens no round. Each finding is one entry of the run's list
// (state.ts `Found`), and goes to whoever can mend it:
//
//   a check                 the first later stage, not done, whose own checks hold it; one that reads the long measures, the
//                           first later tuning stage
//   a failing test, a defect  the first later stage, not done, in a lane whose paths hold the file, the game's own grants
//                           (game.json `lanes`) among them; a file no lane holds, or no file, in the stage's own lane
//   a missing picture       the first later stage that makes pictures
//   a test of the harness's or of another game's, an ask to the harness
//   nobody left             the page alone
//
// One late note an owner for each filing, its findings worst first. A finding seen again is brought up to date and tells
// its owner nothing twice. It is closed by a later reading that passes it, or, where no check reads it, by its note
// being taken; nothing else removes it.

import { appendLateNote, readLateNotes } from "../brief/late-notes.ts";
import type { Check } from "../checks/types.ts";
import { STAGES, type Stage, type StageId, stageOf } from "../graph.ts";
import { askOnce } from "./asks.ts";
import { matchesAny, readGameLanes } from "./guard.ts";
import type { JournalRow } from "./journal.ts";
import * as L from "./lanes.ts";
import { type Seen, type SeenKind, WORST_FIRST } from "./seen.ts";
import type { CarriedBack, Found, RunState, Tx } from "./state.ts";

const flat = (x: string): string => x.replace(/\s+/g, " ").trim();
const short = (commit: string): string => (commit === "" ? "a commit before this list" : commit.slice(0, 12));

/** The kinds whose id names many things: two of one id are one finding only when they say the same. */
const BY_WORDS: ReadonlySet<SeenKind> = new Set(["defect", "picture", "diff", "ask"]);

/** What tells one finding from another: a check, a step or a file's compile is itself; anything else is all that it says. */
export const keyOf = (x: Seen): string => (BY_WORDS.has(x.kind) || x.id.startsWith("playable.") ? `${x.id}:${flat(x.what)}` : x.id);

/** What was seen, one entry a key: two of one key in one filing (a step two loops ran, a file two projects compile) say both. */
function oneEach(seen: readonly Seen[]): readonly Seen[] {
  const by = new Map<string, Seen[]>();
  for (const x of seen) {
    const had = by.get(keyOf(x)) ?? [];
    if (!had.some((y) => y.what === x.what)) by.set(keyOf(x), [...had, x]);
  }
  return [...by.values()].map((xs) => ({ ...xs[0]!, what: xs.map((x) => x.what).join("; "), size: xs.reduce((n, x) => n + x.size, 0) }));
}

export type FileArgs = {
  readonly dir: string;
  readonly repo: string;
  readonly game: string;
  readonly s: RunState;
  readonly tx: Tx;
  /** The stage, round and commit that were read. */
  readonly stage: StageId;
  readonly round: number;
  readonly commit: string;
  readonly checks: ReadonlyMap<string, Pick<Check, "stages" | "measures">>;
  /** The stage's own next round mends what is found (a tuning loop still going): nobody else is told yet. */
  readonly own?: boolean;
};

const byWorst = (a: Seen, b: Seen): number => WORST_FIRST.indexOf(a.kind) - WORST_FIRST.indexOf(b.kind) || b.size - a.size;

/** Who mends a finding (the head of this file). */
export function ownerOf(a: Pick<FileArgs, "s" | "repo" | "game" | "stage" | "commit" | "checks">, x: Seen): Found["to"] {
  if (x.foreign === true) return "harness";
  if (x.kind === "list" || x.kind === "not read") return null;
  const later = STAGES.slice(STAGES.findIndex((g) => g.id === a.stage) + 1).filter((g) => g.lanes.length > 0 && a.s.stages[g.id]!.status !== "done");
  const check = a.checks.get(x.id);
  if (check !== undefined) {
    const reads = (g: Stage): boolean => check.stages.includes(g.id);
    const tuning = later.filter((g) => g.loop === "tuning");
    return (check.measures === undefined ? later.find(reads) : (tuning.find(reads) ?? tuning[0]))?.id ?? null;
  }
  if (x.kind === "picture") return later.find((g) => g.work.includes("art-batch"))?.id ?? null;
  const granted = x.file === null ? {} : readGameLanes(a.repo, a.commit, a.game);
  const holding = x.file === null ? [] : L.LANES.filter((l) => matchesAny(x.file!, L.lanePaths(l, a.game, granted)));
  const lanes = holding.length > 0 ? holding : stageOf(a.stage).lanes;
  return later.find((g) => g.lanes.some((l) => lanes.includes(l)))?.id ?? null;
}

/** One finding in a late note or on the page: what it is, which check or test, and its words. */
const said = (f: Seen): string => `${f.kind}${f.id === f.kind ? "" : `, ${f.id}`}: ${flat(f.what).slice(0, 300)}${f.file !== null && !f.what.includes(f.file) ? ` (${f.file})` : ""}`;

/** The late note that gives a stage the findings another's landing left it. */
export const foundRule = (a: Pick<FileArgs, "stage" | "round" | "commit">, found: readonly Seen[]): string =>
  `${a.stage} round ${a.round} landed at ${short(a.commit)}, and this was found there and left to this stage, worst first: ${found.map((f, i) => `(${i + 1}) ${said(f)}`).join("; ")}. The game plays through, so nothing went round for it (BRIEF 5.89): take what this stage can mend with its own work, or say why it stands.`;

/**
 * Files what was seen, and closes what was seen to be well. Returns the entries filed or brought up to date. Run twice
 * with the same, the second writes nothing new.
 */
export function fileFound(a: FileArgs, seen: readonly Seen[], passed: readonly string[]): readonly Found[] {
  const { s, tx } = a;
  const well = new Set(passed);
  const all = oneEach(seen);
  const keys = new Set(all.map(keyOf));
  for (const f of s.found) {
    if (f.closed !== null || keys.has(f.key) || !(well.has(f.id) || well.has(f.key))) continue;
    // A reading of an older commit than the finding's says nothing of it.
    if (f.commit !== "" && f.commit !== a.commit && !L.isAncestor(a.repo, f.commit, a.commit)) continue;
    f.closed = { by: a.stage, commit: a.commit, at: tx.at };
    tx.log("closed", `closed|${f.key}|${f.at}`, { stage: a.stage, round: a.round, commit: a.commit, finding: f.id, what: `${f.id} is well at ${short(a.commit)}` });
  }
  const tell = new Map<StageId, Found[]>();
  const harness: Found[] = [];
  const out: Found[] = [];
  for (const x of [...all].sort(byWorst)) {
    const key = keyOf(x);
    const had = s.found.find((f) => f.key === key && f.closed === null);
    const at = { stage: a.stage, round: a.round, commit: a.commit };
    let f: Found;
    if (had !== undefined) f = Object.assign(had, x, at);
    else {
      f = { ...x, key, ...at, to: null, note: null, at: tx.at, closed: null };
      s.found.push(f);
    }
    out.push(f);
    tx.log("found", `found|${key}|${a.stage}|r${a.round}|${a.commit}`, { stage: a.stage, round: a.round, commit: a.commit, finding: x.id, kind: x.kind, what: x.what });
    const stands = had !== undefined && had.note !== null && (had.to === "harness" || (had.to !== null && s.stages[had.to]!.status !== "done"));
    if (stands) continue;
    f.to = a.own === true ? a.stage : ownerOf(a, x);
    f.note = null;
    if (a.own === true) continue;
    if (f.to === "harness") harness.push(f);
    else if (f.to !== null) tell.set(f.to, [...(tell.get(f.to) ?? []), f]);
  }
  for (const [to, found] of tell) {
    const rule = foundRule(a, found);
    const again = readLateNotes(a.dir).find((n) => n.by === "maintainer" && n.placed === to && flat(n.rule) === flat(rule));
    const note = (again ?? appendLateNote(a.dir, a.game, { at: tx.at, by: "maintainer", rule, quote: null, mark: null, binding: null, placed: to })).id;
    for (const f of found) f.note = note;
  }
  if (harness.length > 0) {
    const ask = askOnce(a.dir, `${a.stage}-r${a.round}-reading`, { from: `the reading of ${a.stage} round ${a.round}`, to: "harness", what: `Found at ${short(a.commit)}, and not ${a.game}'s to mend: ${harness.map(said).join("; ")}`, at: tx.at, ...(harness[0]!.file === null ? {} : { path: harness[0]!.file! }) });
    for (const f of harness) f.note = ask.ask.id;
  }
  return out;
}

/** Closes each finding no check reads once a stage's result took the note that gave it one. */
export function closeTaken(s: RunState, tx: Tx, journal: readonly JournalRow[], checks: ReadonlySet<string>): void {
  const taken = new Map(journal.filter((r) => r.event === "note" && r.key.startsWith("note-taken|")).map((r) => [String(r["row"]), r]));
  for (const f of s.found) {
    if (f.closed !== null || f.note === null || f.id.startsWith("loop:") || f.id.startsWith("playable.") || checks.has(f.id)) continue;
    const row = taken.get(f.note);
    if (row === undefined) continue;
    const by = Array.isArray(row["by"]) ? String(row["by"][0]).split(" ")[0]! : f.stage;
    f.closed = { by, commit: "", at: tx.at };
    tx.log("closed", `closed|${f.key}|${f.at}`, { stage: by, finding: f.id, note: f.note, what: `${by} took late note ${f.note}` });
  }
}

/** The run's open findings, worst first. */
export const openFound = (s: Pick<RunState, "found">): readonly Found[] => s.found.filter((f) => f.closed === null).sort(byWorst);

/** Where a finding stands, in words. */
export const whereTo = (f: Pick<Found, "to" | "note">): string => (f.to === null ? "no stage left takes it" : f.to === "harness" ? `ask ${f.note ?? ""} to the harness` : `to ${f.to}${f.note === null ? "" : ` as ${f.note}`}`);

/** One open finding as STATUS.md and the stop page list it. */
export const foundLine = (f: Found): string => `${said(f)} [${f.stage} round ${f.round}, ${short(f.commit)}; ${whereTo(f)}]`;

// ---- a step back carried, not taken (LN384) ---------------------------------------------------------------------------

/** The words of a carried step back's late note. */
export function carriedBackRule(game: string, c: Pick<CarriedBack, "from" | "round" | "to" | "why" | "cause" | "undoes">): string {
  const asked = c.cause === "asked" ? `asked to send the game back to ${c.to} (${stageOf(c.to).title})` : `found the game flat, and its return goes to ${c.to} (${stageOf(c.to).title})`;
  return `${c.from} round ${c.round} ${asked}: ${flat(c.why).slice(0, 400)}. The game was not sent back (LN384), since ${c.undoes.length === 0 ? "it has gone back there as often as it may" : `${c.undoes.join(", ")} had run and would have gone round`}: it was carried here instead. Take what of it this stage can change, or say why it stands. The owner sends the game back with \`pnpm yard back --game ${game} --to ${c.to} --note <his row>\`.`;
}

/** Files each step back a stage carried that has no note yet; one with no stage left is asked on the page alone. */
export function fileBacks(dir: string, game: string, s: RunState, tx: Tx, id: StageId): void {
  for (const b of s.stages[id]!.backs ?? []) {
    if (b.note !== null || b.closed !== null) continue;
    if (b.at === null) {
      tx.log("listed", `carried-back-page|${id}|r${b.round}|${b.to}`, { stage: id, round: b.round, to: b.to, what: "no stage left owns the work: the stop page asks the owner alone" });
      continue;
    }
    const rule = carriedBackRule(game, b);
    const again = readLateNotes(dir).find((n) => n.by === "maintainer" && n.placed === b.at && flat(n.rule) === flat(rule));
    b.note = (again ?? appendLateNote(dir, game, { at: tx.at, by: "maintainer", rule, quote: null, mark: null, binding: null, placed: b.at })).id;
    tx.log("carried", `carried-back-note|${id}>${b.to}|r${b.round}`, { stage: id, round: b.round, to: b.to, note: b.note, placed: b.at });
  }
}

/** One open carried step back, as the owner reads it: who asked, where to, why, and the one command that sends it. */
export function backLine(game: string, b: CarriedBack): string {
  const who = `${stageOf(b.from).title} stage (${b.from})`;
  const where = `its ${stageOf(b.to).title} stage (${b.to})`;
  const what = b.cause === "asked" ? `The ${who} asked to send the game back to ${where}` : `The ${who} found the game flat and would have sent it back to ${where}`;
  return `${what}: ${flat(b.why).slice(0, 240)}. It was carried, not taken: ${b.undoes.length === 0 ? "it has gone back there as often as it may" : `${b.undoes.join(", ")} had run`}${b.at === null ? "" : `, and ${b.at} takes it as late note ${b.note ?? "(filed at the stage's end)"}`}. \`pnpm yard back --game ${game} --to ${b.to} --note <your row>\` sends it.`;
}
