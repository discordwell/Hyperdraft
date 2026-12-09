// The reader stage (DESIGN 7.4): outside any loop's budget, the one place readers are called. For a question it
// photographs the pages and the calibration frames (pictures.ts), calibrates the pool's model readers in seat order and
// keeps the first `panel` it can trust, each one that passed a plant or failed a good frame replaced by the next; then
// it asks every page the question applies to, at every size, of each trusted reader that has no answer on file for it,
// and writes the answers to the cache (cache.ts). A page already answered by a reader's version is never asked again,
// and a reader calibrated on this build is not calibrated again.
//
//   node harness/readers/stage.ts --game <id> [--question first-look] [--panel 3] [--sample N] [--recalibrate]
//                                 [--one-a-call] [--root DIR] [--scripted]
//
// Cost and time: a bill is printed before the first call (the pages, the readers, the calls, and what a call took at
// the last calibration), and again with this calibration's measure before the pages are asked. At most `AT_ONCE` calls
// run at once, each under a time limit; a refusal that says to retry later is waited for and tried once more.
//
// Exit: 0 when the panel is seated and every page it lacked was answered; 1 when calibration could not seat enough
// readers, or a page was not drawn or not answered; 2 for a usage fault; 3 when a tool did not answer and too few
// readers were left: the stage names the tool and writes nothing.
//
// `--scripted` seats the scripted readers (scripted.ts) on their facts-only calibration: they prove the machinery and
// judge nothing, so this tree's games are refused them; pass --root <a scratch folder>. `--sample N` asks N pages of
// those the question applies to, picked by a hash of each page's name: for measuring, never for a gate.

import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { FactsSet, Page } from "../checks/screen/facts.ts";
import { DEFAULT_GAME } from "../../packages/core/node/manifest.ts";
import { openFacts } from "../checks/screen/facts.ts";
import { openCache } from "./cache.ts";
import type { CalFrame } from "./calibrate.ts";
import { PICTURE_FRAMES, calibrate, calibration, calibrationFrames, distrust, gradeFrame } from "./calibrate.ts";
import { frameKey } from "./frames.ts";
import { AT_ONCE, BATCH, call, callMany, gate, poolFor } from "./models.ts";
import type { Camera } from "./pictures.ts";
import { QUESTIONS } from "./questions.ts";
import { SCRIPTED_POOL } from "./scripted.ts";
import type { Answer, BadAnswer, Calibration, ModelReader, Picture, Question, Reader, ScriptedReader, Spend, ToolFault } from "./types.ts";

/** Two of three readers decide (DESIGN 7.4). */
export const PANEL = 3;
/** How many trusted readers a verdict needs (first-look.check.ts DECIDE). */
const DECIDE = 2;

export type StageResult = {
  readonly question: string;
  readonly run: string;
  readonly trusted: readonly Calibration[];
  readonly replaced: readonly { readonly reader: string; readonly why: string }[];
  /** Readers whose tool did not answer: not calibrated, not written. */
  readonly unreachable: readonly { readonly reader: string; readonly tool: string; readonly why: string }[];
  /** Pages the question applies to, and of them those asked (all, or a sample). */
  readonly frames: number;
  readonly pages: number;
  /** Answers asked for now, and answers already on file. */
  readonly asked: number;
  readonly cached: number;
  /** Pages the question cannot be asked of, pages not photographed, and calls that gave no answer. */
  readonly unaskable: readonly string[];
  readonly notDrawn: readonly string[];
  readonly failed: readonly string[];
  /** 0, 1 or 3: see the head of this file. */
  readonly code: 0 | 1 | 3;
};

export type StageOpts = {
  readonly root: string;
  readonly gameId: string;
  readonly question: Question;
  readonly pool: readonly Reader[];
  readonly panel?: number;
  readonly facts?: FactsSet;
  /** Ask this many pages, picked by a hash of each page's name; all when absent. */
  readonly sample?: number;
  /** Calibrate every reader again though this build's calibration is on file. */
  readonly recalibrate?: boolean;
  /** Ask one page a call whatever the trial of several says. */
  readonly oneACall?: boolean;
  /** Opens the camera on the facts (pictures.ts `openCamera`); a test hands one that draws nothing. */
  readonly camera?: (set: FactsSet) => Promise<Camera>;
  readonly log?: (line: string) => void;
  readonly wait?: (s: number) => Promise<void>;
};

const pageHash = (p: Page): string => createHash("sha256").update(p.at).digest("hex");

/** The pages asked: every page the question applies to, or a sample of them picked by a hash of each one's name. */
export function pagesOf(set: FactsSet, q: Question, sample?: number): { readonly all: readonly Page[]; readonly asked: readonly Page[] } {
  const all = [...set.pages()].filter((p) => q.applies(p.facts));
  if (sample === undefined || sample >= all.length) return { all, asked: all };
  return { all, asked: [...all].sort((a, b) => (pageHash(a) < pageHash(b) ? -1 : 1)).slice(0, sample) };
}

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const secs = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

export async function readerStage(opts: StageOpts): Promise<StageResult> {
  const log = opts.log ?? (() => {});
  const panel = opts.panel ?? PANEL;
  let set = opts.facts;
  if (set === undefined) {
    const got = await openFacts({ root: opts.root, gameId: opts.gameId });
    if (!("set" in got)) throw new Error(`reader stage: ${got.why}`);
    set = got.set;
  }
  const run = set.index.build;
  const cache = openCache(opts.root, opts.gameId);
  const q = opts.question;
  const picked = pagesOf(set, q, opts.sample);
  const all = picked.all;
  const unaskable = picked.asked.flatMap((p) => {
    const why = q.unaskable?.(p.facts) ?? null;
    return why === null ? [] : [`${p.at}: ${why}`];
  });
  const pages = picked.asked.filter((p) => (q.unaskable?.(p.facts) ?? null) === null);
  for (const u of unaskable.slice(0, 5)) log(`  not asked ${u}`);
  const keyOf = (p: Page): string => frameKey(p.frame.hash, p.size, p.facts);
  const kinds = new Set(opts.pool.map((r) => r.kind));
  if (kinds.size > 1) throw new Error("reader stage: a pool is all model readers or all scripted ones");
  if (opts.pool.every((r) => r.kind === "scripted")) return scriptedStage(opts, set, run, panel, all.length, picked.asked);
  const pool = opts.pool as readonly ModelReader[];
  if (opts.camera === undefined) throw new Error("reader stage: a model reader needs the camera");

  // ---- the bill, before the first call
  const onFile = new Map(opts.recalibrate === true ? [] : cache.calibrations(q.id, run).filter((c) => c.kind === "model").map((c) => [`${c.reader}@${c.version}`, c]));
  const before = pool.flatMap((r) => cache.history(q.id).filter((c) => c.reader === r.id && c.version === r.version && c.spend !== undefined)).map((c) => c.spend!);
  const firstSeats = pool.slice(0, panel);
  const lacking = (r: ModelReader) => pages.filter((p) => cache.answer(q.id, keyOf(p), r.id, r.version) === undefined).length;
  const toCalibrate = firstSeats.filter((r) => !onFile.has(`${r.id}@${r.version}`)).length;
  const pageCalls = firstSeats.reduce((n, r) => n + lacking(r), 0);
  log(`bill: ${q.id} on ${opts.gameId}, build ${run}: ${pages.length} pages asked of ${all.length} the question applies to; ${pool.length} readers in the pool (${pool.map((r) => r.id).join(", ")}), a panel of ${panel}`);
  log(`  calls: calibration ${toCalibrate} readers of ${panel} not yet calibrated on this build, ${PICTURE_FRAMES} frames each (and as many for each one replaced); pages ${pageCalls} of ${pages.length * panel} not on file; at most ${AT_ONCE} at once`);
  log(before.length === 0 ? "  a call: not measured yet; calibration measures it" : `  a call, at the last calibrations: ${secs(mean(before.map((s) => s.ms)))}, ${Math.round(mean(before.map((s) => s.input)))} tokens in and ${Math.round(mean(before.map((s) => s.output)))} out (${before.length} readers)`);

  const at = gate(AT_ONCE);
  const trusted: Calibration[] = [];
  const replaced: { reader: string; why: string }[] = [];
  const unreachable: { reader: string; tool: string; why: string }[] = [];
  const written: Calibration[] = [];
  const seated: ModelReader[] = [];
  const notDrawn: string[] = [];
  const failed: string[] = [];
  // Opened once, on first need: the readers of a wave ask for it at once, and one browser draws for all of them.
  let camera: Promise<Camera> | null = null;
  const cam = (): Promise<Camera> => (camera ??= opts.camera!(set));
  try {
    // ---- calibration, in waves of the seats still empty
    let frames: Promise<readonly CalFrame[]> | null = null;
    const calFrames = (): Promise<readonly CalFrame[]> =>
      (frames ??= (async () => {
        const on = all.find((p) => p.size === "1440x900") ?? all[0];
        if (on === undefined) throw new Error(`reader stage: no page of ${opts.gameId} the question ${q.id} applies to, to plant on`);
        return (await cam()).calibration(q, on);
      })());
    let next = 0;
    while (seated.length < panel && next < pool.length) {
      const wave = pool.slice(next, next + panel - seated.length);
      next += wave.length;
      const results = await Promise.all(
        wave.map(async (r): Promise<{ r: ModelReader; c?: Calibration; fault?: string }> => {
          const had = onFile.get(`${r.id}@${r.version}`);
          if (had !== undefined) return { r, c: had };
          const fr = await calFrames();
          const got = await Promise.all(fr.map((c) => at(() => call(r, q, c.picture!, opts.wait))));
          const fault = got.find((g) => "fault" in g);
          if (fault !== undefined && "fault" in fault) return { r, fault: fault.fault.message };
          const answers = got.map((g) => ("answer" in g ? g.answer : { none: "bad" in g ? g.bad.message : "no answer" }));
          const spends = got.flatMap((g) => ("spend" in g ? [g.spend] : []));
          const spend: { calls: number } & Spend = { calls: spends.length, ms: mean(spends.map((s) => s.ms)), input: mean(spends.map((s) => s.input)), output: mean(spends.map((s) => s.output)) };
          return { r, c: calibration(r, q, fr, answers as (Answer | { none: string })[], run, spend) };
        }),
      );
      for (const x of results) {
        if (x.fault !== undefined) {
          unreachable.push({ reader: `${x.r.id}@${x.r.version}`, tool: x.r.tool, why: x.fault });
          log(`  ${x.r.tool} did not answer for ${x.r.id}: ${x.fault}; the next reader takes its seat`);
          continue;
        }
        const c = x.c!;
        if (!onFile.has(`${c.reader}@${c.version}`)) written.push(c);
        if (c.trusted && seated.length < panel) {
          trusted.push(c);
          seated.push(x.r);
        } else if (!c.trusted) replaced.push({ reader: `${c.reader}@${c.version}`, why: distrust(c) });
      }
    }
    const enough = seated.length >= Math.min(panel, DECIDE);
    if (!enough && unreachable.length > 0) {
      const tools = [...new Set(unreachable.map((u) => u.tool))];
      log(`FAIL: ${tools.join(" and ")} did not answer (${unreachable.map((u) => `${u.reader}: ${u.why}`).join("; ")}); ${seated.length} readers seated, ${DECIDE} must decide. Nothing written.`);
      return result(3);
    }
    for (const c of written) cache.putCalibration(c);
    if (!enough) {
      log(`FAIL: ${seated.length} readers passed calibration, ${DECIDE} must decide`);
      return result(1);
    }
    const other = seated.some((r) => r.tool !== seated[0]!.tool);
    log(`  seated: ${seated.map((r) => `${r.id} (${r.model})`).join(", ")}${other ? "" : "; no seat of another model family"}`);

    // ---- several pages in one call: tried on the calibration pictures, used only by a reader whose answers agree
    const lacks = (r: ModelReader): Page[] => pages.filter((p) => cache.answer(q.id, keyOf(p), r.id, r.version) === undefined);
    const together = new Set<ModelReader>();
    for (const r of seated) {
      const i = trusted.findIndex((c) => c.reader === r.id && c.version === r.version);
      if (opts.oneACall === true || r.readMany === undefined || lacks(r).length < 2 * BATCH) continue;
      let t = trusted[i]!.together;
      if (t === undefined) {
        const fr = await calFrames();
        const got = await at(() => callMany(r, q, fr.map((c) => c.picture!), opts.wait));
        if ("fault" in got) {
          log(`  ${r.id}: the calibration pictures in one call got no answer (${got.fault.message}); it asks one page a call`);
          continue;
        }
        const graded = "answers" in got ? fr.map((c, j) => gradeFrame(q, c, got.answers[j]!)) : [];
        const off = graded.filter((x) => x.got !== x.expect);
        t = "bad" in got ? { agrees: false, why: got.bad.message, spend: { ms: 0, input: 0, output: 0 } } : { agrees: off.length === 0, why: off.length === 0 ? `every frame as one a call` : off.map((x) => `${x.name}: ${x.why}`).join("; "), spend: got.spend };
        trusted[i] = { ...trusted[i]!, together: t };
        cache.putCalibration(trusted[i]!);
      }
      log(`  ${r.id}, the calibration pictures in one call: ${t.agrees ? "agrees" : "does not agree"} (${t.why})${t.spend.ms > 0 ? `, ${secs(t.spend.ms)} and ${t.spend.input} tokens in` : ""}; ${t.agrees ? `asks up to ${BATCH} pages a call` : "asks one page a call"}`);
      if (t.agrees) together.add(r);
    }

    // ---- the pages
    const todo = pages.flatMap((p) => seated.filter((r) => cache.answer(q.id, keyOf(p), r.id, r.version) === undefined).map((r) => ({ p, r })));
    const singles = todo.filter((x) => !together.has(x.r));
    // A call's pages are taken size by size, so a call holds as many different frames as it can, not one frame at
    // several sizes, whose answers would lean on each other (the first game's first run put each frame's five sizes
    // in one call).
    const groups = [...together].flatMap((r) => {
      const ps = [...lacks(r)].sort((a, b) => (a.size < b.size ? -1 : a.size > b.size ? 1 : 0));
      return Array.from({ length: Math.ceil(ps.length / BATCH) }, (_, k) => ({ r, ps: ps.slice(k * BATCH, (k + 1) * BATCH) }));
    });
    const now = trusted.flatMap((c) => (c.spend === undefined || c.spend.calls === 0 ? [] : [c.spend]));
    const per = now.length === 0 ? null : { ms: mean(now.map((s) => s.ms)), input: mean(now.map((s) => s.input)), output: mean(now.map((s) => s.output)) };
    log(`bill: ${singles.length + groups.length} page calls for ${todo.length} answers (${pages.length * seated.length - todo.length} on file; ${groups.length} of several pages)${per === null ? "" : `; a call of one page measured ${secs(per.ms)}, ${Math.round(per.input)} tokens in and ${Math.round(per.output)} out; about ${secs(((singles.length + groups.length) * per.ms) / AT_ONCE)} at ${AT_ONCE} at once`}`);
    const shots = new Map<string, Picture>();
    if (todo.length > 0) {
      const c = await cam();
      for (const p of new Set(todo.map((t) => t.p))) {
        const s = await c.page(p);
        if ("why" in s) notDrawn.push(s.why);
        else shots.set(p.at, s.picture);
      }
      await c.closeBrowser();
    }
    let asked = 0;
    let silent = 0;
    const put = (p: Page, r: ModelReader, answer: Answer): void => {
      cache.put({ key: keyOf(p), question: q.id, reader: r.id, version: r.version, answer, at: new Date().toISOString() });
      asked++;
    };
    const none = (ps: readonly Page[], r: ModelReader, got: { readonly fault: ToolFault } | { readonly bad: BadAnswer }): void => {
      for (const p of ps) failed.push(`${p.at} by ${r.id}: ${"fault" in got ? got.fault.message : `refused, ${got.bad.message}`}`);
      if ("fault" in got) silent += ps.length;
    };
    await Promise.all([
      ...singles.map(({ p, r }) =>
        at(async () => {
          const picture = shots.get(p.at);
          if (picture === undefined) return;
          const got = await call(r, q, picture, opts.wait);
          if ("answer" in got) put(p, r, got.answer);
          else none([p], r, got);
        }),
      ),
      ...groups.map(({ r, ps }) =>
        at(async () => {
          const drawn = ps.filter((p) => shots.has(p.at));
          if (drawn.length === 0) return;
          const got = await callMany(r, q, drawn.map((p) => shots.get(p.at)!), opts.wait);
          if ("answers" in got) drawn.forEach((p, k) => put(p, r, got.answers[k]!));
          else none(drawn, r, got);
        }),
      ),
    ]);
    if (silent > 0) log(`FAIL: ${[...new Set(todo.map((t) => t.r.tool))].join(" or ")} did not answer ${silent} calls`);
    const code: 0 | 1 | 3 = silent > 0 ? 3 : unaskable.length > 0 || notDrawn.length > 0 || failed.length > 0 ? 1 : 0;
    return { ...result(code), asked, cached: pages.length * seated.length - todo.length };
  } finally {
    if (camera !== null) await (await (camera as Promise<Camera>)).close();
  }

  function result(code: 0 | 1 | 3): StageResult {
    return { question: q.id, run, trusted, replaced, unreachable, frames: all.length, pages: pages.length, asked: 0, cached: 0, unaskable, notDrawn, failed, code };
  }
}

/** The scripted readers on their facts-only calibration, every run: the machinery's proof. */
async function scriptedStage(opts: StageOpts, set: FactsSet, run: string, panel: number, frames: number, pages: readonly Page[]): Promise<StageResult> {
  const q = opts.question;
  const cache = openCache(opts.root, opts.gameId);
  const cal = calibrationFrames(q);
  const trusted: Calibration[] = [];
  const seated: ScriptedReader[] = [];
  const replaced: { reader: string; why: string }[] = [];
  for (const reader of opts.pool as readonly ScriptedReader[]) {
    if (seated.length >= panel) break;
    const c = await calibrate(reader, q, cal, run);
    cache.putCalibration(c);
    if (c.trusted) {
      trusted.push(c);
      seated.push(reader);
    } else replaced.push({ reader: `${reader.id}@${reader.version}`, why: distrust(c) });
  }
  let asked = 0;
  let cached = 0;
  for (const page of pages) {
    const { frame: meta, size } = page;
    const key = frameKey(meta.hash, size, page.facts);
    for (const reader of seated) {
      if (cache.answer(q.id, key, reader.id, reader.version) !== undefined) {
        cached++;
        continue;
      }
      const answer = await reader.read(q, { key, frame: { id: meta.id, tags: meta.tags, hash: meta.hash }, size, facts: page.facts });
      cache.put({ key, question: q.id, reader: reader.id, version: reader.version, answer, at: new Date().toISOString() });
      asked++;
    }
  }
  const code = trusted.length >= Math.min(panel, DECIDE) ? 0 : 1;
  return { question: q.id, run, trusted, replaced, unreachable: [], frames, pages: pages.length, asked, cached, unaskable: [], notDrawn: [], failed: [], code };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      question: { type: "string", default: "first-look" },
      game: { type: "string", default: DEFAULT_GAME },
      panel: { type: "string", default: String(PANEL) },
      root: { type: "string" },
      sample: { type: "string" },
      recalibrate: { type: "boolean", default: false },
      "one-a-call": { type: "boolean", default: false },
      scripted: { type: "boolean", default: false },
    },
  });
  const question = QUESTIONS[values.question];
  if (question === undefined) {
    console.error(`reader stage: no question ${values.question}; the questions are ${Object.keys(QUESTIONS).join(", ")}`);
    return 2;
  }
  const sample = values.sample === undefined ? undefined : Number(values.sample);
  if (sample !== undefined && !(Number.isInteger(sample) && sample > 0)) {
    console.error("reader stage: --sample takes a whole number of pages");
    return 2;
  }
  const tree = resolve(fileURLToPath(new URL("../../", import.meta.url)));
  const root = resolve(values.root ?? tree);
  // Scripted answers in this tree's games would open screen.first-look's machinery on readers that judge nothing.
  if (values.scripted && root === tree) {
    console.error("reader stage: the scripted readers prove the machinery and judge nothing, so they are not written to this tree's games. Pass --root <a scratch folder holding loops/.cache/<game>/facts> to prove the stage there.");
    return 2;
  }
  const { openCamera } = await import("./pictures.ts");
  const r = await readerStage({
    root,
    gameId: values.game,
    question,
    pool: values.scripted ? SCRIPTED_POOL : poolFor(question),
    panel: Number(values.panel),
    ...(sample === undefined ? {} : { sample }),
    recalibrate: values.recalibrate,
    oneACall: values["one-a-call"],
    camera: (set) => openCamera({ root, gameId: values.game, set }),
    log: (l) => console.log(l),
  });
  console.log(`reader stage: ${r.question} on ${values.game}, run ${r.run}${values.scripted ? "; the scripted readers (they judge nothing)" : ""}`);
  for (const c of r.trusted) console.log(`  trusted ${c.reader}@${c.version}${c.spend === undefined ? "" : `: ${c.spend.calls} calls, ${secs(c.spend.ms)} and ${Math.round(c.spend.input)} tokens in a call`}`);
  for (const x of r.replaced) console.log(`  replaced ${x.reader}: ${x.why}`);
  for (const x of r.unreachable) console.log(`  not answered ${x.reader}: ${x.why}`);
  for (const x of r.unaskable.slice(0, 10)) console.log(`  not asked ${x}`);
  for (const x of r.notDrawn.slice(0, 10)) console.log(`  not drawn ${x}`);
  for (const x of r.failed.slice(0, 10)) console.log(`  no answer ${x}`);
  console.log(`  ${r.frames} pages the question applies to${r.pages < r.frames ? `, ${r.pages} sampled (the check fails the rest: no verdict)` : ""}; ${r.asked} answers asked for, ${r.cached} on file`);
  console.log(r.code === 0 ? "ok" : r.code === 3 ? "FAIL: a tool did not answer" : "FAIL");
  return r.code;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
