// Inside a held explanation a word opens its own, three deep at most, and a click there opens the wiki (row LN537, the
// owner, 2026-12-19: "Only skating example: if a description of an artifact includes tricks then you can right click to
// hold that description static (until you click somewhere outside of it) and then hover over other things. so you
// basically can do like a whole lil nested menu (not infinite recursive forever; a click once you're inside the menu
// takes you to the wiki).").
//
// What it reads, from the facts step's explanation pass (loops/explain-facts.ts) on the frames at rest, on a sample of
// every kind of thing and word (said in its evidence):
//
// - by the mouse (packages/shell/gfx/explain.ts `nestedToWiki`, GRAMMAR rules 3 and 4): in each held explanation with
//   words, resting on a word opens its own beside it (`screen.nested-unopened`), which stays while the mouse rests there
//   (`screen.nested-closes`), the one before still open and in sight (`screen.nested-hidden`), covering neither and
//   inside the window (`screen.nested-covers`, `screen.nested-outside`), to three and never a fourth
//   (`screen.nested-fourth`); a click on a
//   word opens its page where the wiki file holds it (`screen.nested-no-wiki`) and nothing where it does not
//   (`screen.nested-wiki-unasked`), the chain closed under it (`screen.nested-over-wiki`), the game untouched
//   (`screen.nested-acted`);
// - by a finger in Chromium and in WebKit (explain-finger.ts `fingerNested`, the shell as built: on a phone one level at
//   a time, each level's page by its Wiki control): a tap on a word goes one level in, to three and never a fourth, on
//   a desk's form the level before still in sight (`screen.nested-hidden`); each level's Wiki control opens its page
//   over the game; closed, the game is where it was.
//
// A game whose held explanations hold no word inside passes with a plain finding (`screen.no-inner-words`), not
// silently; so does a mark no frame at rest has in reach, so no way went into it (`screen.mark-unwalked`).

import type { Check, Fault } from "../types.ts";
import { tally } from "./facts.ts";
import { explainVerdict, noExplain, note, openExplain, spotsOf, unreachedMarks, unreachedNote, walkFaults, walkedSaid } from "./explain.ts";

const ROW = "LN537";

const check: Check = {
  id: "screen.nested-explanations-click-to-wiki",
  rows: [ROW],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a word inside an explanation that leads nowhere; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.nested-fourth", "screen.inner-word-dead", "screen.inner-click-nowhere", "screen.nested-hides-outer"],
  reads: ["facts"],
  needs: "a client whose explanations' words name its terms (its wiki/terms.ts, drawn by the shell's <Words>), so a word inside a held explanation opens its own and its page",
  async run(_game, ctx) {
    const got = await openExplain(ctx);
    if ("state" in got) return noExplain(check, ctx, got);
    const { index } = got.set;
    const spots = spotsOf(index.ways, ["nested"]);
    const inner = spots.reduce((n, s) => n + (s.inner ?? 0), 0);
    const faults: Fault[] = walkFaults(index.ways, ["nested"], ROW);
    if (spots.length === 0) faults.unshift({ code: "screen.nested-unread", path: got.set.dir, message: "no word, thing or card offered was held to go into on any frame", row: ROW, fix: "mark the game's words and things (data-term, data-thing) so the pass has something to hold" });
    const notes = unreachedNote(unreachedMarks(index), got.set.dir, "went into", ROW);
    if (spots.length > 0 && inner === 0)
      notes.unshift(note("screen.no-inner-words", got.set.dir, `no held explanation of the ${spots.length} walked holds a word inside, so nothing goes in and no word there leads to the wiki`, ROW, "name the game's terms in its explanations' words (its wiki/terms.ts), which the shell marks inside a held explanation"));
    const said = [`the sample: ${index.rule}`, walkedSaid(index.ways, ["nested"]), `${spots.filter((s) => (s.inner ?? 0) > 0).length} held explanations with words inside (${inner} words)`, ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`])];
    return explainVerdict(check, ctx, got.set, spots.length, faults, notes, said);
  },
};

export default check;
