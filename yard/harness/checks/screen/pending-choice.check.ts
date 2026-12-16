// A pending choice, first with no reader (DESIGN 7.4; L100, the owner 2026-12-06: "when I play two cards why does my
// turn end? ... One energy cost and then my turn is over."). On every recorded frame at every size:
//
// - During a pending choice every card in reach is drawn and nothing stands over it (the scry tray once covered the
//   first game's hand; on a shell page the cards in the zones its game names, `facts().reach`), and the choice's panel
//   is on screen, so the turn does not look over.
// - No control changes state without a visible cause: a disabled control that moves the game on or takes an action
//   has the pending choice's panel on screen in the same frame, or a cause it is described by that is drawn there. A
//   tooltip is not on screen: it shows only when pointed at.
//
// A disabled control that neither moves the game on nor acts (undo with nothing to undo, a reset with nothing to
// reset, a closed place) blocks no way forward. It is listed with what its tooltip says and does not fail; the trunk's
// facts showed undo so on 1590 pages (notes/harness-S2.notes.md). The first-look reader's half is screen.first-look.

import type { Check, Fault } from "../types.ts";
import type { FrameFacts } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault, tally } from "./facts.ts";
import type { ControlFact, Screen } from "./screen.ts";
import { screenOf } from "./screen.ts";

/** Whether a control moves the game on or takes an action of the game, as the client marks them. */
export const movesOn = (c: ControlFact): boolean => c.moveOn !== null || "action-key" in c.attrs;

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** The words drawn at rest on the page, tooltips left out. */
const drawn = (f: Screen): string => squash(f.text.filter((t) => t.kind !== "tooltip").map((t) => t.text).join(" "));

/** What on the screen says why a disabled control is disabled, or null. A `hover:` line is not on the screen. */
export function visibleCause(c: ControlFact, f: Screen): string | null {
  for (const line of c.why ?? []) {
    if (line.startsWith("prompt: ")) return line;
    if (line.startsWith("described: ")) {
      const words = squash(line.slice("described: ".length));
      if (words !== "" && drawn(f).includes(words.slice(0, 30))) return line;
    }
  }
  return null;
}

const label = (c: ControlFact): string => squash(c.text !== "" ? c.text : (c.aria ?? c.id)).slice(0, 40);

export type ChoiceFault = { readonly code: string; readonly message: string };

/** What one page shows wrong, and the disabled controls it lists without failing. */
export function pendingChoice(facts: FrameFacts): { readonly faults: readonly ChoiceFault[]; readonly listed: readonly string[] } {
  const f = screenOf(facts);
  const faults: ChoiceFault[] = [];
  const listed: string[] = [];
  const choice = f.pending;
  if (choice !== null && f.fight) {
    for (const p of f.reachProblems) faults.push({ code: "screen.hand-covered", message: p });
    for (const card of f.reach) {
      const fact = card.drawn;
      const over = (fact?.coveredBy ?? []).filter((h) => !h.veil);
      // The reach verdict reads the card's left edge, as the first game's live check does; its middle is read here too.
      if (fact !== null && fact.rendered && fact.edge.own && over.length > 0)
        faults.push({ code: "screen.hand-covered", message: `${card.noun} ${card.name} is covered during the ${choice} choice (by ${over.map((h) => `<${h.tag}${h.region === null ? "" : ` in ${h.region}`}>`).join(", ")})` });
    }
    if (!f.text.some((t) => t.kind === "prompt" && t.over === null && t.tokens.length > 0))
      faults.push({ code: "screen.choice-unseen", message: `the ${choice} choice is pending and no prompt for it is drawn: the turn looks over` });
  }
  for (const c of f.controls) {
    if (!(c.disabled || c.ariaDisabled) || !c.shown) continue;
    const hover = (c.why ?? []).filter((l) => l.startsWith("hover: ")).map((l) => l.slice(7));
    if (!movesOn(c)) {
      listed.push(`${label(c)}${hover.length > 0 ? ` (${hover[0]})` : ""}`);
      continue;
    }
    if (visibleCause(c, f) !== null) continue;
    faults.push({ code: "screen.no-visible-cause", message: `"${label(c)}" is disabled and nothing on the screen says why${hover.length > 0 ? `; only its tooltip does: "${hover.join(" / ")}"` : ""}` });
  }
  return { faults, listed };
}

const FIX: Readonly<Record<string, string>> = {
  "screen.hand-covered": "draw the choice's panel beside the hand, never over it",
  "screen.choice-unseen": "draw the pending choice's panel and prompt on the fight screen",
  "screen.no-visible-cause": "draw why the control is disabled beside it in the same frame (the choice's panel, or the cost it lacks)",
};

const check: Check = {
  id: "screen.pending-choice",
  rows: ["L100"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a choice's prompt or cause unseen; it is pressed" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.hand-covered", "screen.no-visible-cause", "screen.choice-panel-hidden", "screen.v2-cards-covered"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    const listed: string[] = [];
    let choices = 0;
    for (const page of got.set.pages()) {
      if (screenOf(page.facts).pending !== null) choices++;
      const r = pendingChoice(page.facts);
      for (const x of r.faults) faults.push(pageFault(x.code, page, x.message, "L100", FIX[x.code] ?? null));
      listed.push(...r.listed);
    }
    const said = [`${choices} pages with a pending choice`, ...(listed.length > 0 ? [`disabled and listed, not failed (they move nothing on): ${tally(listed)}`] : [])];
    return gateVerdict(check.id, ctx, got.set, faults, said);
  },
};

export default check;
