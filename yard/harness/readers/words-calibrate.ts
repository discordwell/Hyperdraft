// The cold read measured on a game whose words were written twice (yard/notes/harness-HG-c.md, "Calibration"): the
// same lines before and after a rewrite, read by the pool the stage seats. It needs a census of the game's strings in
// the order a player meets them (each row's key, text, kind, the screen it is on and its picture told in words), the
// rewrite's table (each key's old and new text), and the opening as screens before and after (`words.ts`
// `screensRoute`'s format). Run from yard/, with the files at hand (the first game's are on the branch yard-words):
//
//   node harness/readers/words-calibrate.ts --census <census.json> --words <words.json> --old <first-run.md>
//        --new <first-run.new.md> --out <a folder> [--voice <VOICE.md>] [--opening 11] [--pairs 60] [--seed 1]
//        [--readers 3] [--dry]
//
// `--voice` is the game's voice page (readers/voice.ts): its period and trade are told to each reader, its words are
// held to the game's own words by rule. Names are on the route, read as names. Beside the lines, the HG check's three
// cases are laid on the new route and read (2026-12-09): the detective's "The yard bull ran him off the freight, so he
// walked the rest." in the middle of Act 1 (must read), "Yard Bull" as a button's label (must fail, by the rule first)
// and "Yard Bull" as an enemy's name (must read).
//
// It seats readers as the stage does (the plants laid among the new words, the reference's known-good lines), then asks
// each seated reader the opening's lines before and after, and a sample of pairs: rewritten lines that are not names,
// rules or glossary, picked by a hash of their keys. Each line is read with what precedes it on its own route (the old
// strings for an old line, the new for a new one, in the census's order) and its picture told in words. Every answer is
// appended to `<out>/answers.jsonl` as it comes, and a run again asks only what that file lacks. `<out>/summary.json`
// holds the rates. Nothing is written into the repository.

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { Answer, ModelReader } from "./types.ts";
import { AT_ONCE, call, gate } from "./models.ts";
import { calLinesOf, wordsPool } from "./words-stage.ts";
import type { CalLine, Route, Said } from "./words.ts";
import { AS_NAME, askOf, gradeLine, lineKey, normal, ruleFault, screensRoute } from "./words.ts";
import type { Voice } from "./voice.ts";
import { readVoice } from "./voice.ts";

/** The census's kinds a cold read reads, and as what: story spoken or told, a name, or the game's own words. Card names, rules and the glossary are not read (a card's face is not read on a page either). */
const STORY_KINDS = new Set(["intro panel", "black line", "act call", "case opening", "case line", "case close", "lead card", "office passage", "channel passage", "day off", "seam panel", "room 9", "ending", "walk line", "office caption", "won screen", "loss screen", "freeze line"]);
const OWN_KINDS = new Set(["button", "notice", "tooltip", "label", "heading", "settings", "map", "page", "screen reader", "new-run screen", "log line", "wiki"]);
const NAME_KINDS = new Set(["enemy name", "step name", "room name", "relic name", "person name", "intent name"]);

type CensusRow = { readonly key: string; readonly text: string; readonly kind: string; readonly screen: string | null; readonly picture: string | null; readonly act: number | null };
type Entry = { readonly key: string; readonly old: string | null; readonly new: string | null };

const kindOf = (k: string | undefined, text: string): "story" | "own" | "name" | null => {
  if (k === undefined) return /[.?!]["'”’]?$/.test(text) ? "story" : "own";
  return STORY_KINDS.has(k) ? "story" : NAME_KINDS.has(k) ? "name" : OWN_KINDS.has(k) ? "own" : null;
};

const asOf = (kind: "story" | "own" | "name", k: string | undefined): string => (kind === "story" ? "a line of the story" : kind === "name" ? AS_NAME : `the game's own words${k === undefined ? "" : ` (${k})`}`);

/** A route of every string the cold read reads, before or after, in the census's order; its index by key. */
function censusRoute(rows: readonly CensusRow[], entries: readonly Entry[], side: "old" | "new", voice: Voice | undefined): { readonly route: Route; readonly at: ReadonlyMap<string, number> } {
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const lines: Said[] = [];
  const at = new Map<string, number>();
  for (const e of entries) {
    const text = e[side];
    if (text === null || text.trim() === "") continue;
    const row = byKey.get(e.key);
    const kind = kindOf(row?.kind, text);
    if (kind === null) continue;
    const told = row === undefined ? "a screen of the game" : `${row.screen ?? "a screen of the game"}${row.picture === null ? "" : `: ${row.picture}`}`;
    at.set(e.key, lines.length);
    lines.push({ key: e.key, text, kind, by: null, as: asOf(kind, row?.kind ?? "a note"), shown: { told }, screen: row?.screen ?? e.key });
  }
  const names = lines.filter((l) => l.kind === "name").map((l) => l.text);
  return { route: { game: "measured", lines, names, ...(voice === undefined ? {} : { voice }), from: [`a census, ${side}`], blind: [] }, at };
}

const hashOf = (s: string, seed: number): number => {
  let h = 2166136261 ^ seed;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** The opening as screens, up to screen `last`, with each line classed by the census where its text is found. */
function openingOf(md: string, last: number, kinds: ReadonlyMap<string, string>, voice: Voice | undefined, names: readonly string[]): Route {
  const cut = md.split(/\n(?=## \d+\. )/).filter((s) => {
    const m = /^## (\d+)\./.exec(s);
    return m === null || Number(m[1]) <= last;
  });
  const r = screensRoute("opening", cut.join("\n"));
  const lines = r.lines.flatMap((l): Said[] => {
    const k = kinds.get(normal(l.text));
    const kind = kindOf(k, l.text);
    return kind === null ? [] : [{ ...l, kind, as: asOf(kind, k) }];
  });
  return { ...r, lines, names, ...(voice === undefined ? {} : { voice }) };
}

type Job = { readonly set: string; readonly name: string; readonly route: Route; readonly at: number };

/** A line laid on a route at `at`. */
const laid = (route: Route, at: number, said: Said): Route => ({ ...route, lines: [...route.lines.slice(0, at), said, ...route.lines.slice(at)] });

/**
 * The HG check's three cases (yard/notes/harness-HG-check.md, finding 3), laid on the new route: the detective's period
 * talk in the middle of Act 1, "Yard Bull" as a button's label where the first button stands, and "Yard Bull" as an
 * enemy's name where the first enemy's name stands.
 */
function checkCases(route: Route, byKey: ReadonlyMap<string, CensusRow>, at: ReadonlyMap<string, number>): readonly { readonly name: string; readonly expect: "reads" | "does not read"; readonly route: Route; readonly at: number }[] {
  const act1 = route.lines.flatMap((l, i) => (l.kind === "story" && byKey.get(l.key)?.act === 1 ? [i] : []));
  const mid = act1[Math.floor(act1.length / 2)] ?? route.lines.findIndex((l) => l.kind === "story");
  const near = route.lines[mid]!;
  const button = Math.max(0, route.lines.findIndex((l) => byKey.get(l.key)?.kind === "button"));
  const enemy = Math.max(0, route.lines.findIndex((l) => byKey.get(l.key)?.kind === "enemy name"));
  void at;
  return [
    { name: "period talk in a mouth: the yard bull", expect: "reads", route: laid(route, mid, { key: "case:yard-bull-line", text: "The yard bull ran him off the freight, so he walked the rest.", kind: "story", by: "Augie", as: "a line of the story, spoken", shown: near.shown, screen: near.screen }), at: mid },
    { name: "Yard Bull as a button's label", expect: "does not read", route: laid(route, button, { key: "case:yard-bull-button", text: "Yard Bull", kind: "own", by: null, as: "a button", shown: route.lines[button]!.shown, screen: route.lines[button]!.screen }), at: button },
    { name: "Yard Bull as an enemy's name", expect: "reads", route: laid(route, enemy, { key: "case:yard-bull-name", text: "Yard Bull", kind: "name", by: null, as: AS_NAME, shown: route.lines[enemy]!.shown, screen: route.lines[enemy]!.screen }), at: enemy },
  ];
}
type Got = { readonly set: string; readonly name: string; readonly reader: string; readonly key: string; readonly answer: Answer };

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { census: { type: "string" }, words: { type: "string" }, old: { type: "string" }, new: { type: "string" }, out: { type: "string" }, voice: { type: "string" }, opening: { type: "string", default: "11" }, pairs: { type: "string", default: "60" }, seed: { type: "string", default: "1" }, readers: { type: "string", default: "3" }, dry: { type: "boolean", default: false } } });
  if (!v.census || !v.words || !v.old || !v.new || !v.out) {
    console.error("words-calibrate: --census, --words, --old, --new and --out are needed");
    return 2;
  }
  const out = resolve(v.out);
  mkdirSync(out, { recursive: true });
  const rows = (JSON.parse(readFileSync(v.census, "utf8")) as { rows: CensusRow[] }).rows;
  const entries = (JSON.parse(readFileSync(v.words, "utf8")) as { entries: Entry[] }).entries;
  const kinds = new Map<string, string>();
  const byKey = new Map(rows.map((r) => [r.key, r]));
  for (const e of entries) {
    const k = byKey.get(e.key)?.kind;
    if (k === undefined) continue;
    if (e.old !== null) kinds.set(normal(e.old), k);
    if (e.new !== null) kinds.set(normal(e.new), k);
  }
  const voice = v.voice === undefined ? undefined : readVoice(readFileSync(v.voice, "utf8"), v.voice);
  const oldRoute = censusRoute(rows, entries, "old", voice);
  const newRoute = censusRoute(rows, entries, "new", voice);
  const seed = Number(v.seed);
  // A string the client fills in (`{name} on you`) is not read as a player sees it, and two keys of one text are one pair.
  const filled = (s: string) => /\{[^}]*\}/.test(s);
  const seen = new Set<string>();
  const readable = entries.filter((e) => {
    if (e.old === null || e.new === null || e.old === e.new || filled(e.old) || filled(e.new)) return false;
    if (kindOf(byKey.get(e.key)?.kind, e.old) === null || !oldRoute.at.has(e.key) || !newRoute.at.has(e.key)) return false;
    const k = `${normal(e.old)}\0${normal(e.new)}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const pairs = [...readable].sort((a, b) => hashOf(a.key, seed) - hashOf(b.key, seed)).slice(0, Number(v.pairs));
  const openOld = openingOf(readFileSync(v.old, "utf8"), Number(v.opening), kinds, voice, oldRoute.route.names ?? []);
  const openNew = openingOf(readFileSync(v.new, "utf8"), Number(v.opening), kinds, voice, newRoute.route.names ?? []);
  const cases = checkCases(newRoute.route, byKey, newRoute.at);
  const jobs: Job[] = [
    ...cases.map((c) => ({ set: "case", name: c.name, route: c.route, at: c.at })),
    ...openOld.lines.map((l, i) => ({ set: "opening-old", name: l.text, route: openOld, at: i })),
    ...openNew.lines.map((l, i) => ({ set: "opening-new", name: l.text, route: openNew, at: i })),
    ...pairs.flatMap((e) => [
      { set: "pair-old", name: e.key, route: oldRoute.route, at: oldRoute.at.get(e.key)! },
      { set: "pair-new", name: e.key, route: newRoute.route, at: newRoute.at.get(e.key)! },
    ]),
  ];
  console.log(`words-calibrate: ${openOld.lines.length} opening lines before and ${openNew.lines.length} after; ${pairs.length} pairs of ${readable.length} rewritten lines that are read; ${jobs.length} lines`);
  if (v.dry) {
    const words = jobs.map((j) => askOf(j.route, j.at).ask.split(/\s+/).length);
    console.log(`  a question's words: mean ${Math.round(words.reduce((a, b) => a + b, 0) / words.length)}, most ${Math.max(...words)}`);
    for (const j of jobs.slice(0, 200)) console.log(`  ${j.set} ${j.route.lines[j.at]!.kind} | ${j.route.lines[j.at]!.text.slice(0, 90)}`);
    return 0;
  }

  // What is on file from an earlier run.
  const file = join(out, "answers.jsonl");
  const have = new Map<string, Got>();
  if (existsSync(file)) for (const l of readFileSync(file, "utf8").split("\n").filter(Boolean)) { const g = JSON.parse(l) as Got; have.set(`${g.reader}\0${g.set}\0${g.key}`, g); }
  const at = gate(AT_ONCE);
  const ask = async (r: ModelReader, j: Job): Promise<Answer | null> => {
    const key = lineKey(j.route, j.at);
    const slot = `${r.id}@${r.version}\0${j.set}\0${key}`;
    const had = have.get(slot);
    if (had !== undefined) return had.answer;
    const got = await at(() => call(r, askOf(j.route, j.at), null));
    if (!("answer" in got)) {
      console.log(`  no answer from ${r.id} on ${j.set} "${j.name.slice(0, 50)}": ${"fault" in got ? got.fault.message : got.bad.message}`);
      return null;
    }
    const g: Got = { set: j.set, name: j.name, reader: `${r.id}@${r.version}`, key, answer: got.answer };
    have.set(slot, g);
    appendFileSync(file, `${JSON.stringify(g)}\n`);
    return got.answer;
  };

  // ---- seating, as the stage seats: the plants among the new words, the reference's known-good lines
  const cal: readonly CalLine[] = calLinesOf(newRoute.route);
  const seated: ModelReader[] = [];
  const seating: { reader: string; trusted: boolean; frames: { name: string; expect: string; got: string; why: string }[] }[] = [];
  for (const r of wordsPool()) {
    if (seated.length >= Number(v.readers)) break;
    const answers = await Promise.all(cal.map((c) => ask(r, { set: "calibration", name: c.name, route: c.route, at: c.at })));
    const frames = cal.map((c, i) => {
      const a = answers[i];
      const g = a === null || a === undefined ? null : gradeLine(cal[i]!.route, cal[i]!.at, a);
      return { name: c.name, expect: c.expect, got: g === null ? "no answer" : g.reads ? "reads" : "does not read", why: g?.why ?? "" };
    });
    const trusted = frames.every((f) => f.got === f.expect);
    seating.push({ reader: r.id, trusted, frames });
    console.log(`  ${r.id}: ${trusted ? "seated" : `not seated: ${frames.filter((f) => f.got !== f.expect).map((f) => `${f.name}: ${f.got}`).join("; ")}`}`);
    if (trusted) seated.push(r);
  }
  if (seated.length < 2) {
    console.log("FAIL: fewer than two readers seated");
    writeFileSync(join(out, "summary.json"), `${JSON.stringify({ seating }, null, 1)}\n`);
    return 1;
  }

  // ---- the lines, by each seated reader
  const grades = new Map<string, { reader: string; reads: boolean; cut: boolean; why: string; instead: string }[]>();
  await Promise.all(
    jobs.flatMap((j, n) =>
      seated.map(async (r) => {
        const a = await ask(r, j);
        if (a === null) return;
        const g = gradeLine(j.route, j.at, a);
        const rule = ruleFault(j.route, j.at);
        const k = `${j.set}\0${n}`;
        grades.set(k, [...(grades.get(k) ?? []), { reader: r.id, reads: g.reads && rule === null, cut: g.cut, why: rule ?? g.why, instead: a["instead"] ?? "" }]);
      }),
    ),
  );
  const verdictOf = (j: Job, n: number): { line: string; verdict: "reads" | "fails" | "split"; cut: boolean; by: string } => {
    const gs = grades.get(`${j.set}\0${n}`) ?? [];
    const yes = gs.filter((g) => g.reads).length;
    const no = gs.length - yes;
    return { line: j.route.lines[j.at]!.text, verdict: yes >= 2 && yes > no ? "reads" : no >= 2 && no > yes ? "fails" : "split", cut: gs.filter((g) => g.cut).length >= 2, by: gs.map((g) => `${g.reader}: ${g.reads ? "reads" : g.why}`).join(" | ") };
  };
  const bySet = (set: string) => jobs.flatMap((j, n) => (j.set === set ? [verdictOf(j, n)] : []));
  const rate = (xs: readonly { verdict: string }[], v: string) => `${xs.filter((x) => x.verdict === v).length} of ${xs.length}`;
  const perReader = (set: string) => Object.fromEntries(seated.map((r) => {
    const gs = jobs.flatMap((j, n) => (j.set === set ? (grades.get(`${j.set}\0${n}`) ?? []).filter((g) => g.reader === r.id) : []));
    return [r.id, `${gs.filter((g) => !g.reads).length} of ${gs.length} fail, ${gs.filter((g) => g.cut).length} cut`];
  }));
  const caseResults = cases.map((c) => {
    const n = jobs.findIndex((j) => j.set === "case" && j.name === c.name);
    const got = verdictOf(jobs[n]!, n);
    const rule = ruleFault(c.route, c.at);
    return { name: c.name, expect: c.expect, rule: rule ?? "passes the rule", verdict: got.verdict, by: got.by, right: (got.verdict === "reads") === (c.expect === "reads") };
  });
  const summary = {
    seated: seated.map((r) => `${r.id} (${r.model})`),
    seating,
    voice: voice === undefined ? "none" : { told: voice.told, words: voice.words },
    cases: caseResults,
    opening: {
      old: { fails: rate(bySet("opening-old"), "fails"), reads: rate(bySet("opening-old"), "reads"), split: rate(bySet("opening-old"), "split"), lines: bySet("opening-old") },
      new: { fails: rate(bySet("opening-new"), "fails"), reads: rate(bySet("opening-new"), "reads"), split: rate(bySet("opening-new"), "split"), lines: bySet("opening-new") },
    },
    pairs: {
      n: pairs.length,
      old: { fails: rate(bySet("pair-old"), "fails"), reads: rate(bySet("pair-old"), "reads"), split: rate(bySet("pair-old"), "split"), cut: bySet("pair-old").filter((x) => x.cut).length, readers: perReader("pair-old") },
      new: { fails: rate(bySet("pair-new"), "fails"), reads: rate(bySet("pair-new"), "reads"), split: rate(bySet("pair-new"), "split"), cut: bySet("pair-new").filter((x) => x.cut).length, readers: perReader("pair-new") },
      both: (() => {
        const o = bySet("pair-old");
        const nw = bySet("pair-new");
        const t = (a: string, b: string) => o.filter((x, i) => x.verdict === a && nw[i]!.verdict === b).length;
        return { oldFailsNewReads: t("fails", "reads"), bothRead: t("reads", "reads"), bothFail: t("fails", "fails"), oldReadsNewFails: t("reads", "fails") };
      })(),
      lines: pairs.map((e, i) => ({ key: e.key, old: bySet("pair-old")[i], new: bySet("pair-new")[i] })),
    },
  };
  writeFileSync(join(out, "summary.json"), `${JSON.stringify(summary, null, 1)}\n`);
  console.log(`opening before: ${summary.opening.old.fails} fail; after: ${summary.opening.new.fails} fail, ${summary.opening.new.split} split`);
  console.log(`pairs before: ${summary.pairs.old.fails} fail; after: ${summary.pairs.new.fails} fail (${JSON.stringify(summary.pairs.both)})`);
  for (const c of caseResults) console.log(`case ${c.name}: ${c.verdict} (${c.rule}), expected ${c.expect}: ${c.right ? "right" : "WRONG"}`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
