// The runs this browser remembers (the owner, 2026-12-22: "I want to try streaking on these runs."): for each difficulty
// how many he has won in a row, the most ever, his wins and his runs; and his last few runs, each with how it ended, how
// far it got and what beat it. Kept beside the save under the game's own key (`yard.<ns>.past`; session/save.ts reads and
// writes it), never sent anywhere. Pure: no DOM, no store.
//
// What counts (app/store.ts `counts`): a run won adds one to its difficulty's row, a run lost ends it, and the other
// difficulty's is untouched. A run given up for a new one after its first fight has begun is a run lost, and the new-run
// page says so before he presses (`givesUpLine`). A save a new build cannot open, a run of a variant and a frame's or a
// test's count neither way.

import type { Difficulty } from "../engine.ts";
import type { ActTold } from "../kept/story.ts";

/** A difficulty as a sentence names it. */
export const DIFFICULTY_NAME: Readonly<Record<Difficulty, string>> = { regular: "Regular", hard: "Hard" };

/** The same with so many rules more, as wins on Hard have added them (harder.ts): "Hard +2". */
export const levelName = (difficulty: Difficulty, level = 0): string => `${DIFFICULTY_NAME[difficulty]}${difficulty === "hard" && level > 0 ? ` +${level}` : ""}`;

export const DIFFICULTIES: readonly Difficulty[] = ["regular", "hard"];

/** One difficulty's count: wins in a row now, the most ever, the wins and the runs in all. */
export type Streak = { readonly now: number; readonly best: number; readonly wins: number; readonly runs: number };

/**
 * What beat a run: its name as the game says it, and the foe's own id, which its picture goes by (ui/Foe.tsx); null for what is
 * no foe. `says`: the game's own sentence, for what is not said to beat anybody ("They closed in."); absent: "<name> beat you."
 */
export type Beater = { readonly name: string; readonly foe: string | null; readonly says?: string };

/**
 * What a game says of a run (game.ts `GameClient.runSaid`): `where` it stands, with its own preposition ("on day 4", "in act two"),
 * so a sentence takes it as it is; `by`, what beat it, on a lost run's last observation; `best`, the greatest number in it, by the game's own count.
 */
export type RunSaid = { readonly where: string | null; readonly by: Beater | null; readonly best?: number };

/** A run remembered. `at`: when it ended (ISO), or null; `by`: what beat it, `says` with it as `Beater` has it, `foe` its id, for its picture; `best`: as `RunSaid`; `left`: given up for a new one, which counts as lost; `run`: its name where it is kept (kept/shelf.ts). */
export type PastRun = { readonly won: boolean; readonly difficulty: Difficulty; readonly at: string | null; readonly where: string | null; readonly by: string | null; readonly says?: string; readonly foe?: string; readonly best?: number; readonly left?: true; readonly run?: string; /** So many rules harder than Hard (`levelName`). */ readonly level?: number };

export type Past = { readonly streaks: Readonly<Record<Difficulty, Streak>>; /** Newest first, at most `PAST_RUNS`. */ readonly last: readonly PastRun[] };

/**
 * What a run's end did to its count, for its ending's page: `row`, the wins in a row it makes, or the ones it ends;
 * `best`, the most ever with it in; `wins`, his wins in all; `record`, whether this win makes the longest row yet. `at`: when
 * (`PastRun.at`), by which a lost run gone back into is found and taken out again.
 */
export type RunEnd = { readonly won: boolean; readonly difficulty: Difficulty; readonly row: number; readonly best: number; readonly wins: number; readonly record: boolean; readonly at?: string; /** The level this win opened (harder.ts). */ readonly opened?: number };

/**
 * What a save keeps of its run for this (game.ts `Envelope.run`): its difficulty, whether its first fight has begun, and
 * once it has ended and been counted what that did, so its ending says it after a reload and no run counts twice. `acts`: the
 * maps of the acts it has behind it, in a save of before a run's story lay in it (kept/tale.ts `taleFrom`): read, and not written any more.
 */
export type RunKept = { readonly difficulty: Difficulty; readonly fought: boolean; readonly end?: RunEnd; readonly acts?: readonly ActTold[] };

export const PAST_RUNS = 12;

const NO_STREAK: Streak = { now: 0, best: 0, wins: 0, runs: 0 };
export const NO_PAST: Past = { streaks: { regular: NO_STREAK, hard: NO_STREAK }, last: [] };

/** The past with one more run in it, and what the run did to its count. */
export function withRun(past: Past, run: PastRun): { readonly past: Past; readonly end: RunEnd } {
  const was = past.streaks[run.difficulty];
  const now = run.won ? was.now + 1 : 0;
  const is: Streak = { now, best: Math.max(was.best, now), wins: was.wins + (run.won ? 1 : 0), runs: was.runs + 1 };
  return {
    past: { streaks: { ...past.streaks, [run.difficulty]: is }, last: [run, ...past.last].slice(0, PAST_RUNS) },
    end: { won: run.won, difficulty: run.difficulty, row: run.won ? now : was.now, best: is.best, wins: is.wins, record: run.won && now > was.best, ...(run.at === null ? {} : { at: run.at }) },
  };
}

/** The past as though a run lost had never ended: he went back into it. The row it ended goes on, but where another run lost since would have ended it. */
export function withoutRun(past: Past, end: RunEnd): Past {
  const i = past.last.findIndex((r) => r.at !== null && r.at === end.at);
  if (i < 0 || end.won) return past;
  const was = past.streaks[end.difficulty];
  const ended = past.last.slice(0, i).some((r) => r.difficulty === end.difficulty && !r.won);
  const now = ended ? was.now : was.now + end.row;
  return { streaks: { ...past.streaks, [end.difficulty]: { now, best: Math.max(was.best, now), wins: was.wins, runs: Math.max(0, was.runs - 1) } }, last: past.last.filter((_, j) => j !== i) };
}

// ---------------------------------------------------------------------------
// Reading what was stored: every part checked, anything unreadable left out.

type Raw = Readonly<Record<string, unknown>>;
const isObj = (x: unknown): x is Raw => typeof x === "object" && x !== null && !Array.isArray(x);
const difficultyOf = (x: unknown): Difficulty | null => DIFFICULTIES.find((d) => d === x) ?? null;
const countOf = (x: unknown): number => (typeof x === "number" && Number.isSafeInteger(x) && x > 0 ? x : 0);
const textOf = (x: unknown): string | null => (typeof x === "string" && x !== "" ? x : null);

function streakOf(x: unknown): Streak {
  if (!isObj(x)) return NO_STREAK;
  const now = countOf(x["now"]);
  const best = Math.max(now, countOf(x["best"]));
  const wins = Math.max(best, countOf(x["wins"]));
  return { now, best, wins, runs: Math.max(wins, countOf(x["runs"])) };
}

function runOf(x: unknown): readonly PastRun[] {
  if (!isObj(x) || typeof x["won"] !== "boolean") return [];
  const difficulty = difficultyOf(x["difficulty"]);
  if (difficulty === null) return [];
  const run = textOf(x["run"]), says = textOf(x["says"]), foe = textOf(x["foe"]), best = countOf(x["best"]), level = countOf(x["level"]);
  return [{ won: x["won"], difficulty, at: textOf(x["at"]), where: textOf(x["where"]), by: textOf(x["by"]), ...(says === null ? {} : { says }), ...(foe === null ? {} : { foe }), ...(best === 0 ? {} : { best }), ...(x["left"] === true ? { left: true as const } : {}), ...(run === null ? {} : { run }), ...(level === 0 ? {} : { level }) }];
}

/** The past as stored; nonsense reads as none. */
export function pastOf(raw: unknown): Past {
  if (!isObj(raw)) return NO_PAST;
  const s = isObj(raw["streaks"]) ? raw["streaks"] : {};
  return { streaks: { regular: streakOf(s["regular"]), hard: streakOf(s["hard"]) }, last: Array.isArray(raw["last"]) ? raw["last"].flatMap(runOf).slice(0, PAST_RUNS) : [] };
}

/**
 * The past of a browser from before it was kept: the index of its recorded runs (kept/shelf.ts `KeptRun`, oldest
 * first), the won and the lost counted, the abandoned and the unfinished not.
 */
export function pastFromIndex(index: unknown): Past {
  if (!Array.isArray(index)) return NO_PAST;
  return index.reduce<Past>((past, x: unknown) => {
    const difficulty = isObj(x) ? difficultyOf(x["difficulty"]) : null;
    if (!isObj(x) || difficulty === null || (x["result"] !== "won" && x["result"] !== "lost")) return past;
    const run = textOf(x["runId"]);
    return withRun(past, { won: x["result"] === "won", difficulty, at: textOf(x["endedAt"]), where: null, by: null, ...(run === null ? {} : { run }) }).past;
  }, NO_PAST);
}

/** The past with what beat him called as the game calls it now (game.ts `GameClient.renamed`). */
export const calledNow = (past: Past, renamed: Readonly<Record<string, string>> = {}): Past => ({ ...past, last: past.last.map((r) => (r.by === null ? r : { ...r, by: renamed[r.by] ?? r.by })) });

/** What a save keeps of its run, or null where it says nothing readable. */
export function runKeptOf(x: unknown): RunKept | null {
  const difficulty = isObj(x) ? difficultyOf(x["difficulty"]) : null;
  if (!isObj(x) || difficulty === null) return null;
  const e = x["end"];
  const end: RunEnd | null = isObj(e) && typeof e["won"] === "boolean" ? { won: e["won"], difficulty, row: countOf(e["row"]), best: countOf(e["best"]), wins: countOf(e["wins"]), record: e["record"] === true, ...(typeof e["at"] === "string" ? { at: e["at"] } : {}), ...(countOf(e["opened"]) === 0 ? {} : { opened: countOf(e["opened"]) }) } : null;
  const acts = Array.isArray(x["acts"]) ? x["acts"].filter((a): a is ActTold => isObj(a) && typeof a["act"] === "number" && isObj(a["map"]) && Array.isArray(a["map"]["stops"]) && Array.isArray(a["map"]["paths"])) : [];
  return { difficulty, fought: x["fought"] === true, ...(end === null ? {} : { end }), ...(acts.length === 0 ? {} : { acts }) };
}

// ---------------------------------------------------------------------------
// The words (docs/design/brand.md: plain, short, never flattering). One win is never called a row.

/** A difficulty's count in one line, or null for nothing to say: never a win on it. */
export function streakLine(s: Streak, difficulty: Difficulty): string | null {
  const on = `on ${DIFFICULTY_NAME[difficulty]}`;
  if (s.now >= 2) return `${s.now} in a row ${on}. ${s.best > s.now ? `Best ${s.best}.` : "Your best."}`;
  if (s.now === 1) return `You won your last run ${on}.${s.best >= 2 ? ` Best ${s.best} in a row.` : ""}`;
  return s.best >= 2 ? `Best ${s.best} in a row ${on}.` : s.wins > 0 ? `${s.wins} ${s.wins === 1 ? "win" : "wins"} ${on}.` : null;
}

/** What a run's end did to the count, in one line, or null for nothing to say. */
export function endLine(e: RunEnd): string | null {
  const on = `on ${DIFFICULTY_NAME[e.difficulty]}`;
  if (e.won) {
    if (e.row >= 2) return `${e.row} in a row ${on}. ${e.record ? "Your best yet." : e.best > e.row ? `Best ${e.best}.` : "Level with your best."}`;
    if (e.wins <= 1) return `Your first win ${on}.`;
    return e.best >= 2 ? `You won ${on}. Best ${e.best} in a row.` : `${e.wins} wins ${on}.`;
  }
  if (e.row >= 2) return `Your ${e.row} in a row ends here. ${e.best > e.row ? `Best ${e.best}.` : "It is your best."}`;
  return e.best >= 2 ? `Best ${e.best} in a row ${on}.` : null;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

/** The day and the time a run ended, by the clock of the browser that asks: "24 December, 14:05", with its year where that is another. */
export function whenOf(at: string | null, now: Date = new Date()): string | null {
  const d = new Date(at ?? NaN);
  if (Number.isNaN(d.getTime())) return null;
  const two = (n: number): string => String(n).padStart(2, "0");
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${d.getFullYear() === now.getFullYear() ? "" : ` ${d.getFullYear()}`}, ${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** A run of the last few, as its mark's tooltip says it: when it ended; how and on which difficulty, how far, and what beat it. */
export function pastRunWords(r: PastRun): { readonly title: string; readonly line: string } {
  const how = `${r.won ? "Won" : r.left === true ? "Given up" : "Lost"} on ${levelName(r.difficulty, r.level)}`, when = whenOf(r.at);
  const rest = r.won ? [] : [r.where === null ? null : `It ended ${r.where}.`, r.says ?? (r.by === null ? null : `${r.by} beat you.`)];
  return { title: when ?? how, line: [when === null ? null : `${how}.`, ...rest].filter((x) => x !== null).join(" ") };
}

/** A run a new one takes the place of: where it stands, its difficulty, and the wins in a row its loss ends (0: none, or it does not count). */
export type GivenUp = { readonly where: string | null; readonly difficulty: Difficulty; readonly level?: number; readonly ends: number };

/** What the new-run page says before he presses, of the run a new one gives up. */
export function givesUpLine(g: GivenUp): string {
  const has = g.where === null ? "You have a saved run." : `You have a run ${g.where}.`;
  const on = DIFFICULTY_NAME[g.difficulty];
  return `${has} A new one gives it up${g.ends >= 2 ? `, and ends your ${g.ends} in a row on ${on}` : g.ends === 1 ? `, and that counts as a loss on ${on}` : ""}.`;
}
