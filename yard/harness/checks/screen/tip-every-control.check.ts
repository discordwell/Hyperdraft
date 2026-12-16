// A tooltip on every control (the owner, BRIEF 5.4: "Then you can hover over and it gives a slight tooltip"; the
// slice's text: "a tooltip on everything"; ask T7-tip-every-control, the second game's slice, 2026-12-11: with Work's
// tooltip removed every client test, loop and gate passed). On every recorded frame at every size, each control a player
// can press now (the facts walker's controls, less a bare `[tabindex]`, which is a tooltip's own anchor) anchors a
// tooltip that says what it does: it, an element round it, or an element inside it over its middle carries `data-tip`
// (packages/shell/src/page.ts ATTR.tip) with a title. A control under a panel or a drawer (`inert`), hidden, or drawn
// with no size is not pressable now and is not read.
//
// Read from frame facts; a page of the first game's own client (facts version 1) is counted apart, as its walker reads
// no tooltip.

import type { ControlFact } from "../../../packages/shell/gfx/facts.ts";
import type { Check, Fault } from "../types.ts";
import type { FrameFactsV2, Page } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { isV2 } from "./screen.ts";

const ROW = "B5.4-tip-every-control";

/** Whether a player can press the control now: drawn, seen, not under a panel, not a tooltip's own bare anchor. */
const pressable = (c: ControlFact): boolean => c.kind !== "focusable" && !c.inert && c.shown && c.rendered && c.box.w >= 1 && c.box.h >= 1 && c.seen !== null;

/** How a sentence names a control. */
const nameOf = (c: ControlFact): string => {
  const words = (c.said ?? c.text).trim();
  return words !== "" ? `"${words.slice(0, 30)}"` : c.aria !== null ? `"${c.aria.slice(0, 30)}"` : c.id;
};

/** What one page's controls lack, each a fault code and its sentence; and how many controls were read. */
export function tipProblems(f: FrameFactsV2): { readonly read: number; readonly problems: readonly { readonly code: string; readonly message: string }[] } {
  const out: { code: string; message: string }[] = [];
  let read = 0;
  for (const c of f.controls) {
    if (!pressable(c)) continue;
    read++;
    if (c.tip === undefined) {
      out.push({ code: "screen.tip-unread", message: "the page was read by a walker that reads no tooltip" });
      break;
    }
    if (c.tip === null) out.push({ code: "screen.tip-missing", message: `the control ${nameOf(c)} (${c.id}) anchors no tooltip: a hover on it says nothing of what it does` });
    else if (c.tip.title.trim() === "") out.push({ code: "screen.tip-empty", message: `the control ${nameOf(c)} (${c.id}) anchors a tooltip with no words` });
  }
  return { read, problems: out };
}

const FIX: Readonly<Record<string, string>> = {
  "screen.tip-missing": "give the control a tooltip that says what it does in a player's words: the shell's `useTip` spread on it, `tip` on ActionButton or UiButton, or `TipButton` (packages/shell/src/ui/Button.tsx)",
  "screen.tip-empty": "give the tooltip a title and a line that say what the control does",
  "screen.tip-unread": "run `pnpm gfx` again: the facts walker reads each control's tooltip",
};

const check: Check = {
  id: "screen.tip-every-control",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a control without its tooltip" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.tip-missing"],
  needs: "every control the page draws anchors a tooltip that says what it does (`yard/packages/shell/src/ui/Tip.tsx` `useTip`; `TipButton`, and `tip` on `ActionButton` and `UiButton`, in `yard/packages/shell/src/ui/Button.tsx`); the client template's own controls carry one each (`yard/harness/scaffold/client/`).",
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let read = 0;
    let shell = 0;
    let v1 = 0;
    const pages: Page[] = [...got.set.pages()];
    for (const page of pages) {
      const f = page.facts;
      if (!isV2(f)) {
        v1++;
        continue;
      }
      shell++;
      const t = tipProblems(f);
      read += t.read;
      for (const p of t.problems) faults.push(pageFault(p.code, page, p.message, ROW, FIX[p.code] ?? null));
    }
    if (shell > 0 && read === 0) faults.push({ code: "screen.tip-none-read", path: got.set.dir, message: `${shell} pages drawn on the shell, and not one control a player can press was read on them`, row: ROW, fix: "run `pnpm gfx` again: a page drawn on the shell has controls" });
    return gateVerdict(check.id, ctx, got.set, faults, [`${read} controls read on ${shell} pages drawn on the shell; ${v1} pages of a game's own client, whose walker reads no tooltip`]);
  },
};

export default check;
