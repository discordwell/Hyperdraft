// `runs/<game>/journal.jsonl` (DESIGN 2.1): one event a line, with a real timestamp.
//
// Every row carries a key that names the transition it records. An append skips a key the file already holds, so a
// transition replayed after `advance` was killed between writing the journal and writing state.json is recorded
// once. A torn last line (a kill mid-write) is closed off before the next append and skipped on read.

import { appendFileSync, closeSync, existsSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { join } from "node:path";

/** The events of 2.1's journal, and the runner's own: rounds, ceilings, steps back, the degraded mode, halts. */
export type JournalEvent =
  | "ready" // a launch line printed
  | "started" // the session recorded the launch
  | "result"
  | "failed" // a stopped list or a failed row in the workflow's journal: revive, never retry fresh
  | "gate" // a stage's end answered: what it said, and what holds it
  | "merge"
  | "reading" // the reading of a landed commit started, or a part of it filed (reading.ts)
  | "found" // a finding filed or seen again (found.ts)
  | "closed" // a finding a later reading passed, or whose note a stage took
  | "trunk" // the trunk merged into a stage's lane before a launch (stage.ts trunkIntoHeld)
  | "carried" // a send-back's round found an older round's work in its lane and carried it as a patch (carry.ts); or a step back carried, not taken (LN384)
  | "withdrawn" // a runner's step back taken back (`yard withdraw`, run/withdraw.ts)
  | "note"
  | "load"
  | "agent-hours"
  | "model-runs"
  | "by hand" // every act of the session outside launch, advance, revive and intake
  | "round" // a new round, with its loop and why
  | "progress" // a round's worst gap, and whether it moved
  | "ceiling" // a loop reached its end (2.5)
  | "premise" // a premise attack
  | "step-back"
  | "kept" // the owner's words keep stages' results, with no send-back (`yard back --keep` alone; guard.ts keptBy)
  | "bound" // a step back refused at its bound
  | "stale" // stages reopened by a step back
  | "degraded" // 2.7
  | "listed" // what is said once and holds nothing
  | "page"
  | "stop"
  | "bill"
  | "message" // one message to the owner
  | "halt"
  | "resume"
  | "finished"
  | "ask" // an ask across lanes given the stage that must close it, answered or declined (`yard ask`)
  | "referee"; // a several stage's referee finding carried to a later stage, or not carried and why (run/referee.ts)

export type JournalRow = {
  readonly at: string;
  readonly key: string;
  readonly event: JournalEvent;
  readonly stage?: string;
  readonly round?: number;
  readonly [field: string]: unknown;
};

export const journalPath = (dir: string): string => join(dir, "journal.jsonl");

/** Every row that parses, in file order. */
export function readJournal(dir: string): readonly JournalRow[] {
  const file = journalPath(dir);
  if (!existsSync(file)) return [];
  const rows: JournalRow[] = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (line.trim() === "") continue;
    try {
      const row = JSON.parse(line) as JournalRow;
      if (typeof row.key === "string" && typeof row.event === "string") rows.push(row);
    } catch {
      // a torn line from a killed write
    }
  }
  return rows;
}

function endsInNewline(file: string): boolean {
  const size = statSync(file).size;
  if (size === 0) return true;
  const fd = openSync(file, "r");
  try {
    const b = Buffer.alloc(1);
    readSync(fd, b, 0, 1, size - 1);
    return b[0] === 0x0a;
  } finally {
    closeSync(fd);
  }
}

/** Appends the rows whose keys the journal does not hold yet. Returns the rows written. */
export function appendJournal(dir: string, rows: readonly JournalRow[], held: Set<string> = new Set(readJournal(dir).map((r) => r.key))): readonly JournalRow[] {
  const fresh: JournalRow[] = [];
  for (const r of rows) {
    if (held.has(r.key)) continue;
    held.add(r.key);
    fresh.push(r);
  }
  if (fresh.length === 0) return fresh;
  const file = journalPath(dir);
  const lead = existsSync(file) && !endsInNewline(file) ? "\n" : "";
  appendFileSync(file, lead + fresh.map((r) => JSON.stringify(r)).join("\n") + "\n");
  return fresh;
}
