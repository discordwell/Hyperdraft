// Asks across lanes (DESIGN 2.1; head.md "Asks"): `runs/<game>/asks.jsonl`, one line an ask. A stage that needs a
// change in another lane's paths writes an ask instead of the edit. What reads them:
//
//   - The gate. An open ask blocks a stage's end only when it is addressed to one of the stage's lanes AND names that
//     stage as the one to close it (`stage`). An ask nobody owns blocks nothing: the second game's style stage was
//     refused at its gate on an ask to its lane written two stages earlier, which no stage had been told to close.
//   - The launch. A stage's briefs list the open asks it must close (generate.ts), so its end does not surprise it.
//   - STATUS.md. An ask addressed to the harness never blocks a game's stage; the open ones are listed there.
//   - The stop page. An ask addressed to the owner is a choice only the owner makes (the third game's licence notice,
//     T1-notice, 2026-12-10): it blocks no stage, and the next stop page shows it among its questions, with its default.
//
// `yard ask` (harness/cmd/ask.ts) names the stage that must close an ask, and answers or declines one; each act is a
// journal row. A line is rewritten in place, every other line kept byte for byte.

import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export type AskStatus = "open" | "closed" | "declined";

export type Ask = {
  readonly id: string;
  readonly from: string;
  /** The lane addressed (gameplay, graphics, words or harness), or the owner (`OWNER`): a choice that is the owner's. */
  readonly to: string;
  readonly what: string;
  /** The file the ask is about, from the repository's root, when one is known: the shell's file a game's stage found
   * short, so the harness unit that takes the ask starts there. */
  readonly path?: string;
  readonly status: AskStatus;
  /** The stage that must close it, once one is named; until then it blocks no gate. */
  readonly stage?: string;
  /** For an ask to the owner: what the run does if the owner says nothing, as a stop page's question says it. */
  readonly default?: string;
  /** For an ask to the owner: the question as said to him, with no id or path (WORDS.md); a stop page's first screen
   * says it in place of `what`. */
  readonly plain?: string;
  /** Who answered or declined it, how, and when. */
  readonly by?: string;
  readonly how?: string;
  readonly at?: string;
};

export const asksFile = (dir: string): string => join(dir, "asks.jsonl");

/** One line, read at the boundary: null for a torn line or one with no id or lane. */
export function parseAsk(line: string): Ask | null {
  let o: Record<string, unknown>;
  try {
    o = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (typeof o !== "object" || o === null || typeof o["id"] !== "string" || typeof o["to"] !== "string") return null;
  // Anything but closed or declined is open, as the gate has always read it (a hand-written "answered" stays open).
  const status: AskStatus = o["status"] === "closed" || o["status"] === "declined" ? o["status"] : "open";
  const str = (k: string) => (typeof o[k] === "string" ? { [k]: o[k] as string } : {});
  return { id: o["id"], from: typeof o["from"] === "string" ? o["from"] : "", to: o["to"], what: typeof o["what"] === "string" ? o["what"] : "", status, ...str("path"), ...str("stage"), ...str("default"), ...str("plain"), ...str("by"), ...str("how"), ...str("at") };
}

/** Every ask of a run, in file order. */
export function readAsks(dir: string): readonly Ask[] {
  const f = asksFile(dir);
  if (!existsSync(f)) return [];
  return readFileSync(f, "utf8").split("\n").flatMap((l) => (l.trim() === "" ? [] : [parseAsk(l)].filter((a): a is Ask => a !== null)));
}

export const isOpen = (a: Ask): boolean => a.status === "open";

/** The open asks a stage must close: those that name it. */
export const asksOf = (asks: readonly Ask[], stage: string): readonly Ask[] => asks.filter((a) => isOpen(a) && a.stage === stage);

/** The open asks that block a stage's end: addressed to one of its lanes, and naming it as the stage to close them. */
export const blockingAsks = (asks: readonly Ask[], stage: string, lanes: readonly string[]): readonly Ask[] => asksOf(asks, stage).filter((a) => lanes.includes(a.to));

/** Open asks to the harness: never a game's stage's to close, so listed on STATUS.md. */
export const harnessAsks = (asks: readonly Ask[]): readonly Ask[] => asks.filter((a) => isOpen(a) && a.to === "harness");

/** Who an ask is addressed to when the choice is the owner's: no lane closes it, and a stop page asks it. */
export const OWNER = "owner";

/** Open asks to the owner: each is a question on the next stop page (stop/read.ts). */
export const ownerAsks = (asks: readonly Ask[]): readonly Ask[] => asks.filter((a) => isOpen(a) && a.to === OWNER);

/** Open asks to a game's lane that no stage has been named to close: they block nothing until one is. */
export const unownedAsks = (asks: readonly Ask[]): readonly Ask[] => asks.filter((a) => isOpen(a) && a.to !== "harness" && a.to !== OWNER && a.stage === undefined);

/** The line a gate, a brief or a page prints for an ask: its id, its lane, and its own words. */
export const askLine = (a: Ask): string => `${a.id} (to ${a.to}${a.stage ? `, for ${a.stage}` : ""}${a.path ? `, about ${a.path}` : ""}): ${a.what}`;

/**
 * Files an ask under `id` unless one under it is open: run again, it asks once. An earlier one under it that was closed
 * or declined keeps its line, and this one takes the next free `<id>-<n>`, so each line keeps an id of its own
 * (`updateAsk`). Its line is written as the other asks' are: id, from, to, what, path, status, at. Returns the ask open
 * under the id, and whether this call wrote it.
 */
export function askOnce(dir: string, id: string, ask: { readonly from: string; readonly to: string; readonly what: string; readonly path?: string; readonly at: string }): { readonly ask: Ask; readonly made: boolean } {
  const asks = readAsks(dir);
  const ofId = (x: Ask): boolean => x.id === id || (x.id.startsWith(`${id}-`) && /^\d+$/.test(x.id.slice(id.length + 1)));
  const open = asks.find((x) => ofId(x) && isOpen(x));
  if (open !== undefined) return { ask: open, made: false };
  const taken = new Set(asks.map((x) => x.id));
  let next = id;
  for (let n = 2; taken.has(next); n++) next = `${id}-${n}`;
  const made: Ask = { id: next, from: ask.from, to: ask.to, what: ask.what, ...(ask.path === undefined ? {} : { path: ask.path }), status: "open", at: ask.at };
  const f = asksFile(dir);
  mkdirSync(dir, { recursive: true });
  // A file whose last line has no end would take this line onto it.
  const lead = existsSync(f) && !/(^|\n)$/.test(readFileSync(f, "utf8")) ? "\n" : "";
  appendFileSync(f, `${lead}${JSON.stringify(made)}\n`);
  return { ask: made, made: true };
}

export class AskError extends Error {}

/**
 * Changes one ask by its id and rewrites its line in place; every other line is kept as it was. Throws an AskError
 * when there is no such ask, or two lines hold its id. Returns the ask as written.
 */
export function updateAsk(dir: string, id: string, change: (a: Ask) => Ask): Ask {
  const f = asksFile(dir);
  if (!existsSync(f)) throw new AskError(`no asks at ${f}`);
  const lines = readFileSync(f, "utf8").split("\n");
  const at = lines.flatMap((l, i) => (parseAsk(l)?.id === id ? [i] : []));
  if (at.length === 0) throw new AskError(`no ask '${id}'; the asks are ${readAsks(dir).map((a) => a.id).join(", ") || "none"}`);
  if (at.length > 1) throw new AskError(`ask '${id}' is on ${at.length} lines of asks.jsonl; give each its own id first`);
  const next = change(parseAsk(lines[at[0]!]!)!);
  // Its own fields first, as head.md writes them, then what was added; nothing it held is dropped.
  const old = JSON.parse(lines[at[0]!]!) as Record<string, unknown>;
  lines[at[0]!] = JSON.stringify({ ...old, ...next });
  const tmp = `${f}.${process.pid}.tmp`;
  writeFileSync(tmp, lines.join("\n"));
  renameSync(tmp, f);
  return next;
}
