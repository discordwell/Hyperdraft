// The frame's dress keeps every control's plain meaning and the fight its reading (ask T6-video-bar; the third game's
// screen dressed as a video its hero hosts, LN17, LN18, LN24 and LN26: "never a cost to reading the fight: every control
// still says what it does"; L61, the controls a player touches most keep their plain meaning). A game may dress its
// pages as loudly as it likes (packages/shell/src/game.ts `BarDress`, `Caption`, `Frame`); on every recorded frame at
// every size this check stops what dress must never do:
//
// - **a fake control**: a dress part (`data-dress`) that is a control or holds one, or that would pass for one: the
//   pointer turns to a hand over it, or it is drawn in a control's own fill and frame;
// - **a dress word the counter skips**: a dress part's words filed as anything but the screen's, so the words at rest
//   do not count them;
// - **a fight harder to read**: a line said over the stage (`data-caption`) that covers an intent, a status, a plate, a
//   card or a control, or holds more than CAPTION_WORDS words (the first game's line bubble's);
// - **a control whose meaning is lost**: on a fight at rest, an enabled control that moves the fight on (the turn's
//   end) with no words of its own a player reads, its meaning left to its picture.
//
// Read from frame facts; a page of the first game's own client (facts version 1) has no frame and is counted apart.

import { CAPTION_WORDS } from "../../../packages/shell/src/page.ts";
import type { Check, Fault } from "../types.ts";
import type { FrameFacts, Page } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { isV2 } from "./screen.ts";

const ROW = "L61-dress";

/** What one page's dress, captions and fight controls fail, each a fault code and its sentence. */
export function dressProblems(f: FrameFacts): readonly { readonly code: string; readonly message: string }[] {
  if (!isV2(f)) return [];
  const out: { code: string; message: string }[] = [];
  const name = (part: string, words: string) => `the dress ${part}${words === "" ? "" : ` "${words.slice(0, 40)}"`}`;
  for (const d of f.dress ?? []) {
    if (!d.shown) continue;
    if (d.pressable.length > 0) out.push({ code: "screen.dress-pressable", message: `${name(d.part, d.words)} would pass for something to press: ${d.pressable.join("; ")}` });
    const skipped = d.kinds.filter((k) => k !== "screen");
    if (skipped.length > 0) out.push({ code: "screen.dress-uncounted", message: `${name(d.part, d.words)} files its words as ${skipped.join(", ")}, which the words at rest do not count` });
  }
  if (f.page.over === null)
    for (const c of f.captions ?? []) {
      if (c.over.length > 0) out.push({ code: "screen.caption-over", message: `the line "${c.words.slice(0, 40)}" said over the stage covers ${c.over.join(", ")}` });
      if (c.tokens > CAPTION_WORDS) out.push({ code: "screen.caption-long", message: `the line "${c.words.slice(0, 40)}" said over the stage holds ${c.tokens} words, over ${CAPTION_WORDS}` });
    }
  if (f.page.kind === "fight" && f.page.over === null)
    for (const c of f.controls) {
      if (c.moveOn === null || c.disabled || c.ariaDisabled || c.inert || !c.shown || !c.rendered || c.box.w < 1) continue;
      if (!/\p{L}/u.test(c.said ?? c.text)) out.push({ code: "screen.unsaid-control", message: `the control ${c.id} moves the fight on and shows no words of its own: its meaning is left to its picture` });
    }
  return out;
}

const FIX: Readonly<Record<string, string>> = {
  "screen.dress-pressable": "draw dress with the shell's parts (RunBar's dress, DressMark, Progress): a picture or a mark, never a button or a control's fill and frame; a dress item says more in its own tooltip (DressItem.tip)",
  "screen.dress-uncounted": "leave a dress word as the screen's own words: they count toward the words at rest",
  "screen.caption-over": "stand the line where the fight shows nothing: clear of every intent, status, plate, card and control",
  "screen.caption-long": `say it in ${CAPTION_WORDS} words at most`,
  "screen.unsaid-control": "draw the control as the game likes, with its plain words on it (End turn)",
};

const check: Check = {
  id: "screen.dress",
  rows: [ROW],
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a dressed control's meaning; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.dress-pressable", "screen.dress-uncounted", "screen.caption-over", "screen.unsaid-end-turn"],
  needs:
    "a dressed screen dresses its pages with the shell's parts (`yard/packages/shell/src/game.ts` `BarDress`, `Caption`, `Frame`), declared in the client's copy of `yard/harness/scaffold/client/dress.tsx` (the worked example: `yard/games/stub-frame/client/index.tsx`): dress is never a control nor drawn as one, its words count at rest, a caption stands clear of the fight's parts in at most twelve words, and the control that ends the turn shows its plain words.",
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let dress = 0;
    let captions = 0;
    let v1 = 0;
    const pages: Page[] = [...got.set.pages()];
    for (const page of pages) {
      const f = page.facts;
      if (!isV2(f)) {
        v1++;
        continue;
      }
      dress += (f.dress ?? []).length;
      captions += (f.captions ?? []).length;
      for (const p of dressProblems(f)) faults.push(pageFault(p.code, page, p.message, ROW, FIX[p.code] ?? null));
    }
    return gateVerdict(check.id, ctx, got.set, faults, [`${pages.length - v1} pages drawn on the shell: ${dress} dress parts and ${captions} lines said over a stage read; ${v1} pages of a game's own client, which has no frame`]);
  },
};

export default check;
