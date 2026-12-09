// The frames record's rounds, kept as each ends (loops/frames.ts): a record stopped part way (its own budget in a graphics
// loop, a stage's end, a person's ^C) resumes at the round after the last one kept, and plays what it would have played,
// since each round's seeds and its cases follow from the rounds before it. One file a round in a folder keyed like the
// record's cache, written whole or not at all; the folder goes once the record is.

import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** One round as kept: how many runs and encounters it played, and every state it tagged. */
export type KeptRound<T> = { readonly played: number; readonly states: readonly T[] };

const roundFile = (dir: string, r: number): string => join(dir, `${r}.jsonl`);

/** Keeps round `r`: its count on the first line, then a state a line, written to a scratch file and renamed into place. */
export function keepRound<T>(dir: string, r: number, round: KeptRound<T>): void {
  mkdirSync(dir, { recursive: true });
  const part = `${roundFile(dir, r)}.part`;
  writeFileSync(part, [JSON.stringify({ played: round.played }), ...round.states.map((s) => JSON.stringify(s))].join("\n") + "\n");
  renameSync(part, roundFile(dir, r));
}

/** The rounds kept, from round 0 up to the first one missing, in order. */
export function keptRounds<T>(dir: string): KeptRound<T>[] {
  const out: KeptRound<T>[] = [];
  for (let r = 0; existsSync(roundFile(dir, r)); r++) {
    const [head, ...lines] = readFileSync(roundFile(dir, r), "utf8").split("\n").filter((l) => l !== "");
    out.push({ played: (JSON.parse(head!) as { played: number }).played, states: lines.map((l) => JSON.parse(l) as T) });
  }
  return out;
}

export function dropRounds(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
}
