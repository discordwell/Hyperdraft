// Nothing on a phone page is shown to a resting pointer alone (the YARD kit, DESIGN 1.1; LN4012): a phone has no
// pointer that rests, so words a hover gives are words a phone player never reads.
//
// What it reads, on every frame at every size of the phone grid in a touch context (packages/shell/gfx/phone.ts):
//
// - an element with a `title`, or an SVG `<title>`, that no anchor of words (`data-tip`) stands on, round or inside:
//   `screen.phone-title-only`;
// - a style rule live on the page whose selector needs `:hover` and that shows something hidden at rest (display,
//   visibility, opacity or content), while it hides something: `screen.phone-hover-only`, once a rule;
//
// and what the facts step's finger did (loops/phone-facts.ts): each kind of anchor of words, disabled controls among
// them, on the first frame at rest that draws it, tapped where it only opens words, held where it acts (the kinds the
// pass left untried past its most tries are named in the evidence). An anchor whose
// words did not open is `screen.phone-tip-unopened`; one that opened another's words is `screen.phone-tip-other`; one
// with no point a finger reaches is `screen.phone-tip-unreached`; one that acted when the finger lifted from a hold is
// `screen.phone-hold-acts` (holding to read words must not play the move).

import type { Check, Fault } from "../types.ts";
import { tally } from "./facts.ts";
import type { PhonePage, PhoneSet } from "./phone.ts";
import { deskOnly, noPhone, openPhone, phoneFault, phoneVerdict } from "./phone.ts";

const ROW = "LN4012";

/** The faults of one phone page: words given by a title alone, and hover rules not named before (`rules` keeps them). */
export function hoverProblems(page: Pick<PhonePage, "at" | "facts">, rules: Set<string>): Fault[] {
  const out: Fault[] = [];
  const r = page.facts.phone;
  for (const t of r.titles) out.push(phoneFault("screen.phone-title-only", page, `${t.id} gives "${t.title}" in a title, which a finger never opens`, ROW, "give it an anchor of words (data-tip, the shell's useTip) in place of the title"));
  for (const h of r.hoverRules) {
    if (rules.has(h.selector)) continue;
    rules.add(h.selector);
    out.push(phoneFault("screen.phone-hover-only", page, `the rule ${h.selector} shows ${h.shows.join(", ")} on hover alone, hiding ${h.hides} element${h.hides === 1 ? "" : "s"} at rest`, ROW, "show it on a press too (the shell's anchors of words open on a tap), or show it at rest on a phone"));
  }
  return out;
}

/** The faults of the finger's tries on the anchors of words. */
export function tipProblems(set: Pick<PhoneSet, "index">): Fault[] {
  const out: Fault[] = [];
  for (const page of set.index.tips) {
    const at = { at: `${page.frame} @phone ${page.size}` };
    for (const t of page.tries) {
      if (!t.reached) out.push(phoneFault("screen.phone-tip-unreached", at, `${t.id}: no point of the anchor of "${t.tip}" was found for a finger to press`, ROW, "draw it where a finger reaches it, with nothing over it"));
      else if (t.opened === null) out.push(phoneFault("screen.phone-tip-unopened", at, `${t.id}: a ${t.by} opened no words (its own are "${t.tip}")`, ROW, t.by === "tap" ? "let a tap open its words (the shell's anchors do, ui/Tip.tsx)" : "let a hold open its words (the shell's anchors that act do, ui/Tip.tsx)"));
      else if (t.opened !== t.tip) out.push(phoneFault("screen.phone-tip-other", at, `${t.id}: a ${t.by} opened "${t.opened}", not its own "${t.tip}"`, ROW, "give the anchor a press area of its own that no anchor inside it claims"));
      if (t.acted === true) out.push(phoneFault("screen.phone-hold-acts", at, `${t.id}: lifting a finger after a hold that opened its words played it`, ROW, "after a hold opens words, the lift that follows does not act (ui/Tip.tsx)"));
    }
  }
  return out;
}

const check: Check = {
  id: "screen.phone-no-hover-only",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "words only a resting pointer opens; the desk reads them as before" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.phone-hover-tip", "screen.phone-title-tip"],
  reads: ["facts"],
  needs: "a client whose forms include the phone: every word a hover gives is given to a finger too, by the shell's anchors of words (a tap opens them, a hold on what acts), never by a title or a hover rule alone",
  async run(_game, ctx) {
    const got = await openPhone(ctx);
    if ("state" in got) return noPhone(check, ctx, got);
    if ("desk" in got) return deskOnly(check, ctx, got);
    const faults: Fault[] = [];
    const rules = new Set<string>();
    let n = 0;
    let anchors = 0;
    for (const page of got.set.pages()) {
      n++;
      anchors += page.facts.phone.presses.filter((p) => p.tip !== null).length;
      faults.push(...hoverProblems(page, rules));
    }
    faults.push(...tipProblems(got.set));
    const tries = got.set.index.tips.reduce((k, t) => k + t.tries.length, 0);
    const untried = got.set.index.tips.flatMap((t) => t.untried);
    if (tries === 0 && anchors > 0) faults.push({ code: "screen.phone-tips-unread", path: got.set.dir, message: `the phone pages anchor words ${anchors} times and the phone read opened none of them by a finger`, row: ROW, fix: `run \`pnpm gfx --game ${ctx.gameId}\` (its facts step opens each kind of anchor by a finger)` });
    const said = [`${n} pages read for titles and hover rules`, `${tries} anchors opened by a finger on ${got.set.index.tips.length} pages, each kind of anchor drawn on a frame at rest once`, untried.length === 0 ? "no kind of anchor left untried" : `${untried.length} kinds of anchor left untried, past the pass's most tries: ${untried.slice(0, 8).join("; ")}${untried.length > 8 ? "; ..." : ""}`, ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`])];
    return phoneVerdict(check, ctx, got.set, n + tries, faults, said);
  },
};

export default check;
