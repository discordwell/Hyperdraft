// The reader cache: `games/<game>/readers/answers.jsonl` (one answer a line, appended) and `calibration.json` (each
// reader's calibration, by question and run). In the game's folder, in the graphics lane (harness/run/lanes.ts), so a
// screens stage that runs the reader stage in its lane commits what it paid for and its gate reads it there; tracked in
// git, because an answer costs a model call and is kept until the page it answers changes. A loop reads these files
// and never calls a reader.
//
// An answer is filed under its page's key (frames.ts `frameKey`: the frame, the size, the words and boxes drawn) and
// with the look of the picture its reader was shown (look.ts): it answers for the page only while the page's look, as
// the facts step photographed it, is the same picture (the HE check, 2026-12-09: a hand filtered to 12% after a first
// read kept its old answers). A page whose look changed is asked again; its old answers stay on file.
//
// Each entry is signed by the reader stage with this machine's key (sign.ts), with the game's id inside what is signed,
// and only what verifies for this game is counted: a line typed or edited in the file, one written on another machine,
// and one copied in from another game's folder are read as no answer (`unsigned` counts them). Lines signed before the
// signature named the game and the answer its picture (`old`) are not counted either: the stage asks those pages again
// once.

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { answersFor } from "./look.ts";
import { keyFile, signerAt } from "./sign.ts";
import type { Answer, CacheEntry, Calibration } from "./types.ts";

/** The cache's folder under `root` (the yard/ folder): the game's own. */
export const readersDir = (root: string, gameId: string): string => join(root, "games", gameId, "readers");

const slot = (question: string, key: string, reader: string, version: string) => `${question}\0${key}\0${reader}@${version}`;

export type Cache = {
  readonly dir: string;
  /** The answer a reader's version gave a question on a page whose look is `look` (null: no photograph), or undefined. */
  answer(question: string, key: string, reader: string, version: string, look: string | null): Answer | undefined;
  /** Every answer on file for a question on a page whose look is `look`, by reader@version: the latest of each. */
  answers(question: string, key: string, look: string | null): ReadonlyMap<string, Answer>;
  /** Files an answer for this game, signed. */
  put(e: Omit<CacheEntry, "game">): void;
  /** The latest calibration of each reader@version for a question and run. */
  calibrations(question: string, run: string): readonly Calibration[];
  /** Every calibration on file for a question, of any run: what a call cost before. */
  history(question: string): readonly Calibration[];
  putCalibration(c: Omit<Calibration, "game">): void;
  /** Answers counted: verified, this game's. */
  readonly size: number;
  /** Lines on file that do not verify for this game, answers and calibrations: typed, edited, another machine's or another game's. */
  readonly unsigned: number;
  /** Lines this machine signed before the signature named the game and the answer its picture: not counted. */
  readonly old: number;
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
  const verifies = (v: { readonly sig?: string }): boolean => signer !== null && signer.verify(v);
  // This game's: the game is inside what is signed, so a line copied from another game's folder does not count.
  const ours = (v: { readonly sig?: string; readonly game?: string }): boolean => v.game === gameId && verifies(v);
  let unsigned = 0;
  let old = 0;
  const tally = (v: { readonly sig?: string; readonly game?: string }): void => {
    if (v.game === undefined && verifies(v)) old++;
    else unsigned++;
  };
  // Every entry of a slot, oldest first: a page asked again when its look changed keeps its earlier answers.
  const byslot = new Map<string, CacheEntry[]>();
  const keep = (e: CacheEntry): void => {
    const k = slot(e.question, e.key, e.reader, e.version);
    byslot.set(k, [...(byslot.get(k) ?? []), e]);
  };
  if (existsSync(answersFile))
    for (const line of readFileSync(answersFile, "utf8").split("\n")) {
      if (line.trim() === "") continue;
      const e = JSON.parse(line) as CacheEntry;
      if (ours(e)) keep(e);
      else tally(e);
    }
  // A calibration written before readers had kinds was a scripted reader's: the stage wrote no other.
  const onFile: Calibration[] = existsSync(calFile) ? (JSON.parse(readFileSync(calFile, "utf8")) as Calibration[]) : [];
  let cals: Calibration[] = onFile.filter(ours).map((c) => ({ ...c, kind: c.kind ?? "scripted" }));
  for (const c of onFile) if (!ours(c)) tally(c);
  const signed = <T extends object>(v: T): T & { readonly game: string; readonly sig: string } => {
    if (signer === null) throw new Error(`reader cache: no reader key at ${file}; only the reader stage writes answers`);
    const { sig: _drop, ...rest } = { ...v, game: gameId } as T & { game: string; sig?: string };
    return { ...(rest as T & { game: string }), sig: signer.sign(rest) };
  };
  const latest = (q: string, key: string, reader: string, version: string, look: string | null): CacheEntry | undefined => (byslot.get(slot(q, key, reader, version)) ?? []).findLast((e) => answersFor(e.look, look));
  return {
    dir,
    answer: (q, key, reader, version, look) => latest(q, key, reader, version, look)?.answer,
    answers(q, key, look) {
      const out = new Map<string, Answer>();
      for (const es of byslot.values()) {
        const e = es.findLast((x) => x.question === q && x.key === key && answersFor(x.look, look));
        if (e !== undefined) out.set(`${e.reader}@${e.version}`, e.answer);
      }
      return out;
    },
    put(raw) {
      const e = signed(raw);
      mkdirSync(dir, { recursive: true });
      appendFileSync(answersFile, `${JSON.stringify(e)}\n`);
      keep(e);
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
      return [...byslot.values()].reduce((n, es) => n + es.length, 0);
    },
    get unsigned() {
      return unsigned;
    },
    get old() {
      return old;
    },
    keyless: signer === null ? `this machine has no reader key (${file}): only the reader stage makes it` : null,
  };
}
