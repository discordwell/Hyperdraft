// Every term a page's words say is drawn marked (the YARD kit, design 2.6; row LN473, the owner, 2026-12-18:
// "mechanics should be keyworded and if I hover over them it pulls up a popout and if I click on the keyword it opens up
// the wiki page for that mechanic.").
//
// What it reads: every frame of the game's run (title, intro, map, fight, reward, service, rest, ending, and each
// layer over them), its words sentence by sentence as the explanation pass read them at 1440 by 900
// (packages/shell/gfx/marks.ts `collectMarks`), and the game's registry (its wiki/terms.ts), compiled as the shell
// compiles it: the registry's own matcher (packages/wiki/src/registry.ts `findTerms`), the game's title taken whole and
// its things' names read first, so a term's word inside a card's name is the name's. Each use of a term that no mark
// covers (`[data-term]`, a status chip's `[data-term-of]`, a thing whose page is the term's) is
// `screen.keyword-unmarked`: its page, its sentence and the word, once a sentence, with how many more pages draw it so.
// A use inside the term's own page (the wiki's page open, or the term's own explanation) is not one.
//
// A game that names no terms passes with the one plain finding `wiki.no-registry`, not a finding per sentence.

import type { CompiledTerms } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import type { MarksFrame } from "../../../packages/shell/gfx/marks.ts";
import type { Check, Fault } from "../types.ts";
import { noRegistry, termsFor } from "../wiki/terms-read.ts";
import { tally } from "./facts.ts";
import { explainVerdict, noExplain, openExplain } from "./explain.ts";

const ROW = "LN473";

/** The uses of a term no mark covers, once a sentence (with the other pages that draw it so), and how many uses were read. */
export function unmarkedTerms(frames: readonly Pick<MarksFrame, "frame" | "kind" | "marks">[], terms: CompiledTerms): { readonly faults: Fault[]; readonly uses: number; readonly sentences: number } {
  const found = new Map<string, { fault: Fault; more: Set<string> }>();
  let uses = 0;
  let sentences = 0;
  for (const f of frames)
    for (const s of f.marks.sentences) {
      sentences++;
      for (const h of findTerms(terms, s.text)) {
        uses++;
        if (s.within === `t:${h.term.id}`) continue;
        if (s.marks.some((m) => m.from < h.end && h.start < m.to)) continue;
        const word = s.text.slice(h.start, h.end);
        const key = `${h.term.id}\u0000${s.text}`;
        const had = found.get(key);
        if (had !== undefined) {
          had.more.add(f.frame);
          continue;
        }
        const sentence = s.text.length > 140 ? `${s.text.slice(Math.max(0, h.start - 60), h.end + 60).trim()}...` : s.text;
        found.set(key, {
          more: new Set(),
          fault: { code: "screen.keyword-unmarked", path: `${f.frame} (${f.kind ?? "a page"})`, message: `on the ${f.kind ?? "-"} page${s.region === null ? "" : ` (${s.region})`}, "${sentence}": "${word}" (the term ${h.term.name}) is drawn plain`, row: ROW, fix: "draw the words through the shell's <Words> (packages/shell/src/ui/Words.tsx), which marks each term (data-term); a word a game draws itself carries data-term, or inside a card or a control spreads `wordOnPage(useTip(words))`" },
        });
      }
    }
  const faults = [...found.values()].map(({ fault, more }) => (more.size === 0 ? fault : { ...fault, message: `${fault.message}, and so on ${more.size} more frame${more.size === 1 ? "" : "s"}` }));
  return { faults, uses, sentences };
}

const check: Check = {
  id: "screen.keyword-marked",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a term drawn plain; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.keyword-plain"],
  reads: ["facts"],
  needs: "a client whose words are drawn through the shell's <Words> with the game's terms (GameWords.terms, its wiki/terms.ts), so every term its pages say is marked",
  async run(_game, ctx) {
    const t = await termsFor(ctx);
    if (t.terms === null) return noRegistry(check, ctx, t.file);
    const got = await openExplain(ctx);
    if ("state" in got) return noExplain(check, ctx, got);
    const { index } = got.set;
    const r = unmarkedTerms(index.frames, compileTerms(t.terms, t.title));
    const said = [`${r.sentences} sentences on ${index.frames.length} frames read against ${t.terms.terms.length} terms (names first, the title whole): ${r.uses} uses of a term`, ...(r.faults.length === 0 ? [] : [`unmarked, by term: ${tally(r.faults.map((f) => /the term (.+?)\)/.exec(f.message)?.[1] ?? "?"))}`])];
    const unread: Fault[] = index.frames.length === 0 ? [{ code: "screen.marks-unread", path: got.set.dir, message: "the explanation pass read no frame's words", row: ROW, fix: `run \`pnpm gfx --game ${ctx.gameId}\`` }] : [];
    return explainVerdict(check, ctx, got.set, r.sentences, [...unread, ...r.faults], [], said, []);
  },
};

export default check;
