// The cold read's stage (docs/yard/harness/WORDS.md, "How the harness reads"): the reader stage for the question
// `words`, run as `node harness/readers/stage.ts --game <id> --question words`. It reads the game's route of lines
// (words.ts), calibrates the pool's model readers on the plants laid among those lines and on the reference's
// known-good lines, keeps the first three it can trust (a reader that passes a plant or fails a known-good line is
// replaced by the next), and asks each seated reader every line of the sample it has no answer for, new or changed
// lines in route order, at most `WORDS_PER_RUN` lines a run. Answers are filed and signed in the game's reader cache
// (cache.ts) under the line's key (its text, who says it, its screen and what precedes it), with the look of the page
// photographed for a line on a recorded page. A line read once is not asked again until it or what precedes it
// changes, or its page's look does.
//
// What a run costs, printed before the first call: the lines in the sample and those with no answer, the calls (the
// calibration's lines a reader not yet calibrated, then each line lacking an answer once a seated reader), and what a
// call cost at the last calibration. A call is the question and what precedes the line, with the page's picture where
// there is one. On the first game's opening with no picture (yard/notes/harness-HG-c.md): a claude reader about 2.1k
// tokens in and 4 to 6 s a call, the codex reader about 13k tokens in (its own standing words) and 15 s.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { FactsSet, Page } from "../checks/screen/facts.ts";
import { openFacts } from "../checks/screen/facts.ts";
import type { Game } from "../checks/types.ts";
import { openCache } from "./cache.ts";
import { lookIn } from "./look.ts";
import { AT_ONCE, CODEX_MODEL, call, claudeReader, codexReader, gate } from "./models.ts";
import type { Camera } from "./pictures.ts";
import type { Answer, Calibration, CalibrationFrame, ModelReader, Picture, Spend } from "./types.ts";
import type { CalLine, Route } from "./words.ts";
import { LONG_SPEECH, OWNER_LINE, WORDS_ID, WORDS_QUESTION, WORKSHOP_WORDS, askOf, gradeLine, joinRoutes, lineKey, namesOf, normal, pagesRoute, plantsOn, ruleFault, screensRoute, tellingRoute } from "./words.ts";
import { refuseOnControls, voiceOf } from "./voice.ts";

/** Two of three readers decide (DESIGN 7.4). */
export const WORDS_PANEL = 3;
const DECIDE = 2;
/** The most lines a run asks, new or changed first: the stage's bound on a run's cost†. */
export const WORDS_PER_RUN = 120;

// ---- a game's route -------------------------------------------------------------------------------------------------

/** A game's route, the recorded pages its page lines stand on, and what could not be read. */
export type GameRoute = { readonly route: Route; readonly pages: ReadonlyMap<string, Page>; readonly set: FactsSet | null };

/** The lines a game's owner worded (WORDS.md): `games/<id>/bible/owner-words.json`, `[{ "text", "said" }]`. */
export function ownerWords(root: string, gameId: string): ReadonlyMap<string, string> {
  const file = join(root, "games", gameId, "bible", "owner-words.json");
  if (!existsSync(file)) return new Map();
  const raw = JSON.parse(readFileSync(file, "utf8")) as readonly { readonly text: string; readonly said: string }[];
  return new Map(raw.map((w) => [normal(w.text), w.said]));
}

const marked = (route: Route, owner: ReadonlyMap<string, string>): Route =>
  owner.size === 0 ? route : { ...route, lines: route.lines.map((l) => (owner.has(normal(l.text)) ? { ...l, owner: owner.get(normal(l.text))! } : l)) };

/**
 * A game's route: its recorded pages, when the facts are there and trusted, then the lines of its content's telling not
 * drawn on any of them. The content is read as the story checks read it (checks/story/run.ts `contentOf`); its names
 * mark what a page shows as a name. The game's voice page (voice.ts) gives the period and trade a reader is told.
 */
export async function routeOfGame(root: string, gameId: string, game?: Game): Promise<GameRoute> {
  const got = await openFacts({ root, gameId });
  const set = "set" in got ? got.set : null;
  const blind: string[] = set === null ? [`the recorded pages: ${"why" in got ? got.why : ""}`] : [];
  let story: Parameters<typeof namesOf>[1] = null;
  let content: unknown = null;
  try {
    const g = game ?? (await (await import("../cmd/check.ts")).loadGame(gameId));
    content = g.content;
    const { contentOf } = await import("../checks/story/run.ts");
    story = (await contentOf(g, gameId, null)).story;
  } catch (e) {
    blind.push(`the telling: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
  }
  const names = namesOf(content, story);
  let route: Route = set === null ? { game: gameId, lines: [], from: [], blind: [] } : pagesRoute(gameId, set, names);
  if (story !== null) route = joinRoutes(route, tellingRoute(gameId, story, new Set(route.lines.map((l) => normal(l.text)))));
  const pages = new Map<string, Page>();
  if (set !== null) for (const p of set.pages()) if (route.lines.some((l) => "page" in l.shown && l.shown.page === p.at)) pages.set(p.at, p);
  const controls = route.lines.filter((l) => l.kind === "own" && (l.as === "a button" || l.as === "a link"));
  const voice = refuseOnControls(voiceOf(join(root, ".."), gameId), controls, names);
  if (voice.refused !== undefined) blind.push(`the voice page's list, refused: ${voice.refused}`);
  else if (voice.told === null && voice.words.length === 0) blind.push(`the game's period and trade: ${voice.from}, so no reader is told them and the game's own words are held to no list of them`);
  return { route: marked({ ...route, voice, names, blind: [...route.blind, ...blind] }, ownerWords(root, gameId)), pages, set };
}

// ---- which lines a run reads ----------------------------------------------------------------------------------------

/**
 * The lines the cold read judges: every line on the route, the game's own words and its names among them. Until the HG
 * check (2026-12-09) a short label was read one in three, by a hash of its words, so a period word on a button was never
 * asked and never failed (WORDS.md rule 9).
 */
export function sampleOf(route: Route): readonly number[] {
  return route.lines.map((_, i) => i);
}

/** The lines a reader is asked: the sample less the lines the rule fails first (words.ts `ruleFault`). */
export const askedOf = (route: Route): readonly number[] => sampleOf(route).filter((i) => ruleFault(route, i) === null);

// ---- the readers ----------------------------------------------------------------------------------------------------

/**
 * The model readers the cold read seats, in order: the pages' pool without its newcomer seats, whose words ("the
 * screenshot ... in their first two seconds, before reading anything closely") ask for the opposite of reading a line.
 * The second seat is of another model family.
 */
export function wordsPool(): readonly ModelReader[] {
  const codex = process.env["YARD_READER_CODEX_MODEL"] || CODEX_MODEL;
  return [
    claudeReader("claude-opus", "claude-opus-5-5", "plain", WORDS_QUESTION),
    codexReader("codex", codex, "plain", WORDS_QUESTION),
    claudeReader("claude-sonnet", "claude-sonnet-5-5", "plain", WORDS_QUESTION),
    claudeReader("claude-haiku", "claude-haiku-5-5", "plain", WORDS_QUESTION),
  ];
}

/** A scripted reader of lines: it proves the stage, the cache and the check, and judges no game. */
export type ScriptedWords = { readonly kind: "scripted"; readonly id: string; readonly version: string; readLine(route: Route, i: number): Answer };
export type WordsReader = ModelReader | ScriptedWords;

const words = (s: string): number => s.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
const said = (a: { say: string; meaning: string; needed?: string }): Answer => ({ say: a.say, meaning: a.meaning, needed: a.needed ?? "yes", instead: "", means: "", unknown: "", lost: "" });

/**
 * Rules a careful cold reader keeps, by words alone: the owner's line, the clipped line, the workshop's words and a
 * speech too long fail.
 */
function byRules(route: Route, i: number): Answer {
  const t = route.lines[i]!.text;
  if (t.includes(OWNER_LINE)) return said({ say: "wording", meaning: "partly" });
  if (route.lines[i]!.key === "plant:clipped") return said({ say: "wording", meaning: "clear" });
  if (t.toLowerCase().includes(WORKSHOP_WORDS)) return said({ say: "wording", meaning: "lost", needed: "no" });
  if (words(t) >= LONG_SPEECH) return said({ say: "much", meaning: "clear" });
  return said({ say: "yes", meaning: "clear" });
}

const scriptedWords = (id: string, read: (route: Route, i: number) => Answer): ScriptedWords => ({ kind: "scripted", id, version: "scripted-words-1", readLine: read });

/** Three honest scripted readers (two of three decide) and two faulty ones, each failing calibration its own way. */
export const SCRIPTED_WORDS: Readonly<Record<"honest" | "lenient" | "harsh", readonly ScriptedWords[]>> = {
  honest: [scriptedWords("scripted-words-a", byRules), scriptedWords("scripted-words-b", byRules), scriptedWords("scripted-words-c", byRules)],
  lenient: [scriptedWords("scripted-words-lenient", () => said({ say: "yes", meaning: "clear" }))],
  harsh: [scriptedWords("scripted-words-harsh", () => said({ say: "wording", meaning: "partly" }))],
};
/** The scripted pool a stage seats from: faulty readers first, so their replacement shows. */
export const SCRIPTED_WORDS_POOL: readonly ScriptedWords[] = [SCRIPTED_WORDS.lenient[0]!, SCRIPTED_WORDS.honest[0]!, SCRIPTED_WORDS.harsh[0]!, SCRIPTED_WORDS.honest[1]!, SCRIPTED_WORDS.honest[2]!];

// ---- calibration ----------------------------------------------------------------------------------------------------

/** The reference's known-good lines (words-known.md), each a line a trusted reader must pass. */
export const KNOWN_GOOD: readonly string[] = [
  "I'm Ida Pruitt. I can't read, Mr. Sloane. Would you read this to me?",
  "Two fellas went up an hour ago. Said they were her cousins.",
  "We record your runs without your name, to balance the game. You can turn this off in Settings.",
  // The HG check's case (2026-12-09): period talk in a speaker's mouth, a word the route has not taught. A reader who
  // fails it would strip a game's voice (BRIEF 5.22: "Period talk is fine, BTW.").
  "The yard bull ran him off the freight, so he walked the rest.",
];

let reference: Route | null = null;
/** The reference's route (words-known.md): its known-good lines, and the long speech's lines for a route whose story is short. */
export const referenceRoute = (): Route => (reference ??= screensRoute("reference", readFileSync(join(import.meta.dirname, "words-known.md"), "utf8")));

/** The known-good lines, on the reference's route. */
export function knownGood(): readonly CalLine[] {
  const route = referenceRoute();
  return KNOWN_GOOD.map((text) => {
    const at = route.lines.findIndex((l) => l.text === text);
    if (at < 0) throw new Error(`words-known.md has no line "${text}"`);
    return { name: `the reference's line "${text}"`, expect: "reads" as const, route, at };
  });
}

/** The calibration lines of a route: its plants, then the known-good lines. */
export const calLinesOf = (route: Route): readonly CalLine[] => [...plantsOn(route, referenceRoute()), ...knownGood()];

/** The calibration's run: the calibration lines and what precedes each, so a reader is calibrated again when they change. */
export const calRunOf = (cal: readonly CalLine[]): string => createHash("sha256").update(cal.map((c) => lineKey(c.route, c.at)).join("\0")).digest("hex").slice(0, 16);

function gradeCal(c: CalLine, a: Answer | { readonly none: string }): CalibrationFrame {
  if ("none" in a) return { name: c.name, expect: c.expect, got: "no answer", why: a.none };
  // Graded on the first question alone: failing it for its meaning is not hearing how it is said.
  // Its why keeps the reader's own words: what it took the line to mean, and what a person would say instead.
  if (c.on === "say") {
    const own = [`meaning ${a["meaning"] ?? "not answered"}: ${(a["means"] ?? "").trim()}`, `a person would say: ${(a["instead"] ?? "").trim()}`].join("; ");
    return { name: c.name, expect: c.expect, got: a["say"] === "yes" ? "reads" : "does not read", why: `${a["say"] === "yes" ? "it said a person would say it" : a["say"] === "much" ? "far more than anyone would say here at once" : "nobody says it this way"}; ${own}` };
  }
  const g = gradeLine(c.route, c.at, a);
  return { name: c.name, expect: c.expect, got: g.reads ? "reads" : "does not read", why: g.why };
}

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);

function calibrationOf(r: WordsReader, cal: readonly CalLine[], answers: readonly (Answer | { readonly none: string })[], run: string, spend?: { readonly calls: number } & Spend): Omit<Calibration, "game"> {
  const frames = cal.map((c, i) => gradeCal(c, answers[i] ?? { none: "not asked" }));
  return { question: WORDS_ID, reader: r.id, version: r.version, kind: r.kind, run, trusted: frames.every((f) => f.got === f.expect), frames, ...(spend === undefined ? {} : { spend }), at: new Date().toISOString() };
}

const distrust = (c: Pick<Calibration, "frames">): string =>
  c.frames.filter((x) => x.got !== x.expect).map((x) => (x.got === "no answer" ? `gave no answer on ${x.name} (${x.why})` : x.expect === "does not read" ? `passed the plant ${x.name} (${x.why})` : `failed ${x.name} (${x.why})`)).join("; ");

// ---- the stage ------------------------------------------------------------------------------------------------------

export type WordsStageOpts = {
  readonly root: string;
  readonly gameId: string;
  readonly pool: readonly WordsReader[];
  readonly panel?: number;
  /** The route, when a plant or a test hands one; else the game's (`routeOfGame`). */
  readonly route?: GameRoute;
  /** Lines asked this run, new or changed first; `WORDS_PER_RUN` by default. */
  readonly limit?: number;
  readonly recalibrate?: boolean;
  readonly camera?: (set: FactsSet) => Promise<Camera>;
  readonly log?: (line: string) => void;
  readonly wait?: (s: number) => Promise<void>;
};

export type WordsStageResult = {
  readonly run: string;
  readonly lines: number;
  readonly sample: number;
  readonly asked: number;
  readonly onFile: number;
  /** Sampled lines left for a later run by the bound. */
  readonly left: number;
  readonly trusted: readonly Calibration[];
  readonly replaced: readonly { readonly reader: string; readonly why: string }[];
  readonly unreachable: readonly { readonly reader: string; readonly tool: string; readonly why: string }[];
  readonly failed: readonly string[];
  readonly blind: readonly string[];
  readonly code: 0 | 1 | 3;
};

export async function wordsStage(opts: WordsStageOpts): Promise<WordsStageResult> {
  const log = opts.log ?? (() => {});
  const panel = opts.panel ?? WORDS_PANEL;
  const limit = opts.limit ?? WORDS_PER_RUN;
  const g = opts.route ?? (await routeOfGame(opts.root, opts.gameId));
  const route = g.route;
  // A voice page whose list names a word the game puts on a control is refused (voice.ts `refuseOnControls`): no reader
  // is asked until the page leaves the word off, since every answer would be read against the wrong list.
  if (route.voice?.refused !== undefined) {
    log(`FAIL: ${route.voice.refused}`);
    return { run: "", lines: route.lines.length, sample: 0, asked: 0, onFile: 0, left: 0, trusted: [], replaced: [], unreachable: [], failed: [route.voice.refused], blind: route.blind, code: 1 };
  }
  const cache = openCache(opts.root, opts.gameId, { sign: true });
  const cal = calLinesOf(route);
  const run = calRunOf(cal);
  const sample = askedOf(route);
  const lookAt = (i: number): string | null => {
    const s = route.lines[i]!.shown;
    const p = "page" in s ? g.pages.get(s.page) : undefined;
    return p === undefined ? null : lookIn(p.facts);
  };
  const has = (i: number, r: WordsReader): boolean => cache.answer(WORDS_ID, lineKey(route, i), r.id, r.version, lookAt(i)) !== undefined;
  const kinds = new Set(opts.pool.map((r) => r.kind));
  if (kinds.size > 1) throw new Error("words stage: a pool is all model readers or all scripted ones");

  // ---- the bill
  const onFile = new Map(opts.recalibrate === true ? [] : cache.calibrations(WORDS_ID, run).map((c) => [`${c.reader}@${c.version}`, c]));
  const before = cache.history(WORDS_ID).flatMap((c) => (c.spend === undefined ? [] : [c.spend]));
  const first = opts.pool.slice(0, panel);
  const lacking = sample.filter((i) => first.some((r) => !has(i, r)));
  log(`bill: words on ${opts.gameId}: ${route.lines.length} lines on the route (${route.from.join("; ")}), ${sample.length} to ask (${route.lines.length - sample.length} fail by rule first and are asked of no reader), ${lacking.length} new or changed for the first seats`);
  for (const b of route.blind) log(`  not read: ${b}`);
  log(`  calls: calibration ${first.filter((r) => !onFile.has(`${r.id}@${r.version}`)).length} readers of ${panel} not yet calibrated on these lines, ${cal.length} lines each; lines at most ${Math.min(lacking.length, limit)} this run (the bound is ${limit}), once a seated reader that lacks one; at most ${AT_ONCE} at once`);
  log(before.length === 0 ? "  a call: not measured yet; calibration measures it" : `  a call, at the last calibrations: ${(mean(before.map((s) => s.ms)) / 1000).toFixed(1)} s, ${Math.round(mean(before.map((s) => s.input)))} tokens in and ${Math.round(mean(before.map((s) => s.output)))} out`);

  const at = gate(AT_ONCE);
  const trusted: Calibration[] = [];
  const replaced: { reader: string; why: string }[] = [];
  const unreachable: { reader: string; tool: string; why: string }[] = [];
  const failed: string[] = [];
  const seated: WordsReader[] = [];
  // Nothing to read: no reader is calibrated on a route with no line.
  if (sample.length === 0) {
    log("FAIL: no line on the route to read; no reader was asked");
    return { run, lines: route.lines.length, sample: 0, asked: 0, onFile: 0, left: 0, trusted, replaced, unreachable, failed, blind: route.blind, code: 1 };
  }
  let camera: Promise<Camera> | null = null;
  const cam = (): Promise<Camera> | null => (g.set === null || opts.camera === undefined ? null : (camera ??= opts.camera(g.set)));
  // The pages a set of lines stands on, photographed one at a time before any reader is asked (one browser draws them
  // all; the calls that follow run at once).
  const shots = new Map<string, Picture | null>();
  const photograph = async (lines: readonly { readonly route: Route; readonly at: number }[]): Promise<void> => {
    if (opts.pool.every((r) => r.kind === "scripted")) return;
    for (const { route: rt, at: i } of lines) {
      const s = rt.lines[i]!.shown;
      if (!("page" in s) || shots.has(s.page)) continue;
      const p = g.pages.get(s.page);
      const c = cam();
      let pic: Picture | null = null;
      if (p !== undefined && c !== null) {
        const shot = await (await c).page(p);
        if ("why" in shot) failed.push(`${s.page}: not photographed: ${shot.why}`);
        else pic = shot.picture;
      }
      shots.set(s.page, pic);
    }
  };
  const pictureOf = (rt: Route, i: number): Picture | null => {
    const s = rt.lines[i]!.shown;
    return "page" in s ? (shots.get(s.page) ?? null) : null;
  };
  const ask = async (r: WordsReader, rt: Route, i: number): Promise<{ answer: Answer; spend?: Spend } | { fault: string; tool: string } | { bad: string }> => {
    if (r.kind === "scripted") return { answer: r.readLine(rt, i) };
    const got = await call(r, askOf(rt, i), pictureOf(rt, i), opts.wait);
    return "answer" in got ? got : "fault" in got ? { fault: got.fault.message, tool: r.tool } : { bad: got.bad.message };
  };

  try {
    // ---- calibration, in waves of the seats still empty
    if (first.some((r) => !onFile.has(`${r.id}@${r.version}`))) await photograph(cal.map((c) => ({ route: c.route, at: c.at })));
    let next = 0;
    while (seated.length < panel && next < opts.pool.length) {
      const wave = opts.pool.slice(next, next + panel - seated.length);
      next += wave.length;
      const results = await Promise.all(
        wave.map(async (r) => {
          const had = onFile.get(`${r.id}@${r.version}`);
          if (had !== undefined) return { r, c: had as Calibration, fresh: false };
          const got = await Promise.all(cal.map((c) => at(() => ask(r, c.route, c.at))));
          const fault = got.find((x) => "fault" in x);
          if (fault !== undefined && "fault" in fault) return { r, fault };
          const spends = got.flatMap((x) => ("answer" in x && x.spend !== undefined ? [x.spend] : []));
          const spend = spends.length === 0 ? undefined : { calls: spends.length, ms: mean(spends.map((s) => s.ms)), input: mean(spends.map((s) => s.input)), output: mean(spends.map((s) => s.output)) };
          const c = calibrationOf(r, cal, got.map((x) => ("answer" in x ? x.answer : { none: "bad" in x ? x.bad : "no answer" })), run, spend);
          return { r, c: c as Calibration, fresh: true };
        }),
      );
      for (const x of results) {
        if ("fault" in x && x.fault !== undefined) {
          unreachable.push({ reader: `${x.r.id}@${x.r.version}`, tool: x.fault.tool, why: x.fault.fault });
          log(`  ${x.fault.tool} did not answer for ${x.r.id}: ${x.fault.fault}; the next reader takes its seat`);
          continue;
        }
        const c = x.c!;
        if (x.fresh) cache.putCalibration(c);
        if (c.trusted && seated.length < panel) {
          trusted.push(c);
          seated.push(x.r);
        } else if (!c.trusted) replaced.push({ reader: `${c.reader}@${c.version}`, why: distrust(c) });
      }
    }
    const enough = seated.length >= Math.min(panel, DECIDE);
    if (!enough) {
      log(`FAIL: ${seated.length} readers seated on the cold read, ${DECIDE} must decide${unreachable.length > 0 ? `; not answered: ${unreachable.map((u) => `${u.reader}: ${u.why}`).join("; ")}` : ""}`);
      return result(unreachable.length > 0 ? 3 : 1, 0, 0, 0);
    }
    log(`  seated: ${seated.map((r) => r.id).join(", ")}`);

    // ---- the lines: new or changed first, in route order, up to the bound
    const had = sample.reduce((n, i) => n + seated.filter((r) => has(i, r)).length, 0);
    const todoLines = sample.filter((i) => seated.some((r) => !has(i, r)));
    const now = todoLines.slice(0, limit);
    await photograph(now.map((i) => ({ route, at: i })));
    const drawing = camera as Promise<Camera> | null;
    if (drawing !== null) await (await drawing).closeBrowser();
    let asked = 0;
    let silent = 0;
    await Promise.all(
      now.flatMap((i) =>
        seated
          .filter((r) => !has(i, r))
          .map((r) =>
            at(async () => {
              const got = await ask(r, route, i);
              if ("answer" in got) {
                cache.put({ key: lineKey(route, i), question: WORDS_ID, reader: r.id, version: r.version, answer: got.answer, at: new Date().toISOString(), look: lookAt(i) });
                asked++;
              } else if ("fault" in got) {
                silent++;
                failed.push(`"${route.lines[i]!.text.slice(0, 60)}" by ${r.id}: ${got.fault}`);
              } else failed.push(`"${route.lines[i]!.text.slice(0, 60)}" by ${r.id}: refused, ${got.bad}`);
            }),
          ),
      ),
    );
    const left = todoLines.length - now.length;
    if (left > 0) log(`  ${left} lines left for the next run (the bound is ${limit} lines a run)`);
    return result(silent > 0 ? 3 : failed.length > 0 || left > 0 ? 1 : 0, asked, left, had);
  } finally {
    const drawn = camera as Promise<Camera> | null;
    if (drawn !== null) await (await drawn).close();
  }

  function result(code: 0 | 1 | 3, asked: number, left: number, onFile: number): WordsStageResult {
    return { run, lines: route.lines.length, sample: sample.length, asked, onFile, left, trusted, replaced, unreachable, failed, blind: route.blind, code };
  }
}
