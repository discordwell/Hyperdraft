// Every term a page's words say is drawn marked (the YARD kit, design 2.6; row LN473, the owner, 2026-12-18:
// "mechanics should be keyworded and if I hover over them it pulls up a popout and if I click on the keyword it opens up
// the wiki page for that mechanic.").
//
// What it reads: every frame of the game's run (title, intro, map, fight, reward, service, rest, ending, and each
// layer over them), its words sentence by sentence as the explanation pass read them at 1440 by 900
// (packages/shell/gfx/marks.ts `collectMarks`) and again at the desk's other sizes of the harness's grid and, for a game
// drawn in the phone form, at each phone size on a touch screen, and the words inside what the pass's walks opened over those pages
// (each explanation at each level, each wiki page, three ways), and the game's registry (its wiki/terms.ts), compiled
// as the shell compiles it: the registry's own matcher (packages/wiki/src/registry.ts `findTerms`), the game's title
// taken whole and its things' names read first, so a term's word inside a card's name is the name's. Each use of a term
// that no mark covers (`[data-term]`, a status chip's `[data-term-of]`, a thing whose page is the term's, a wiki link to
// the term's page) is `screen.keyword-unmarked`: its page, its sentence and the word, once a sentence, with how many more
// pages draw it so; one covered by another term's mark is `screen.keyword-mismarked`, and one its mark covers only in
// part `screen.keyword-part-marked`. A use inside the term's own page (the wiki's page open, or the term's own
// explanation) is not one, nor a term's word inside a name the game gives (`namesOf`).
//
// A game that names no terms passes with the one plain finding `wiki.no-registry`, not a finding per sentence.

import type { CompiledTerms, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import type { ExplainIndex, MarksFrame, Sentence } from "../../../packages/shell/gfx/marks.ts";
import type { Check, Fault, Game } from "../types.ts";
import { noRegistry, termsFor } from "../wiki/terms-read.ts";
import { tally } from "./facts.ts";
import { explainVerdict, noExplain, openExplain } from "./explain.ts";

const ROW = "LN473";

/** Sentences read in one place: a frame at rest (`path` its frame and kind), or inside what a walk opened over it (its frame, way and size). */
export type Read = { readonly frame: string; readonly path: string; readonly kind: string | null; readonly sentences: readonly Sentence[] };

/**
 * The places a pass read words in: every frame at rest at the desk's full size, again at each other size it read them
 * at (the desk's other sizes, and each phone size for a game drawn in the phone form), and inside what each way's walks
 * opened over the frames.
 */
export function readsOf(index: Pick<ExplainIndex, "frames" | "ways" | "words">): Read[] {
  const kinds = new Map(index.frames.map((f) => [f.frame, f.kind]));
  return [
    ...index.frames.map((f) => ({ frame: f.frame, path: `${f.frame} (${f.kind ?? "a page"})`, kind: f.kind, sentences: f.marks.sentences })),
    ...(index.words ?? []).flatMap((w) => w.frames.map((f) => ({ frame: f.frame, path: `${f.frame} (${w.form} at ${w.size})`, kind: kinds.get(f.frame) ?? null, sentences: f.sentences }))),
    ...index.ways.flatMap((w) => w.spots.filter((s) => (s.words ?? []).length > 0).map((s) => ({ frame: s.frame, path: `${s.frame} (${w.way} at ${w.size})`, kind: kinds.get(s.frame) ?? null, sentences: s.words! }))),
  ];
}

/** A title as a term's name is compared with it: its count and a tier's "+" dropped, in lower case. */
const fold = (s: string): string => s.replace(/\++\s*$/, "").replace(/\d+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();

/** Where a sentence stands: on a page, or inside an explanation or a wiki page over it, and what that explains. */
const placeSaid = (s: Sentence, kind: string | null): string => {
  const page = `the ${kind ?? "-"} page`;
  if (s.open === "explanation") return `inside the explanation of "${s.explains ?? "?"}" on ${page}`;
  if (s.open === "wiki") return `inside the wiki page "${s.explains ?? s.within ?? "?"}" over ${page}`;
  return `on ${page}${s.region === null ? "" : ` (${s.region})`}`;
};

/**
 * The uses of a term no mark covers, once a sentence (with the other places that draw it so), and how many uses were
 * read. A use in the term's own page or its own explanation is its own. Regression (harness-words, 2026-12-21): the
 * words inside explanations were never read, so Block drawn plain inside every explanation passed.
 */
export function unmarkedTerms(frames: readonly Pick<MarksFrame, "frame" | "kind" | "marks">[] | readonly Read[], terms: CompiledTerms): { readonly faults: Fault[]; readonly uses: number; readonly sentences: number } {
  const reads: readonly Read[] = frames.map((f) => ("marks" in f ? { frame: f.frame, path: `${f.frame} (${f.kind ?? "a page"})`, kind: f.kind, sentences: f.marks.sentences } : f));
  const found = new Map<string, { fault: Fault; more: Set<string> }>();
  let uses = 0;
  let sentences = 0;
  for (const f of reads)
    for (const s of f.sentences) {
      sentences++;
      // The heading of what is open names it (a pile's explanation headed "Draw pile"): no use of a term in it.
      if (s.explains != null && fold(s.text) === fold(s.explains)) continue;
      for (const h of findTerms(terms, s.text)) {
        uses++;
        if (s.within === `t:${h.term.id}`) continue;
        if (s.explains != null && fold(s.explains) === fold(h.term.name)) continue;
        // A mark over the word is its mark only where it is the term's: Block marked as Draw shows Draw and opens Draw's page.
        // Regression (harness-words verify r2, its plant K4): any mark over the word passed it, whatever its term.
        const over = s.marks.filter((m) => m.from < h.end && h.start < m.to);
        const own = over.filter((m) => m.term === h.term.id);
        // And it covers the word whole: a mark on "B" of "Block" leaves "lock" plain. Regression (harness-words verify r3,
        // its plant K6): a mark over any part of the word passed it.
        const bare = [...s.text.slice(h.start, h.end)].map((c, i) => (/\s/.test(c) || own.some((m) => m.from <= h.start + i && h.start + i < m.to) ? "" : c)).join("");
        if (own.length > 0 && bare === "") continue;
        const wrong = own.length > 0 ? null : (over[0]?.term ?? null);
        const word = s.text.slice(h.start, h.end);
        const key = `${h.term.id}\u0000${s.text}`;
        const had = found.get(key);
        if (had !== undefined) {
          had.more.add(f.path);
          continue;
        }
        const sentence = s.text.length > 140 ? `${s.text.slice(Math.max(0, h.start - 60), h.end + 60).trim()}...` : s.text;
        found.set(key, {
          more: new Set(),
          fault:
            own.length > 0
              ? { code: "screen.keyword-part-marked", path: f.path, message: `${placeSaid(s, f.kind)}, "${sentence}": "${word}" (the term ${h.term.name}) is marked only in part: "${own.map((m) => s.text.slice(Math.max(m.from, h.start), Math.min(m.to, h.end))).join("")}" is under its mark and "${bare}" is drawn plain`, row: ROW, fix: "mark the term's word whole: the shell's <Words> marks each term by the registry's matcher, its whole form" }
              : wrong === null
              ? { code: "screen.keyword-unmarked", path: f.path, message: `${placeSaid(s, f.kind)}, "${sentence}": "${word}" (the term ${h.term.name}) is drawn plain`, row: ROW, fix: "draw the words through the shell's <Words> (packages/shell/src/ui/Words.tsx), which marks each term (data-term); a word a game draws itself carries data-term, or inside a card or a control spreads `wordOnPage(useTip(words))`" }
              : { code: "screen.keyword-mismarked", path: f.path, message: `${placeSaid(s, f.kind)}, "${sentence}": "${word}" (the term ${h.term.name}) is marked as the term ${wrong}, so its explanation and its page are another term's`, row: ROW, fix: `mark it with its own term (data-term="${h.term.id}"): the shell's <Words> marks each term by the registry's matcher` },
        });
      }
    }
  const faults = [...found.values()].map(({ fault, more }) => (more.size === 0 ? fault : { ...fault, message: `${fault.message}, and so in ${more.size} more place${more.size === 1 ? "" : "s"}` }));
  return { faults, uses, sentences };
}

/**
 * The names read before the terms: the registry's (its things', `thingNames`), the names of the game's acts, which a
 * page heads its act with, and the names of its fights' bonuses (a case's optional step: the core's `optional`, or a
 * step a module keeps on the case, `mech.<module>.step`), which a fight shows as "Bonus: <name>". Regressions
 * (harness-words): beast's "Act 1: The Deep Cells" read "Cells" as its term, its registry naming no act (verify r2); and
 * its bonus "Read the notice on the door" read "Read" as the term Read, a rest's (verify r3).
 */
export function namesOf(game: Partial<Pick<Game, "content">>, terms: GameTerms): string[] {
  const stepOf = (d: unknown): string | null => {
    const step = typeof d === "object" && d !== null ? (d as { readonly step?: unknown }).step : undefined;
    const name = typeof step === "object" && step !== null ? (step as { readonly name?: unknown }).name : undefined;
    return typeof name === "string" ? name : null;
  };
  const bonuses = Object.values(game.content?.cases ?? {}).flatMap((c) => [c.optional?.name ?? null, ...Object.values(c.mech ?? {}).map(stepOf)]).filter((n): n is string => n !== null);
  return [...(terms.names ?? []), ...(game.content?.acts ?? []).map((a) => a.name), ...new Set(bonuses)];
}

const check: Check = {
  id: "screen.keyword-marked",
  rows: [ROW],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a term drawn plain; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.keyword-plain", "screen.keyword-plain-inside", "screen.keyword-part-marked", "screen.keyword-plain-small-desk"],
  reads: ["facts"],
  needs: "a client whose words are drawn through the shell's <Words> with the game's terms (GameWords.terms, its wiki/terms.ts), so every term its pages say is marked",
  async run(game, ctx) {
    const t = await termsFor(ctx);
    if (t.terms === null) return noRegistry(check, ctx, t.file);
    const got = await openExplain(ctx);
    if ("state" in got) return noExplain(check, ctx, got);
    const { index } = got.set;
    const reads = readsOf(index);
    const r = unmarkedTerms(reads, compileTerms(t.terms, t.title, namesOf(game, t.terms)));
    const sizes = index.words ?? [];
    const atSizes = sizes.reduce((n, w) => n + w.frames.length, 0);
    const inside = reads.length - index.frames.length - atSizes;
    const said = [`${r.sentences} sentences on ${index.frames.length} frames at ${index.desk}${sizes.length === 0 ? "" : ` and again at ${sizes.map((w) => `${w.form} ${w.size}`).join(", ")}`} and inside ${inside} things the walks opened (explanations, wiki pages) read against ${t.terms.terms.length} terms (names first, the title whole): ${r.uses} uses of a term`, ...(r.faults.length === 0 ? [] : [`unmarked, by term: ${tally(r.faults.map((f) => /the term (.+?)\)/.exec(f.message)?.[1] ?? "?"))}`])];
    const unread: Fault[] = index.frames.length === 0 ? [{ code: "screen.marks-unread", path: got.set.dir, message: "the explanation pass read no frame's words", row: ROW, fix: `run \`pnpm gfx:facts --game ${ctx.gameId} --explain\`` }] : [];
    return explainVerdict(check, ctx, got.set, r.sentences, [...unread, ...r.faults], [], said, []);
  },
};

export default check;
