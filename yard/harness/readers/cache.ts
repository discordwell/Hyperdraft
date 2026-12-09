// The reader cache: `games/<game>/readers/answers.jsonl` (one answer a line, appended) and `calibration.json` (each
// reader's calibration, by question and run). In the game's folder, in the graphics lane (harness/run/lanes.ts), so a
// screens stage that runs the reader stage in its lane commits what it paid for and its gate reads it there; tracked in
// git, because an answer costs a model call and is kept until the frame it answers changes. A loop reads these files
// and never calls a reader.
//
// Each entry is signed by the reader stage with this machine's key (sign.ts), and only what verifies is counted: a line
// typed or edited in the file, or one written on another machine, is read as no answer (`unsigned` counts them).

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { keyFile, signerAt } from "./sign.ts";
import type { Answer, CacheEntry, Calibration } from "./types.ts";

/** The cache's folder under `root` (the yard/ folder): the game's own. */
export const readersDir = (root: string, gameId: string): string => join(root, "games", gameId, "readers");

const slot = (question: string, key: string, reader: string, version: string) => `${question}\0${key}\0${reader}@${version}`;

export type Cache = {
  readonly dir: string;
  /** The answer a reader's version gave a question on a frame, or undefined. */
  answer(question: string, key: string, reader: string, version: string): Answer | undefined;
  /** Every answer on file for a question on a frame, by reader@version. */
  answers(question: string, key: string): ReadonlyMap<string, Answer>;
  put(e: CacheEntry): void;
  /** The latest calibration of each reader@version for a question and run. */
  calibrations(question: string, run: string): readonly Calibration[];
  /** Every calibration on file for a question, of any run: what a call cost before. */
  history(question: string): readonly Calibration[];
  putCalibration(c: Calibration): void;
  readonly size: number;
  /** Lines on file that do not verify, answers and calibrations: not counted. */
  readonly unsigned: number;
  /** Why nothing on file can verify, or null: this machine has no reader key. */
  readonly keyless: string | null;
};

/**
 * The cache of a game's readers. `sign`: the reader stage, which writes, makes this machine's key when it has none; a
 * check only reads, and with no key counts nothing.
 */
export function openCache(root: string, gameId: string, opts: { readonly sign?: boolean } = {}): Cache {
  const dir = readersDir(root, gameId);
  const answersFile = join(dir, "answers.jsonl");
  const calFile = join(dir, "calibration.json");
  const file = keyFile(root);
  const signer = signerAt(file, opts.sign === true);
  const ok = (v: { readonly sig?: string }): boolean => signer !== null && signer.verify(v);
  let unsigned = 0;
  const byslot = new Map<string, CacheEntry>();
  if (existsSync(answersFile))
    for (const line of readFileSync(answersFile, "utf8").split("\n")) {
      if (line.trim() === "") continue;
      const e = JSON.parse(line) as CacheEntry;
      if (ok(e)) byslot.set(slot(e.question, e.key, e.reader, e.version), e);
      else unsigned++;
    }
  // A calibration written before readers had kinds was a scripted reader's: the stage wrote no other.
  const onFile: Calibration[] = existsSync(calFile) ? (JSON.parse(readFileSync(calFile, "utf8")) as Calibration[]) : [];
  let cals: Calibration[] = onFile.filter(ok).map((c) => ({ ...c, kind: c.kind ?? "scripted" }));
  unsigned += onFile.length - cals.length;
  const signed = <T extends object>(v: T): T & { readonly sig: string } => {
    if (signer === null) throw new Error(`reader cache: no reader key at ${file}; only the reader stage writes answers`);
    const { sig: _drop, ...rest } = v as T & { sig?: string };
    return { ...(rest as T), sig: signer.sign(rest) };
  };
  return {
    dir,
    answer: (q, key, reader, version) => byslot.get(slot(q, key, reader, version))?.answer,
    answers(q, key) {
      const out = new Map<string, Answer>();
      for (const e of byslot.values()) if (e.question === q && e.key === key) out.set(`${e.reader}@${e.version}`, e.answer);
      return out;
    },
    put(raw) {
      const e = signed(raw);
      mkdirSync(dir, { recursive: true });
      appendFileSync(answersFile, `${JSON.stringify(e)}\n`);
      byslot.set(slot(e.question, e.key, e.reader, e.version), e);
    },
    calibrations: (q, run) => cals.filter((c) => c.question === q && c.run === run),
    history: (q) => cals.filter((c) => c.question === q),
    putCalibration(raw) {
      const c = signed(raw);
      cals = [...cals.filter((x) => !(x.question === c.question && x.run === c.run && x.reader === c.reader && x.version === c.version)), c];
      mkdirSync(dir, { recursive: true });
      writeFileSync(calFile, `${JSON.stringify(cals, null, 1)}\n`);
    },
    get size() {
      return byslot.size;
    },
    get unsigned() {
      return unsigned;
    },
    keyless: signer === null ? `this machine has no reader key (${file}): only the reader stage makes it` : null,
  };
}
