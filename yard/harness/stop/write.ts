// Writes a stop page: `runs/<game>/stops/<n>/index.html`, and beside it `asked.json`, the questions the page asked
// with the default that stands for each, which `yard go` reads. Run twice on the same run folder and clock, it writes
// the same bytes.

import { mkdirSync, readFileSync, existsSync, renameSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import type { RunState, StopNo } from "../run/state.ts";
import { renderStopPage } from "./page.ts";
import { type Question, readStop } from "./read.ts";

export const stopFolder = (dir: string, n: StopNo): string => join(dir, "stops", `${n}`);
export const askedFile = (dir: string, n: StopNo): string => join(stopFolder(dir, n), "asked.json");

export type WriteStop = {
  readonly dir: string;
  readonly n: StopNo;
  readonly now: string;
  readonly state?: RunState;
  readonly harness?: string | null;
  readonly marks?: boolean;
  /** The game's manifest, when the caller holds it (read.ts `StopInput`). */
  readonly manifest?: Manifest;
  /** Where the recorded frames are read (read.ts `StopInput`). */
  readonly facts?: string;
  /** Where the owner's recorded runs are read (read.ts `StopInput`). */
  readonly runs?: readonly string[];
  /** The checkout the session plays from, whose shared git folder holds the play copy (read.ts `StopInput`). */
  readonly repo?: string;
};

function put(file: string, text: string): void {
  if (existsSync(file) && readFileSync(file, "utf8") === text) return;
  writeFileSync(`${file}.tmp`, text);
  renameSync(`${file}.tmp`, file);
}

/** Writes the page and its questions. Returns the page's path inside the run folder. */
export async function writeStopPage(w: WriteStop): Promise<{ readonly page: string; readonly file: string; readonly questions: readonly Question[]; readonly unread: readonly string[] }> {
  const data = await readStop({ dir: w.dir, n: w.n, now: w.now, ...(w.state ? { state: w.state } : {}), harness: w.harness ?? null, marks: w.marks ?? false, ...(w.manifest ? { manifest: w.manifest } : {}), ...(w.facts ? { facts: w.facts } : {}), ...(w.runs ? { runs: w.runs } : {}), ...(w.repo ? { repo: w.repo } : {}) });
  const folder = stopFolder(w.dir, w.n);
  mkdirSync(folder, { recursive: true });
  const file = join(folder, "index.html");
  put(file, renderStopPage(data));
  put(askedFile(w.dir, w.n), `${JSON.stringify(data.questions, null, 2)}\n`);
  return { page: relative(w.dir, file), file, questions: data.questions, unread: data.unread };
}

/** The questions a stop page asked, as `yard go` reads them. */
export function readAsked(dir: string, n: StopNo): Question[] {
  const file = askedFile(dir, n);
  if (!existsSync(file)) return [];
  const raw = JSON.parse(readFileSync(file, "utf8")) as unknown;
  return Array.isArray(raw) ? (raw as Question[]) : [];
}
