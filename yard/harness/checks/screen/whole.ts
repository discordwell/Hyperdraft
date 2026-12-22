// The whole game in a real browser (DESIGN 7.4, L87: "We'll do the full integration test once at the very end"; B5.13-
// record: a run "in a form a tool can read back"). `pnpm full` on a game the shell draws (loops/whole.ts) plays the
// whole game from its title to an ending by the game's own gestures, in step with a headless copy of its engine, on
// each difficulty at two window sizes, and replays each run from the log the page recorded. It writes this record; the
// check `screen.recording-replays` reads it. The tests are pure functions of the record, so a planted record fails them
// as a planted page would. A record is held to the acts its stage holds built (graph.ts `heldActs`): each run must
// finish those, and may die in a later act, which it has only played through.

import { join } from "node:path";

export const WHOLE_VERSION = 1;

/** The window sizes a whole game is played at: the design's size and the grid's smallest (harness/targets.ts SIZE_GRID). */
export const WHOLE_SIZES = ["1440x900", "1024x768"] as const;
export const WHOLE_DIFFICULTIES = ["regular", "hard"] as const;

/** Where `pnpm full` writes a shell game's record, under yard/ (one folder a game, beside its facts). Not in git. */
export const wholeSubpath = (gameId: string): string => join("loops", ".cache", gameId, "full", "record.json");

/** What told the page and the copy apart first. */
export type DiffKind =
  /** The page's observation is not the copy's. */
  | "observation"
  /** The page offers other actions than the copy. */
  | "legal"
  /** A number the page shows by its `data-value-of` is not the engine's value. */
  | "number"
  /** The page did not take an action the copy took: its gesture was made and the page's run did not move. */
  | "refused"
  /** The page has no control for the action the player chose, or the run's end is not drawn as one. */
  | "control"
  /** The page said an error. */
  | "errors";

/** The first difference between the page and the headless copy: after which action, where, and both values. */
export type Divergence = {
  /** Actions taken before it was seen (0: at the run's start). */
  readonly at: number;
  /** The action it was seen after, or "the start". */
  readonly after: string;
  readonly kind: DiffKind;
  /** Where in the values they differ (`screen.hand[2].cost`), or what was compared. */
  readonly path: string;
  readonly page: unknown;
  readonly engine: unknown;
};

/** The run's record as the page sent it, replayed through the game's engine. */
export type Replay = {
  /** Lines the page sent: header, actions and footer. */
  readonly lines: number;
  /** The final state hash the replay reached, or null when it was refused. */
  readonly hash: string | null;
  /** The headless copy's final state hash. */
  readonly want: string;
  /** Why the replay refused the record, or null. */
  readonly refused: string | null;
};

export type WholeRun = {
  readonly difficulty: (typeof WHOLE_DIFFICULTIES)[number];
  readonly size: string;
  readonly seed: number;
  /** How the run ended, or null when it did not reach an ending. */
  readonly result: "won" | "lost" | null;
  readonly actions: number;
  /** The kinds of page the run showed, in the order first seen. */
  readonly pages: readonly string[];
  /** The last act the run reached, of the pack's acts. */
  readonly acts: { readonly reached: number; readonly of: number };
  readonly diverged: Divergence | null;
  /** The game's gestures the actions were made by, by kind (click, drag, key), and how many of each. */
  readonly gestures: Readonly<Record<string, number>>;
  /** Null when the run did not end, or diverged first. */
  readonly replay: Replay | null;
  /** Why the run could not be played to its end (a crash, a time out), or null. */
  readonly error: string | null;
  readonly ms: number;
};

export type PlantId = "view-number" | "refused-action" | "dropped-action";
export const PLANTS: readonly PlantId[] = ["view-number", "refused-action", "dropped-action"];

/** A fault planted into a live run, and that run. */
export type WholePlant = { readonly plant: PlantId; readonly what: string; readonly run: WholeRun };

/**
 * The acts a record is held to (graph.ts `heldActs`): the stage `pnpm full` ran for (`--stage`), and how many acts,
 * from the first, its runs must finish. A later act a run reaches is only played through: it may die there.
 */
export type Held = { readonly stage: string | null; readonly acts: number; readonly why: string };

export type WholeRecord = {
  readonly game: string;
  readonly version: number;
  /** The client build played (loops/facts.ts buildId). */
  readonly build: string;
  readonly at: string;
  /** Who chose the actions, and how it reads the page's state. */
  readonly player: string;
  /** Absent in a record written before the bound: it is held to every act. */
  readonly held?: Held;
  readonly runs: readonly WholeRun[];
  readonly plants: readonly WholePlant[];
};

/** The acts a record's runs are held to: its own bound, or every act of its runs for a record that names none. */
export const heldOf = (rec: WholeRecord): number => rec.held?.acts ?? Math.max(1, ...rec.runs.map((r) => r.acts.of));

/** Whether a run finished every held act: it reached an act past them, or it won in the last of them or later. */
export const finishedHeld = (r: WholeRun, held: number): boolean => r.acts.reached > held || (r.result === "won" && r.acts.reached >= Math.min(held, r.acts.of));

/** "acts 1 to 2", "act 1": acts from `a` to `b`. */
const actsText = (a: number, b: number): string => (a === b ? `act ${a}` : `acts ${a} to ${b}`);

/** How a run stood against the held acts, in words: which it held, which it only played through, which it never reached. */
export function heldText(r: WholeRun, held: number): string {
  const top = Math.min(held, r.acts.of);
  const through = r.acts.reached > top ? `; played through ${actsText(top + 1, r.acts.reached)}${r.result === "lost" ? `, and died in act ${r.acts.reached}` : ""}` : "";
  const unreached = r.result !== "won" && r.acts.reached < r.acts.of ? `; not reached ${actsText(r.acts.reached + 1, r.acts.of)}` : "";
  return `held ${actsText(1, top)} of ${r.acts.of}${through}${unreached}`;
}

const show = (v: unknown): string => {
  const s = JSON.stringify(v);
  return s === undefined ? "nothing" : s.length > 120 ? `${s.slice(0, 117)}...` : s;
};

/**
 * Where two JSON values first differ, and the two values there, or null when they are equal. Objects by their keys in
 * order (a key one side lacks is a difference), arrays by index then by length.
 */
export function firstDifference(page: unknown, engine: unknown, path = ""): { readonly path: string; readonly page: unknown; readonly engine: unknown } | null {
  if (Object.is(page, engine)) return null;
  const here = { path: path === "" ? "(the whole value)" : path, page, engine };
  if (typeof page !== "object" || typeof engine !== "object" || page === null || engine === null) return here;
  if (Array.isArray(page) !== Array.isArray(engine)) return here;
  if (Array.isArray(page) && Array.isArray(engine)) {
    for (let i = 0; i < Math.min(page.length, engine.length); i++) {
      const d = firstDifference(page[i], engine[i], `${path}[${i}]`);
      if (d !== null) return d;
    }
    return page.length === engine.length ? null : { path: `${path}.length`, page: page.length, engine: engine.length };
  }
  const a = page as Record<string, unknown>;
  const b = engine as Record<string, unknown>;
  for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])]) {
    const at = path === "" ? k : `${path}.${k}`;
    if (!(k in a)) return { path: at, page: undefined, engine: b[k] };
    if (!(k in b)) return { path: at, page: a[k], engine: undefined };
    const d = firstDifference(a[k], b[k], at);
    if (d !== null) return d;
  }
  return null;
}

/** A divergence in a sentence: after which action, what, where, and both values. */
export function divergenceText(d: Divergence): string {
  const when = d.at === 0 ? "at the run's start" : `after action ${d.at} (${d.after})`;
  switch (d.kind) {
    case "observation":
      return `${when}, the page's observation differs from the engine's at ${d.path}: the page ${show(d.page)}, the engine ${show(d.engine)}`;
    case "legal":
      return `${when}, the page offers other actions than the engine at ${d.path}: the page ${show(d.page)}, the engine ${show(d.engine)}`;
    case "number":
      return `${when}, the page shows ${d.path} as ${show(d.page)} and the engine holds ${show(d.engine)}`;
    case "refused":
      return `at action ${d.at}, the page did not take ${d.path}, which the engine took: ${String(d.page)}`;
    case "control":
      return `${when}, ${d.path}: the page ${show(d.page)}, the engine ${show(d.engine)}`;
    case "errors":
      return `${when}, the page said ${show(d.page)}`;
  }
}

/** What a fault of a run is about: the run itself, its acts, the page against the copy, or its record. */
/** `stuck`: the page would not take an action the engine offers, or has no control for it. */
export type RunFaultKind = "run" | "stuck" | "acts" | "diverged" | "replay";

/**
 * What is wrong with one run, each with its kind; none for a run played to an ending in step and replayed to its hash
 * that finished the `held` acts (by default every act). A run that dies in a later act it was not held to is no fault.
 */
export function runFaults(r: WholeRun, held: number = r.acts.of): { readonly kind: RunFaultKind; readonly text: string }[] {
  const out: { kind: RunFaultKind; text: string }[] = [];
  const at = `${r.difficulty} at ${r.size} (seed ${r.seed})`;
  if (r.error !== null) out.push({ kind: "run", text: `${at}: ${r.error}` });
  if (r.diverged !== null) out.push({ kind: r.diverged.kind === "refused" || r.diverged.kind === "control" ? "stuck" : "diverged", text: `${at}: ${divergenceText(r.diverged)}` });
  if (r.error === null && r.diverged === null && r.result === null) out.push({ kind: "run", text: `${at}: the run reached no ending in ${r.actions} actions` });
  // A run with no ending is that run's fault, said above, unless it stopped short of the last held act.
  const top = Math.min(held, r.acts.of);
  if (!finishedHeld(r, held) && (r.result !== null || r.acts.reached < top)) {
    out.push({ kind: "acts", text: `${at}: the run stopped in act ${r.acts.reached} of ${r.acts.of} (${r.result ?? "no ending"}), inside the acts it is held to (${actsText(1, top)}), so ${r.acts.reached < top ? `${actsText(r.acts.reached + 1, top)} and the end of act ${r.acts.reached} were` : `the end of act ${r.acts.reached} was`} not played` });
  }
  if (r.result !== null && r.diverged === null) {
    if (r.replay === null) out.push({ kind: "replay", text: `${at}: the run's record was not replayed` });
    else if (r.replay.refused !== null) out.push({ kind: "replay", text: `${at}: the run's record (${r.replay.lines} lines) does not replay: ${r.replay.refused}` });
    else if (r.replay.hash !== r.replay.want) out.push({ kind: "replay", text: `${at}: the run's record replays to state ${r.replay.hash}, the run ended in ${r.replay.want}` });
  }
  return out;
}

/** Whether a planted run was told from a sound one by the test it aims at. */
export function plantCaught(p: WholePlant): boolean {
  const d = p.run.diverged;
  switch (p.plant) {
    case "view-number":
      return d !== null && d.kind === "number";
    case "refused-action":
      return d !== null && (d.kind === "refused" || d.kind === "control");
    case "dropped-action": {
      const r = p.run.replay;
      return r !== null && (r.refused !== null || r.hash !== r.want);
    }
  }
}

/** The difficulty and size pairs a record lacks a run of. */
export function missingRuns(rec: WholeRecord): string[] {
  const out: string[] = [];
  for (const d of WHOLE_DIFFICULTIES) for (const s of WHOLE_SIZES) if (!rec.runs.some((r) => r.difficulty === d && r.size === s)) out.push(`${d} at ${s}`);
  return out;
}
