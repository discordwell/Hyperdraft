// Each trunk numbers its notes in a block of its own (found 2026-12-19, when a second and a third trunk began work
// beside the first). One counter numbers every game's late notes and the ledger's rows (brief/late-notes.ts `nextId`),
// and it counted on one trunk: two trunks that each read the same owner's message gave their rows the same `LN<n>`, so
// the merge of one into the other held two notes under one id, cited by briefs and comments on both sides.
//
// `blocks.json`, beside the ledger, gives a trunk the first number of its block. A trunk it does not name numbers from
// 1, as before. A block ends where the next one starts, so a trunk that has merged another trunk's notes goes on from
// its own highest number and never from theirs.
//
// Two machines on one trunk are two counters too (found 2026-12-21: a second machine and the first each numbered a
// note LN749 between two pushes, for different games). A machine's `lanes.json` may give `notes`, the name it numbers
// under, and `blocks.json` gives that name a start as it gives a trunk one.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** The numbers a trunk gives its notes: above `floor`, below `ceil`. */
export type Block = { readonly floor: number; readonly ceil: number };

/** The block of a trunk no file names, and of a ledger with no blocks file beside it: every number. */
export const WHOLE: Block = { floor: 0, ceil: Number.POSITIVE_INFINITY };

/** The blocks file beside a ledger file. */
export const blocksBeside = (ledger: string): string => join(dirname(ledger), "blocks.json");

/** The first number of each named trunk's block, from a blocks file; none when it is absent. Throws when it does not read. */
export function readBlocks(file: string): ReadonlyMap<string, number> {
  const out = new Map<string, number>();
  if (!existsSync(file)) return out;
  const raw = JSON.parse(readFileSync(file, "utf8")) as unknown;
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw new Error(`${file} is not an object of trunk names and first numbers`);
  for (const [trunk, first] of Object.entries(raw)) {
    if (trunk === "_") continue;
    if (typeof first !== "number" || !Number.isInteger(first) || first < 1) throw new Error(`${file}: ${trunk}'s first number is not a whole number above 0`);
    if ([...out.values()].includes(first)) throw new Error(`${file}: two trunks start at ${first}`);
    out.set(trunk, first);
  }
  return out;
}

/** The block of `trunk` among the starts a blocks file gives: its own start to the next one, or 1 to the lowest start. */
export function blockOf(trunk: string | null, starts: ReadonlyMap<string, number>): Block {
  const first = trunk === null ? undefined : starts.get(trunk);
  const floor = first === undefined ? 0 : first - 1;
  const above = [...starts.values()].filter((n) => n - 1 > floor);
  return { floor, ceil: above.length > 0 ? Math.min(...above) : Number.POSITIVE_INFINITY };
}

function git(dir: string, args: readonly string[]): string | null {
  const r = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** This machine's `lanes.json` (in the folder every worktree shares), as an object; null when absent or unread. */
function lanesFile(dir: string): { readonly trunk?: unknown; readonly notes?: unknown } | null {
  const common = git(dir, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
  if (common === null) return null;
  const lanes = join(common, "yard", "lanes.json");
  if (!existsSync(lanes)) return null;
  try {
    const raw = JSON.parse(readFileSync(lanes, "utf8")) as unknown;
    return typeof raw === "object" && raw !== null ? raw : null;
  } catch {
    // A lanes file that does not read names nothing: the branch answers.
    return null;
  }
}

const named = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);

/**
 * The trunk a folder's checkout works for: the one this machine's lanes are cut from (lanes.json in the folder every
 * worktree shares, so a lane answers as its trunk does), else the branch checked out; null outside a repository.
 */
export function trunkAt(dir: string): string | null {
  if (git(dir, ["rev-parse", "--git-dir"]) === null) return null;
  return named(lanesFile(dir)?.trunk) ?? (git(dir, ["branch", "--show-current"]) || null);
}

/** The name a folder's checkout numbers its notes under: this machine's own (lanes.json `notes`), else its trunk's. */
export function notesNameAt(dir: string): string | null {
  return named(lanesFile(dir)?.notes) ?? trunkAt(dir);
}

/** The block the notes counted against `ledger` are numbered in: this checkout's own name's, by the file beside it. */
export function blockFor(ledger: string | null): Block {
  if (ledger === null) return WHOLE;
  const starts = readBlocks(blocksBeside(ledger));
  return starts.size === 0 ? WHOLE : blockOf(notesNameAt(dirname(ledger)), starts);
}

/** The next free number of a block: one past the highest of `taken` inside it. Throws when the block is full. */
export function nextIn(block: Block, taken: Iterable<number>): number {
  let top = block.floor;
  for (const n of taken) if (n > block.floor && n < block.ceil) top = Math.max(top, n);
  if (top + 1 >= block.ceil) throw new Error(`the notes' block ${block.floor + 1} to ${block.ceil - 1} is full: give this trunk a new start in harness/ledger/blocks.json`);
  return top + 1;
}
