// Clipping (DESIGN 7.4; L140, the owner 2026-12-06: "The side button to move on sometimes was clipped."). On every
// recorded frame at every size of the grid, every control stands whole inside the window and inside every frame that
// clips it. Read from frame facts, never a live page.
//
// Two kinds of control may be cut, each decided from what the trunk's facts showed (notes/harness-S2.notes.md):
//
// - A picture that only carries a hover label (`role=img`, focusable so the label can be read): a waiting figure the
//   stage stands at the scene's edge, a stamp in a card's corner. The frame cutting a picture is framing; the picture
//   moves nothing on, and its label opens inside the screen (Tip.tsx clamps a tooltip to the screen's box). It must
//   keep a part of at least POINTER by POINTER px in view so it can still be pointed at.
// - A control inside a scroller, cut by the scroller: scrolled out of view, not clipped, as long as the scroller's own
//   edge is inside the window. The facts must prove that edge: the control's part inside the window is cut by the
//   scroller, or another control in a scroller on the page shows the edge on the same side.
//
// Everything else that stands past the window's edge, or is cut by a frame outside a scroller, fails.
//
// Words are read too, where the facts carry their ink (the shell's, version 2): a run whose letters' ink stands past a
// box that clips it, above or below its lines, fails. A line box can cut the tops of capitals with nothing overflowing
// it by its own measure (scrollHeight); the walker reads the font's outlines (HG; ask T7-card-name-ink).
//
// A card's title and words, where the facts carry them (version 2): a title a line breaks inside a word but at a
// hyphen, or whose box cuts it, fails (ask T7-name-break: "EVERYB / ODY / BACK IN" on 72 px faces passed); so do rules
// text whose words stand past their box, read as drawn and not by the box's height (ask T7-names-width). The frames
// drawn with Names on are read as the others are (FactsIndex.names): a name written on a face takes its room.

import type { PhoneRead } from "../../../packages/shell/gfx/phone.ts";
import type { Box, ControlFact } from "./screen.ts";
import type { Check, Fault } from "../types.ts";
import type { FrameFacts, Page } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault, tally } from "./facts.ts";
import { isV2, screenOf } from "./screen.ts";

/**
 * How far a card's words may stand past their box, in window px: under one whole pixel. The shell's fit is made in
 * the page's design size, and a page drawn larger than that stands its words a part of a pixel past their box (the
 * third game's reward at 1920 and 2560 wide: 0.58 and 0.78 px, and none at 1440; ask T7-words-past-slack, 2026-12-12).
 * Nothing a player sees is cut under a pixel.
 */
export const WORDS_SLACK = 1;

/** The least part of a cut picture that stays in view, each way: WCAG 2.2's least pointer target (2.5.8), 24 CSS px. */
export const POINTER = 24;

/** Sub-pixel slack for a box's edge against the window's. */
const SLACK = 0.5;

type Side = "left" | "top" | "right" | "bottom";

const SIDES: readonly Side[] = ["left", "top", "right", "bottom"];

/** The sides of the window a box stands past. */
function pastSides(b: Box, w: number, h: number): Side[] {
  const out: Side[] = [];
  if (b.x < -SLACK) out.push("left");
  if (b.y < -SLACK) out.push("top");
  if (b.x + b.w > w + SLACK) out.push("right");
  if (b.y + b.h > h + SLACK) out.push("bottom");
  return out;
}

const cutByFrame = (c: ControlFact): boolean => c.clip === "ancestor" || c.clip === "both";

/**
 * Whether the facts prove that what cuts a control on one side is a frame whose edge is inside the window: some of the
 * control lies inside the window on that axis, and its seen part stops short of the window's edge (or nothing of it is
 * seen at all, so a frame hides even its part inside the window).
 */
function frameEdgeInside(c: ControlFact, side: Side, w: number, h: number): boolean {
  const b = c.box;
  const s = c.seen;
  switch (side) {
    case "bottom":
      return b.y < h - SLACK && (s === null || s.y + s.h < h - SLACK);
    case "top":
      return b.y + b.h > SLACK && (s === null || s.y > SLACK);
    case "right":
      return b.x < w - SLACK && (s === null || s.x + s.w < w - SLACK);
    case "left":
      return b.x + b.w > SLACK && (s === null || s.x > SLACK);
  }
}

const isPicture = (c: ControlFact): boolean => c.kind === "focusable" && c.role === "img" && "tip" in c.attrs && !c.disabled && !c.ariaDisabled;

const nameOf = (c: ControlFact): string => (c.text !== "" ? c.text : (c.aria ?? c.id)).replace(/\s+/g, " ").slice(0, 40);
const at = (b: Box): string => `${Math.round(b.x)},${Math.round(b.y)} to ${Math.round(b.x + b.w)},${Math.round(b.y + b.h)}`;

export type Clipped = { readonly control: string; readonly message: string; readonly code?: "screen.name-broken" | "screen.name-cut" | "screen.card-words-past" };
export type Allowed = { readonly control: string; readonly reason: "picture" | "scrolled" };

/**
 * Whether the phone walker found a control below a list's fold: a press it reads where a finger scrolls the list to it
 * (`PressFact.scrolls`: cut by a box laid out to scroll that way, and by nothing else), the same control by its name or
 * its box at rest.
 */
const foldedIn = (presses: PhoneRead["presses"], c: ControlFact): boolean =>
  presses.some((p) => p.scrolls && (p.id === c.id || (Math.abs(p.box.x - c.box.x) <= SLACK && Math.abs(p.box.y - c.box.y) <= SLACK && Math.abs(p.box.w - c.box.w) <= SLACK && Math.abs(p.box.h - c.box.h) <= SLACK)));

/**
 * What is clipped on one page, and what is cut but allowed, with the reason. `phone`: the phone walker's read, on a
 * page drawn in the phone form (phone-fits.check.ts). There every page between fights is a list a finger scrolls, so a
 * picture the scroller rule allows is scrolled to, as the phone walker reads it, before it is held to the picture rule
 * (the kit verifier's probe, round 3, 2026-12-19: a price 2 px above the bench shop's fold failed as cut by a frame);
 * but only where the walker found it below the list's fold. The facts' `scroller` says only that some box round a
 * control scrolls, so a picture a plain frame inside a list cuts is held to the picture rule, as on the desk (the kit
 * verifier, round 1 of the mend, 2026-12-20: a price cut to 2 px by such a frame passed). On the desk the picture rule
 * comes first, as it always has.
 */
export function clipping(f: FrameFacts, phone?: Pick<PhoneRead, "presses">): { readonly faults: readonly Clipped[]; readonly allowed: readonly Allowed[] } {
  const s = screenOf(f);
  const { w, h } = s.window;
  const faults: Clipped[] = [];
  const allowed: Allowed[] = [];
  const shown = s.controls.filter((c) => c.shown && c.box.w >= 1 && c.box.h >= 1);
  // The sides on which some control in a scroller proves its scroller's edge is inside the window.
  const scrollEdge = new Set<Side>();
  for (const c of shown) if (c.scroller && cutByFrame(c)) for (const side of SIDES) if (frameEdgeInside(c, side, w, h)) scrollEdge.add(side);

  // A card's title and words (version 2 facts).
  if (isV2(f))
    for (const c of f.cards) {
      if (!c.rendered || c.ghost) continue;
      const name = c.title?.words ?? c.name;
      if (c.title !== undefined && c.title.broken.length > 0) faults.push({ code: "screen.name-broken", control: `card:${c.uid}`, message: `the card name "${name}" is broken inside a word (${c.title.broken.map((w) => `"${w}"`).join(", ")}) at ${at(c.box)}` });
      if (c.title?.cut === true) faults.push({ code: "screen.name-cut", control: `card:${c.uid}`, message: `the card name "${name}" is cut by its box at ${at(c.box)}` });
      if (c.wordsPast !== undefined && c.wordsPast >= WORDS_SLACK) faults.push({ code: "screen.card-words-past", control: `card:${c.uid}`, message: `the words of "${name}" stand ${c.wordsPast} px past their box at ${at(c.box)}` });
    }
  // Ink cut (TextRun.inkCut, version 2 facts): the words, where they stand.
  for (const t of s.text) if ((t as { readonly inkCut?: true }).inkCut === true) faults.push({ control: `text:${t.text.slice(0, 30)}`, message: `the words "${t.text.replace(/\s+/g, " ").slice(0, 40)}" have their letters' ink cut by a box around them (${at(t.box)})` });
  for (const c of shown) {
    // Words cut inside the control: whole on the screen, and still not readable (the X5 check, 2026-12-08).
    if (c.labelCut === true) faults.push({ control: c.id, message: `"${nameOf(c)}" has its words cut inside it (${at(c.box)})` });
    const past = pastSides(c.box, w, h);
    const framed = cutByFrame(c);
    if (past.length === 0 && !framed) continue;
    const where = past.length > 0 ? `stands past the window's ${past.join(" and ")} edge (${at(c.box)} in ${w} by ${h})` : `is cut by a frame around it (${at(c.box)}, ${c.seen === null ? "none of it seen" : `seen ${at(c.seen)}`})`;
    // The sides the scroller rule cannot prove a scroller's edge inside the window on; null outside a scroller.
    const unproved = (c.scroller || c.gallery) && framed ? past.filter((side) => !frameEdgeInside(c, side, w, h) && !scrollEdge.has(side)) : null;
    const scrolled = unproved !== null && unproved.length === 0;
    if (isPicture(c) && !(phone !== undefined && scrolled && foldedIn(phone.presses, c))) {
      if (c.seen !== null && c.seen.w >= POINTER && c.seen.h >= POINTER) allowed.push({ control: c.id, reason: "picture" });
      else faults.push({ control: c.id, message: `the picture "${nameOf(c)}" ${where}, and less than ${POINTER} by ${POINTER} px of it is left to point at` });
      continue;
    }
    if (scrolled) {
      allowed.push({ control: c.id, reason: "scrolled" });
      continue;
    }
    if (unproved !== null) {
      faults.push({ control: c.id, message: `"${nameOf(c)}" ${where}; it is in a scroller, but nothing on the page shows the scroller ending inside the window on the ${unproved.join(" and ")}` });
      continue;
    }
    faults.push({ control: c.id, message: `"${nameOf(c)}" ${where}` });
  }
  return { faults, allowed };
}

const FIX: Readonly<Record<NonNullable<Clipped["code"]> | "screen.clipped", string>> = {
  "screen.clipped": "keep every control whole inside the window and its frames at every size of the grid",
  "screen.name-broken": "draw the card's name with the shell's Card: its last steps keep each word whole and break a word wider than the line only at a syllable, with a hyphen; else give the face more room",
  "screen.name-cut": "give the face room for its name: a wider face, or the hand laid out another way at that size",
  "screen.card-words-past": "draw the card with the shell's Card, whose fit reads its words' width as well as their height; else give the face more room",
};

const REASONS: Readonly<Record<Allowed["reason"], string>> = {
  picture: `a picture with a hover label cut by the edge it stands at (framing, not a clipped control; at least ${POINTER} by ${POINTER} px stays in view, and its label opens inside the screen)`,
  scrolled: "a control scrolled out of view inside a scroller that ends inside the window",
};

const check: Check = {
  id: "screen.clipping",
  rows: ["L140"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a control cut at an edge; the browser run holds one never reached" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.clipped-move-on", "screen.clipped-by-frame", "screen.v2-clipped-move-on", "screen.v2-label-cut", "screen.v2-ink-cut", "screen.v2-name-broken", "screen.v2-card-words-past"],
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    const allowed: { readonly page: Page; readonly a: Allowed }[] = [];
    let named = 0;
    for (const [page, names] of [...[...got.set.pages()].map((p) => [p, false] as const), ...[...got.set.namesPages()].map((p) => [p, true] as const)]) {
      if (names) named++;
      const r = clipping(page.facts);
      for (const x of r.faults) faults.push(pageFault(x.code ?? "screen.clipped", names ? { ...page, at: `${page.at} (Names on)` } : page, x.message, "L140", FIX[x.code ?? "screen.clipped"]));
      for (const a of r.allowed) allowed.push({ page, a });
    }
    const said = (Object.keys(REASONS) as Allowed["reason"][]).flatMap((reason) => {
      const of = allowed.filter((x) => x.a.reason === reason);
      if (of.length === 0) return [];
      return [`allowed on ${new Set(of.map((x) => x.page.at)).size} pages: ${REASONS[reason]}: ${tally(of.map((x) => x.a.control.replace(/\d+/g, "#").slice(0, 40)))}`];
    });
    return gateVerdict(check.id, ctx, got.set, faults, [`${named} pages drawn with Names on read too`, ...said]);
  },
};

export default check;
