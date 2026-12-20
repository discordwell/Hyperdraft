// Every word and thing on screen explains itself and opens its wiki page (row LN496, the owner, 2026-12-19: "like every
// other game, hovering over something should bring up a tooltip and clicking should bring up the wiki."; and LN473's
// hover and click: "if I hover over them it pulls up a popout and if I click on the keyword it opens up the wiki page
// for that mechanic.").
//
// What it reads, from the facts step's explanation pass (loops/explain-facts.ts) on the frames at rest of the game's
// run, each meaning (a word by its term, a thing by its page) taken once on the first frame that draws it:
//
// - by the mouse (1440 by 900): resting on each `[data-term]` and `[data-thing]` shows its explanation
//   (`screen.tip-unshown`); a click on one that does nothing else opens its page where the build's wiki file holds it,
//   and nothing where it does not (`screen.click-no-wiki`, `screen.click-wiki-unasked`), and plays nothing
//   (`screen.click-acted`) (packages/shell/gfx/explain.ts `hoverShows`, GRAMMAR rules 1 and 6);
// - by a finger in Chromium and in WebKit (the phone's first size for a game drawn in the phone form, a touch desk
//   else): a tap on one that does nothing else, a hold on one that acts, shows its explanation (`screen.tip-untapped`,
//   `screen.tip-unheld`) and plays nothing (`screen.tip-acted`);
// - its way to its page, by the mouse and by a finger: a click where it does nothing else, else the one stated step
//   (its held explanation's Wiki control, or for a word in a card or a control the word inside the card's held
//   explanation); the page opens over the game (`screen.wiki-not-over`), is its own (`screen.wiki-other`), closes
//   (`screen.wiki-no-close`), and closing returns to the same moment, the same view and revision, page and layer
//   (`screen.wiki-moment-lost`); none reached is `screen.wiki-unreached`;
// - the census, every frame: what looks like it means something and carries neither mark, a card face, a glyph or an
//   image, anything with a title or an aria-label, an anchor of words that is no control, in the game's regions
//   (packages/shell/gfx/marks.ts), is `screen.thing-unmarked`, once a thing; so a game cannot pass by marking nothing,
//   and one whose pages mark no word and no thing at all is `screen.nothing-marked`.
//
// A game that names no terms says so once (`wiki.no-registry`, a plain finding); its things are read as any game's.

import type { MarksFrame } from "../../../packages/shell/gfx/marks.ts";
import type { Check, Fault } from "../types.ts";
import { termsFor } from "../wiki/terms-read.ts";
import { tally } from "./facts.ts";
import { explainVerdict, noExplain, note, openExplain, spotsOf, walkFaults, walkedSaid } from "./explain.ts";

const ROW = "LN496";

const WHAT: Readonly<Record<string, string>> = { card: "a card face", glyph: "a glyph", image: "an image", titled: "a title or a label", explained: "an anchor of words" };

/** The census: each thing that carries no mark, once, at the first frame that draws it, with how many frames draw it. */
export function unmarkedThings(frames: readonly Pick<MarksFrame, "frame" | "kind" | "marks">[]): Fault[] {
  const found = new Map<string, { fault: Fault; n: number }>();
  for (const f of frames)
    for (const u of f.marks.unmarked) {
      const key = `${u.what}\u0000${u.name.replace(/\d+/g, "#")}`;
      const had = found.get(key);
      if (had !== undefined) {
        had.n++;
        continue;
      }
      found.set(key, {
        n: 1,
        fault: {
          code: "screen.thing-unmarked",
          path: `${f.frame} (${f.kind ?? "a page"})`,
          message: `${WHAT[u.what] ?? u.what} "${u.name}"${u.region === null ? "" : ` in ${u.region}`} carries no mark: no data-thing, data-term or data-term-of on it or round it, so no explanation and no page are reached from it`,
          row: ROW,
          fix: u.what === "card" ? "give the card face its pack id (CardFace `id`, page c:<id>): the shell marks it data-thing" : "draw it through the shell's anchors with its page: useThing(page, words) or useTip(words, { page }) (packages/shell/src/ui/Tip.tsx), a term's chip with data-term-of",
        },
      });
    }
  return [...found.values()].map(({ fault, n }) => (n === 1 ? fault : { ...fault, message: `${fault.message} (on ${n} frames)` }));
}

const check: Check = {
  id: "screen.hover-tooltip-click-wiki",
  rows: [ROW, "LN473"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "an explanation or a wiki page out of reach; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.popout-off", "screen.click-opens-nothing", "screen.chip-unmarked"],
  reads: ["facts"],
  needs: "a client that marks each thing it draws with its wiki page (data-thing through useThing or useTip's page, a card face's id) and its terms (GameWords.terms), so each shows its explanation on a hover, a tap or a hold and opens its page",
  async run(_game, ctx) {
    const got = await openExplain(ctx);
    if ("state" in got) return noExplain(check, ctx, got);
    const { index } = got.set;
    const t = await termsFor(ctx);
    const notes: Fault[] = t.terms === null ? [note("wiki.no-registry", t.file, `no registry: the game names no terms (no ${t.file}), so no word is marked or walked; its things are`, "LN473", "copy the scaffold's yard/harness/scaffold/wiki/terms.ts to yard/games/<game>/wiki/terms.ts and state each of the game's terms in it")] : [];
    const walked = walkFaults(index.ways, ["show", "wiki"], ROW);
    const census = unmarkedThings(index.frames);
    const spots = spotsOf(index.ways, ["show", "wiki"]);
    const marked = index.frames.reduce((n, f) => n + f.marks.spots.filter((s) => s.kind !== "pick").length, 0);
    const none: Fault[] = marked === 0 ? [{ code: "screen.nothing-marked", path: got.set.dir, message: `no page of the ${index.frames.length} read marks a word or a thing (data-term, data-thing): nothing on screen explains itself or reaches the wiki`, row: ROW, fix: "draw the game's words through <Words> with its terms, and mark each thing with its page (useThing, a card face's id)" }] : [];
    const faults = [...none, ...walked, ...census];
    const said = [
      walkedSaid(index.ways, ["show", "wiki"]),
      `the census read ${index.frames.length} frames: ${census.length} things with no mark`,
      `wiki file: ${index.pages.length} pages`,
      ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`]),
    ];
    return explainVerdict(check, ctx, got.set, spots.length + index.frames.length, faults, notes, said);
  },
};

export default check;
