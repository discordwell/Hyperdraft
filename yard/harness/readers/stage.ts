// The reader stage (DESIGN 7.4): outside any loop's budget, the one place readers are called. For a question it
// calibrates the pool's readers in order on the calibration frames and keeps the first `panel` it can trust, each one
// that passed a plant or failed a good frame replaced by the next; then it asks every frame the question applies to,
// at every size, of each trusted reader that has no answer on file for it, and writes the answers to the cache. A
// frame already answered by a reader's version is never asked again.
//
//   node harness/readers/stage.ts [--question first-look] [--game four-dollars] [--panel 3] [--root DIR]
//
// With no model reader set, the pool is the scripted readers (scripted.ts), which prove the machinery and answer
// from fact files; their answers are not a judgement of the game. A model reader is a `Reader` (types.ts) put in the
// pool in their place.

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { FactsSet } from "../checks/screen/facts.ts";
import { DEFAULT_GAME } from "../../packages/core/node/manifest.ts";
import { openFacts } from "../checks/screen/facts.ts";
import { openCache } from "./cache.ts";
import { calibrate, calibrationFrames, distrust } from "./calibrate.ts";
import { frameKey } from "./frames.ts";
import { QUESTIONS } from "./questions.ts";
import { SCRIPTED_POOL } from "./scripted.ts";
import type { Calibration, Question, Reader } from "./types.ts";

/** Two of three readers decide (DESIGN 7.4). */
export const PANEL = 3;

export type StageResult = {
  readonly question: string;
  readonly run: string;
  readonly trusted: readonly Calibration[];
  readonly replaced: readonly { readonly reader: string; readonly why: string }[];
  /** Pages the question applies to. */
  readonly frames: number;
  /** Answers asked for now, and answers already on file. */
  readonly asked: number;
  readonly cached: number;
};

export async function readerStage(opts: { readonly root: string; readonly gameId: string; readonly question: Question; readonly pool: readonly Reader[]; readonly panel?: number; readonly facts?: FactsSet }): Promise<StageResult> {
  const panel = opts.panel ?? PANEL;
  let set = opts.facts;
  if (set === undefined) {
    const got = await openFacts({ root: opts.root, gameId: opts.gameId });
    if (!("set" in got)) throw new Error(`reader stage: ${got.why}`);
    set = got.set;
  }
  const run = set.index.build;
  const cache = openCache(opts.root, opts.gameId);
  const frames = calibrationFrames(opts.question);
  const trusted: Calibration[] = [];
  const panelReaders: Reader[] = [];
  const replaced: { reader: string; why: string }[] = [];
  for (const reader of opts.pool) {
    if (panelReaders.length >= panel) break;
    const c = await calibrate(reader, opts.question, frames, run);
    cache.putCalibration(c);
    if (c.trusted) {
      trusted.push(c);
      panelReaders.push(reader);
    } else replaced.push({ reader: `${reader.id}@${reader.version}`, why: distrust(c) });
  }
  let n = 0;
  let asked = 0;
  let cached = 0;
  for (const page of set.pages()) {
    if (!opts.question.applies(page.facts)) continue;
    n++;
    const { frame: meta, size } = page;
    const key = frameKey(meta.hash, size, page.facts);
    for (const reader of panelReaders) {
      if (cache.answer(opts.question.id, key, reader.id, reader.version) !== undefined) {
        cached++;
        continue;
      }
      const answer = await reader.read(opts.question, { key, frame: { id: meta.id, tags: meta.tags, hash: meta.hash }, size, facts: page.facts, picture: null });
      cache.put({ key, question: opts.question.id, reader: reader.id, version: reader.version, answer, at: new Date().toISOString() });
      asked++;
    }
  }
  return { question: opts.question.id, run, trusted, replaced, frames: n, asked, cached };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { question: { type: "string", default: "first-look" }, game: { type: "string", default: DEFAULT_GAME }, panel: { type: "string", default: String(PANEL) }, root: { type: "string" } } });
  const question = QUESTIONS[values.question];
  if (question === undefined) {
    console.error(`reader stage: no question ${values.question}; the questions are ${Object.keys(QUESTIONS).join(", ")}`);
    return 2;
  }
  const tree = resolve(fileURLToPath(new URL("../../", import.meta.url)));
  const root = resolve(values.root ?? tree);
  // Scripted answers in this tree's runs/ would open screen.first-look on readers that judge nothing: the check trusts
  // any reader that passed calibration, and the scripted ones pass it by design.
  if (root === tree && SCRIPTED_POOL.every((r) => r.version.startsWith("scripted"))) {
    console.error("reader stage: no model reader is set, so the pool is the scripted readers. Their answers prove the machinery and judge nothing, so they are not written to this tree's runs/. Pass --root <a scratch folder holding loops/.cache/<game>/facts> to prove the stage there.");
    return 2;
  }
  const r = await readerStage({ root, gameId: values.game, question, pool: SCRIPTED_POOL, panel: Number(values.panel) });
  console.log(`reader stage: ${r.question} on ${values.game}, run ${r.run}; the pool is the scripted readers (no model reader is set)`);
  for (const c of r.trusted) console.log(`  trusted ${c.reader}@${c.version}`);
  for (const x of r.replaced) console.log(`  replaced ${x.reader}: ${x.why}`);
  console.log(`  ${r.frames} pages asked of; ${r.asked} answers asked for, ${r.cached} on file`);
  const ok = r.trusted.length >= Math.min(Number(values.panel), 2);
  console.log(ok ? "ok" : `FAIL: ${r.trusted.length} trusted readers, two of three must decide`);
  return ok ? 0 : 1;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
