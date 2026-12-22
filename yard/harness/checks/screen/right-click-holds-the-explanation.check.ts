// A right click holds an explanation until a click outside it (row LN536, the owner, 2026-12-19: "Provide
// explanations on demand (hover over, right click when in a hover menu holds a description so you can click through.").
//
// What it reads, from the facts step's explanation pass (loops/explain-facts.ts) on the frames at rest of the game's
// run, on a sample of every kind of thing and word (the pass's rule, said in its evidence: each meaning once, at most a
// few of each kind of thing):
//
// - by the mouse (packages/shell/gfx/explain.ts `rightClickHolds`, GRAMMAR rules 2 and 5): a right click on each word,
//   thing and card offered holds its explanation (`screen.hold-none`), marked held (`screen.hold-unmarked`), the
//   browser's menu kept shut there (`screen.hold-menu`) and opened where nothing is (`screen.hold-menu-taken`); it stays
//   while the mouse rests elsewhere (`screen.hold-lost-away`) and comes into it (`screen.hold-lost-in`); a click outside
//   closes it (`screen.close-left-open`) and does nothing else (`screen.close-acted`, the view and revision before and
//   after); a word in a card or a control holds the card's or the control's (`screen.hold-word-own`);
// - by the keys, once a kind of page (`keysHold`): the hold key on the focused thing holds, Tab goes in, Escape closes
//   and gives the focus back (`screen.keys-*`);
// - by a finger in Chromium and in WebKit: its explanation is held (`screen.hold-finger-unheld`), and a tap where nothing
//   is closes the chain (`screen.close-left-open`) and does nothing else (`screen.close-acted`), after a tap on a word, a
//   thing or a card offered, and on a few anchors of words with no mark (a `tip`) a way.
//
// A game none of whose words, things or cards offered was held (a tip's close holds nothing) is `screen.hold-unread`. A
// mark no frame at rest has in reach, so no way held it, is listed (`screen.mark-unwalked`, a plain finding; where it is
// in sight under a clear layer, screen.hover-tooltip-click-wiki fails it).

import type { Check, Fault } from "../types.ts";
import { tally } from "./facts.ts";
import { explainVerdict, noExplain, openExplain, spotsOf, unreachedMarks, unreachedNote, walkFaults, walkedSaid } from "./explain.ts";

const ROW = "LN536";

const check: Check = {
  id: "screen.right-click-holds-the-explanation",
  rows: [ROW],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "an explanation that will not stay held; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.hold-lets-go", "screen.close-plays"],
  reads: ["facts"],
  needs: "a client that leaves the right click, a finger's hold and the keys to the shell's anchors (no game handler of its own closes, replaces or acts on a held explanation)",
  async run(_game, ctx) {
    const got = await openExplain(ctx);
    if ("state" in got) return noExplain(check, ctx, got);
    const { index } = got.set;
    const walks = ["hold", "keys"] as const;
    const spots = spotsOf(index.ways, [...walks]);
    const faults: Fault[] = [...walkFaults(index.ways, [...walks], ROW)];
    // What is held is a mark's: a word, a thing or a card offered. A finger's tap closing an anchor of words with no mark (a
    // `tip`) is a close, and holds nothing of the game's marks. Regression (harness-words verify r2): a build that marks
    // nothing passed, its plain tooltips' closing taps counted as holds.
    if (spots.filter((s) => s.walk === "hold" && s.spot.kind !== "tip").length === 0) faults.unshift({ code: "screen.hold-unread", path: got.set.dir, message: "no word, thing or card offered was held on any frame: nothing here is known to hold", row: ROW, fix: "mark the game's words and things (data-term, data-thing) so the pass has something to hold" });
    const said = [`the sample: ${index.rule}`, walkedSaid(index.ways, [...walks]), ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`])];
    return explainVerdict(check, ctx, got.set, spots.length, faults, unreachedNote(unreachedMarks(index), got.set.dir, "held", ROW), said);
  },
};

export default check;
