// The run log (BRIEF 5.13, the owner, 2026-12-06: "It can just be the game state: what's played, what happens on each
// turn, and what cards they choose. Basically what are their options, what do they do, and what's the status? Think
// about how to represent it in a smart way."). The engine is deterministic, so a run is its start and its actions:
// options, status and what happened at step i are core's legal actions, the observation and the step's events,
// rebuilt by replaying the log through the same build (replay.ts). The log stores only what a replay cannot know:
// the build and the start, each action's key and time, the undos, what the player looked at, and a footer summary
// readable without a replay.
//
// On disk and on the wire a log is JSON lines: one header, one line per committed action in order, one footer when
// the run ends. Game-agnostic: nothing here names noir.

import type { Deal, Difficulty, Profile } from "@yard/core";

/** This file's version of the format. A reader refuses a log of another. */
export const RUNLOG_FORMAT = 1;

/** A state hash rides on every action whose number is a multiple of this, and on the footer. */
export const HASH_EVERY = 50;

/** The build a log was written by: what has to match for a replay to rebuild the run. */
export type Build = {
  /** The git commit the build was made from, with "-dirty" when its tree had changes; null when unknown (an old save). */
  readonly commit: string | null;
  /** core's contentHash of the game's content: the cards, the cases, the tuning. */
  readonly contentHash: string;
  /** The state's schema (core SCHEMA). */
  readonly schema: number;
  /** A hash of the content's tuning numbers alone, so runs can be grouped by tuning across card changes; null when the content has none. */
  readonly tuning: string | null;
};

/** Who played: a person, one of the sim's named presets, or a model through the text game. */
export type Who =
  | { readonly kind: "human" }
  | { readonly kind: "bot"; readonly name: string }
  | { readonly kind: "model"; readonly name: string };

/** newRun's inputs (core RunSetup) as plain JSON: the cold open resolved, so the replay never depends on how it was chosen. */
export type RunLogSetup = {
  readonly seed: number;
  readonly difficulty: Difficulty;
  readonly coldOpen: string;
  /** What the run was dealt (core run/deal.ts), resolved like the cold open; absent where nothing was. */
  readonly deal?: Deal;
  /** The run is played by hand (core RunSetup.byHand); absent for a search's, and for a log from before it was written. */
  readonly byHand?: true;
  /**
   * The named tuning the run plays under (core RunState.tuning; BRIEF 5.13: "a run is its start (build, seed,
   * difficulty, tuning)"); absent: the game's default. A replay plays the game under it.
   */
  readonly tuning?: string;
  /** The player's profile as newRun read it (rule 150): kept for the reader (how many runs before this one); the replay names `coldOpen` instead. */
  readonly profile?: Profile;
  // A sim's overrides, as RunSetup takes them; absent for a player's run.
  readonly deck?: readonly { readonly card: string; readonly upgraded: boolean }[];
  readonly hp?: number;
  readonly gold?: number;
  readonly relics?: readonly string[];
  readonly flags?: readonly string[];
};

export type RunLogHeader = {
  readonly t: "head";
  readonly format: typeof RUNLOG_FORMAT;
  /** The content's name (core Content.name): which game. */
  readonly game: string;
  readonly build: Build;
  readonly setup: RunLogSetup;
  /** Random, one per run. */
  readonly runId: string;
  /** Random and anonymous, one per browser (or per bot preset); never a name. */
  readonly playerId: string;
  /** ISO time the run started; null when unknown (a converted save). */
  readonly startedAt: string | null;
  readonly who: Who;
  /** The state hash newRun gives: a replay checks it before the first action. */
  readonly start: string;
  /** "live": recorded as played. "save": rebuilt from a save's journal, with no times, undos or look-ups. */
  readonly source: "live" | "save";
  /** A sim's content overrides (sim Overrides), which a reader applies to the game before replaying; absent for a player's run. */
  readonly variant?: unknown;
  /** How a person played, as the run started: what a reader needs to compare one player's times with another's; absent for a bot. */
  readonly client?: ClientInfo;
  /**
   * The player could take back anything since the last act's boss, draws and the foes' turns too, and go on from a lost fight
   * (the owner, 2026-12-24): what such a run shows of luck and skill is not what one played straight through shows.
   */
  readonly free?: true;
};

/**
 * The client a person played on (ux look, 2026-12-06, defect 6: times could not be compared between players): the
 * animation speed setting, the primary pointer, and the window in CSS pixels with its pixel ratio.
 */
export type ClientInfo = {
  readonly speed: string;
  readonly input: "mouse" | "touch";
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
};

/**
 * What a player looked at between two actions, each "kind" or "kind:what", in the order looked at. Kinds: `peek` (a
 * card's face: `peek:c12` a card by uid, `peek:<card id>` one outside the deck), `tip` (a tooltip by its title, every
 * number in it written `#`, so one tooltip has one name: `tip:Draw pile, # unseen`), `pile` (a fight's pile opened:
 * `pile:draw`, `pile:discard`, `pile:exhausted`, `pile:window`), `drawer` (a drawer: `drawer:deck`), `enemy` (an
 * enemy's pattern: `enemy:e3`), `step` (a case step: `step:<key>`), `dayoff` (a day off looked at and backed out of,
 * not taken: `dayoff:study`), `place` (a place between cases: `place:map`), `wiki`.
 */
export type Look = string;

/** One committed action. */
export type RunLogAction = {
  readonly t: "act";
  /** From 1, with no gaps: the number of actions taken once this one is. */
  readonly n: number;
  /** The action's key, exactly as core's actionKey gives it. */
  readonly key: string;
  /** Milliseconds since the previous action (or since the run started); absent when not measured. */
  readonly ms?: number;
  /**
   * Of `ms`, how long the client's replay of the previous action ran before the player could act, or acted and cut it
   * short; `ms - wait` is the player's own time (ux look, 2026-12-06, defect 6: times held the animation, so they
   * could not be compared between speeds). Absent with no replay to wait for (a bot, the text game, an older log).
   */
  readonly wait?: number;
  /** The keys of actions taken back since the previous action, in the order they were taken back. */
  readonly undo?: readonly string[];
  /** What the player looked at since the previous action. */
  readonly look?: readonly Look[];
  /** The state hash after this action, on every HASH_EVERY-th. */
  readonly hash?: string;
  /**
   * The run was gone back into after its end was written: this action follows the one of this number (0: the run's start), and
   * those between are taken back. A log as read holds none (`assembleLines`).
   */
  readonly back?: number;
};

/** One case as the run met it: the footer's line per case. */
export type CaseLine = {
  readonly case: string;
  readonly name: string;
  readonly tier: string;
  readonly act: number;
  readonly day: number;
  /** "cracked": its last step filled; "passed": fought through (rule 181); "unpaid": closed, for nothing; "lost": the run ended in it; "open": the run stopped in it. */
  readonly how: "cracked" | "passed" | "unpaid" | "lost" | "open";
  readonly turns: number;
  /** HP as the case started less HP as it ended, before its rewards healed. */
  readonly hpLost: number;
  /** The turn the player dealt the most damage in, and how much; null when nothing was dealt. */
  readonly biggest: { readonly turn: number; readonly dealt: number } | null;
};

/** Where a run ended and to what. */
export type EndedAt = {
  /** The screen it ended on (an abandoned run stops anywhere). */
  readonly screen: string;
  readonly act: number;
  readonly day: number;
  /** The case it ended in, or null off one. */
  readonly case: string | null;
  readonly turn: number | null;
  /** What dealt the last HP lost: an enemy's name, "Scene", "bleeding"; null when nothing did. */
  readonly by: string | null;
};

/** The footer's summary: the result and the run's shape, readable without a replay and meaningful after the content changes. */
export type RunSummary = {
  /** "unfinished": a log with no footer as a reader reads it (a run still in play, or one whose end never arrived); never in a footer. */
  readonly result: "won" | "lost" | "abandoned" | "unfinished";
  readonly act: number;
  readonly day: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  /** Card ids, "+" after an upgraded one, in the deck's order. */
  readonly deck: readonly string[];
  readonly relics: readonly string[];
  readonly cases: readonly CaseLine[];
  readonly ended: EndedAt;
};

export type RunLogFooter = {
  readonly t: "end";
  /** The actions the run took. */
  readonly n: number;
  /** The state hash after the last action. */
  readonly hash: string;
  /** ISO time the run ended or was abandoned; null when unknown. */
  readonly endedAt: string | null;
  readonly summary: RunSummary;
  /** Undos and look-ups after the last action. */
  readonly undo?: readonly string[];
  readonly look?: readonly Look[];
  /** Milliseconds from the last action to the end (an abandoned run's last look); absent when not measured. */
  readonly ms?: number;
  /** The run was gone back to as it stood after the action of this number, and ended there (RunLogAction.back). */
  readonly back?: number;
};

export type RunLogLine = RunLogHeader | RunLogAction | RunLogFooter;

/**
 * A log as read: its header, its actions in order, and its footer when the run ended. `ends`: how often the run had ended
 * before, and was gone back into; its actions are those that stand, and its footer is its last end's. Absent: never.
 */
export type RunLog = { readonly header: RunLogHeader; readonly actions: readonly RunLogAction[]; readonly footer: RunLogFooter | null; readonly ends?: number };

/** What a recorder sends: some lines of one run, numbered from 0 per run. A server appends each line it does not hold yet. */
export type RunLogChunk = { readonly runId: string; readonly chunk: number; readonly lines: readonly RunLogLine[] };

/** A run id or player id as a server accepts it in a file name: letters, digits and dashes. */
export const ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

/** The identity of a line within its run: a server and a reader keep the first line of each. A run gone back into after its end has an end more. */
export function lineId(l: RunLogLine): string {
  return l.t === "act" ? `act:${l.n}` : l.t === "end" ? `end:${l.n}${l.back === undefined ? "" : `<${l.back}`}` : l.t;
}

/** The actions that stand, of all of a run's in the order of their numbers: one that says `back` follows the one it names. `to`: the run was gone back to after that one, and no action followed. */
export function standing(actions: readonly RunLogAction[], to?: number): RunLogAction[] {
  const out: RunLogAction[] = [];
  const back = (n: number): void => {
    while (out.length > 0 && out[out.length - 1]!.n > n) out.pop();
  };
  for (const a of actions) {
    if (a.back !== undefined) back(a.back);
    out.push(a);
  }
  if (to !== undefined) back(to);
  return out;
}

export class RunLogError extends Error {}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): boolean => Array.isArray(v) && v.every((x) => typeof x === "string");

const countBelow = (v: unknown, n: number): boolean => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < n;

/** One parsed JSON value as a line, or the reason it is not one. */
export function parseLine(v: unknown): RunLogLine | string {
  if (!isObject(v)) return "not an object";
  switch (v["t"]) {
    case "head": {
      if (v["format"] !== RUNLOG_FORMAT) return `format ${String(v["format"])}, not ${RUNLOG_FORMAT}`;
      const b = v["build"];
      const s = v["setup"];
      if (!isObject(b) || typeof b["contentHash"] !== "string" || typeof b["schema"] !== "number") return "a header without its build";
      if (!isObject(s) || typeof s["seed"] !== "number" || (s["difficulty"] !== "regular" && s["difficulty"] !== "hard") || typeof s["coldOpen"] !== "string" || (s["tuning"] !== undefined && typeof s["tuning"] !== "string") || (s["byHand"] !== undefined && s["byHand"] !== true)) return "a header without its setup";
      if (typeof v["game"] !== "string" || typeof v["runId"] !== "string" || typeof v["playerId"] !== "string" || typeof v["start"] !== "string" || !isObject(v["who"])) return "a header missing a field";
      return v as RunLogHeader;
    }
    case "act":
      if (typeof v["n"] !== "number" || !Number.isInteger(v["n"]) || v["n"] < 1 || typeof v["key"] !== "string") return "an action without its number or key";
      if (v["undo"] !== undefined && !isStrings(v["undo"])) return "an action's undo is not a list of keys";
      if (v["look"] !== undefined && !isStrings(v["look"])) return "an action's look is not a list";
      if (v["back"] !== undefined && !countBelow(v["back"], v["n"])) return "an action's back is not the number of an action before it";
      return v as RunLogAction;
    case "end":
      if (typeof v["n"] !== "number" || typeof v["hash"] !== "string" || !isObject(v["summary"])) return "a footer without its count, hash or summary";
      if (v["back"] !== undefined && !countBelow(v["back"], v["n"] + 1)) return "a footer's back is not the number of an action of its run";
      return v as RunLogFooter;
    default:
      return `no line type ${String(v["t"])}`;
  }
}

/**
 * A log read as far as its lines allow, and what kept it from being whole: a reader replays the part it has (ux look,
 * 2026-12-06, defect 4: one torn line or one lost chunk used to refuse the whole run).
 */
export type ReadLog = { readonly log: RunLog; readonly problems: readonly string[] };

/**
 * A log from its lines in any order, as a server's appends or a folder of chunks leave them: the first of each line
 * kept (lineId), actions sorted by number. A missing action (a lost chunk) cuts the log before it, and the footer goes
 * with it, since a replay can rebuild nothing past the gap; each cut is named in `problems`. A run gone back into after its
 * end is one run: the actions that stand, numbered as if no others had been, and its last end; one with none after that is
 * unfinished. Throws a RunLogError only when there is no header: without its start, nothing can be replayed.
 */
export function assembleLines(lines: readonly RunLogLine[]): ReadLog {
  let header: RunLogHeader | null = null;
  const ends = new Map<string, RunLogFooter>();
  const acts = new Map<number, RunLogAction>();
  for (const l of lines) {
    if (l.t === "head") header ??= l;
    else if (l.t === "end") ends.set(lineId(l), ends.get(lineId(l)) ?? l);
    else if (!acts.has(l.n)) acts.set(l.n, l);
  }
  // The last end: the one after the most actions, and of two with none between them the one gone back to.
  const inOrder = [...ends.values()].sort((a, b) => a.n - b.n || Number(a.back !== undefined) - Number(b.back !== undefined));
  let footer = inOrder.at(-1) ?? null;
  if (header === null) throw new RunLogError(acts.size > 0 || footer !== null ? `no header line, though it holds ${acts.size} actions: its first chunk never arrived` : "no header line");
  const problems: string[] = [];
  const sorted = [...acts.values()].sort((a, b) => a.n - b.n);
  const gap = sorted.findIndex((a, i) => a.n !== i + 1);
  const held = gap < 0 ? sorted : sorted.slice(0, gap);
  if (gap >= 0) problems.push(`action ${gap + 1} is missing (the next held is ${sorted[gap]!.n}): a chunk was lost, so the run is read to action ${gap}`);
  let before = inOrder.length - 1;
  if (footer !== null && footer.n < held.length && held[footer.n]!.back !== undefined) {
    // Gone back into, and played since: its end is still to come, or never came.
    before++;
    footer = null;
  } else if (footer !== null && footer.n !== held.length) {
    // Fewer than the footer counts: a chunk never arrived. More: lines were written after the run's end.
    if (gap < 0) problems.push(`the footer counts ${footer.n} actions and the log holds ${held.length}: ${held.length < footer.n ? "a chunk was lost" : "it holds actions past its end"}`);
    problems.push(`its footer (${footer.summary.result}) is not read`);
    footer = null;
  }
  // Gone back into with no end before: its page was hidden as it stood further on, and sent what was played by then.
  const backs = footer?.back !== undefined || held.some((a) => a.back !== undefined);
  if (before < 1 && !backs) return { log: { header, actions: held, footer }, problems };
  const actions = standing(held, footer?.back).map(({ back: _, ...a }, i): RunLogAction => ({ ...a, n: i + 1 }));
  if (footer !== null) {
    const { back: _, ...end } = footer;
    footer = { ...end, n: actions.length };
  }
  return { log: { header, actions, footer, ...(before < 1 ? {} : { ends: before }) }, problems };
}

/** assembleLines for a log that must be whole: any problem throws a RunLogError naming it. */
export function assembleLog(lines: readonly RunLogLine[]): RunLog {
  const r = assembleLines(lines);
  if (r.problems.length > 0) throw new RunLogError(r.problems.join("; "));
  return r.log;
}

/**
 * A log from JSONL text, read as far as it goes: blank lines are skipped; a line that is not JSON (a write cut short)
 * or not a run log line is skipped and named in `problems`; then assembleLines. Throws a RunLogError only when no
 * header line is held.
 */
export function readRunLog(text: string): ReadLog {
  const lines: RunLogLine[] = [];
  const skipped: string[] = [];
  text.split("\n").forEach((raw, i) => {
    if (raw.trim() === "") return;
    let v: unknown;
    try {
      v = JSON.parse(raw);
    } catch {
      skipped.push(`line ${i + 1} is not JSON (a write cut short): skipped`);
      return;
    }
    const l = parseLine(v);
    if (typeof l === "string") skipped.push(`line ${i + 1}: ${l}: skipped`);
    else lines.push(l);
  });
  const r = assembleLines(lines);
  return { log: r.log, problems: [...skipped, ...r.problems] };
}

/** A log from JSONL text that must be whole: readRunLog, and any problem throws a RunLogError naming it. */
export function parseRunLog(text: string): RunLog {
  const r = readRunLog(text);
  if (r.problems.length > 0) throw new RunLogError(r.problems.join("; "));
  return r.log;
}

/** A log as JSONL text: the header, the actions, the footer. */
export function runLogText(log: RunLog): string {
  const lines: RunLogLine[] = [log.header, ...log.actions, ...(log.footer === null ? [] : [log.footer])];
  return lines.map((l) => `${JSON.stringify(l)}\n`).join("");
}

/**
 * What a server appends of a chunk to the lines it already holds for the run: each incoming line whose identity
 * (lineId) it does not hold, in the chunk's order. Appending the result keeps the file append-only and makes a resent
 * chunk (a retry, a beacon that raced a fetch) change nothing.
 */
export function linesToAppend(held: readonly RunLogLine[], incoming: readonly RunLogLine[]): RunLogLine[] {
  const have = new Set(held.map(lineId));
  const out: RunLogLine[] = [];
  for (const l of incoming) {
    const id = lineId(l);
    if (have.has(id)) continue;
    have.add(id);
    out.push(l);
  }
  return out;
}

/** A chunk from a POST body, or the reason it is refused (a server answers 400 with it). */
export function parseChunk(body: string): RunLogChunk | string {
  let v: unknown;
  try {
    v = JSON.parse(body);
  } catch {
    return "the body is not JSON";
  }
  if (!isObject(v)) return "the body is not an object";
  const runId = v["runId"];
  if (typeof runId !== "string" || !ID_PATTERN.test(runId)) return "runId must be 8 to 64 letters, digits or dashes";
  if (typeof v["chunk"] !== "number" || !Number.isInteger(v["chunk"]) || v["chunk"] < 0) return "chunk must be a whole number";
  const raw = v["lines"];
  if (!Array.isArray(raw)) return "lines must be a list";
  const lines: RunLogLine[] = [];
  for (const [i, x] of raw.entries()) {
    const l = parseLine(x);
    if (typeof l === "string") return `line ${i}: ${l}`;
    if (l.t === "head" && l.runId !== runId) return `line ${i}: its header names run ${l.runId}, not ${runId}`;
    lines.push(l);
  }
  return { runId, chunk: v["chunk"], lines };
}
