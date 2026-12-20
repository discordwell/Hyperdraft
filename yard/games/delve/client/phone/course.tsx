// The course on a phone (the YARD kit, delve stage 2, 2026-12-19): its blocks a finger's size and square, a card laid
// on one drawn as its glyph in its metal's frame (the desk draws the whole card, shrunk into its cell: at a phone's
// 44 to 64 px its words stood at 4 px), its name and words a hold away (its sheet, phone/sheet.tsx), a tap lifting it as
// on the desk; and a course longer than its window scrolls along it under a finger.

import type { ReactNode } from "react";
import type { CardFaceView, Observation } from "../../../../packages/core/src/index.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { Peekable } from "../peek.tsx";
import { KEY } from "../shape.tsx";
import { cardFrame } from "../skin.tsx";
import type { FightLayout } from "../table.tsx";
import { playedGame, windowGlyph } from "../table.tsx";
import { isPhone } from "./fight.tsx";
import type { Listed } from "./hand.tsx";
import { listsAttrs } from "./hand.tsx";

/** A card laid on the course on a phone: its glyph in its metal's frame, the whole of its cells. */
export function PhoneLaid(props: { readonly r: Rect; readonly uid: number; readonly card: CardFaceView & { readonly card: string }; readonly o: Observation; readonly at: number; readonly tip: ReturnType<typeof useTip>; readonly listed: readonly Listed[] }) {
  const { r } = props;
  const glyph = windowGlyph(cardData(playedGame(props.o), props.card.card));
  const g = Math.round(Math.min(r.h, r.w) * 0.62);
  return (
    <ActionButton actionKey={KEY.lift(props.uid)} tip={props.tip} style={{ ...at(r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, zIndex: 2 }}>
      <Peekable card={props.card} uid={props.uid} o={props.o} w={r.w} h={r.h} frame={false}>
        <span data-laid-tile={props.uid} {...listsAttrs(props.listed)} data-card-uid={props.uid} data-card-zone={`block:${props.at}`} style={{ display: "grid", placeItems: "center", width: r.w, height: r.h, boxSizing: "border-box", borderRadius: 6, background: "var(--card)", color: "var(--on-card)", border: "3px solid var(--card-frame)", ...cardFrame(props.card.tier) }}>
          <Glyph name={glyph} size={g} />
        </span>
      </Peekable>
    </ActionButton>
  );
}

/**
 * The marks over a phone's blocks and the seam's chip on its block take no press (the block under them reaches over their
 * row and lists them), so their chips give back the shell's press room round them (PlateParts.tsx `chipRoom`, a tap's size): with it, a row of marks
 * stood wider than the block it was scaled for and poked past the course's last block, out of its reach, and a chip
 * named under it stood a tap tall over the foes' plates (delve-merge, 2026-12-20; the second touch player at 844 and 750).
 */
export const PHONE_MARKS_CSS = '[data-marks-at] [role="img"], [data-seam-row] [role="img"] { min-width: auto !important; min-height: auto !important; margin-top: 0 !important; margin-bottom: 0 !important; }';

/**
 * How a phone's row of marks over block `at` of `len` stands against its block: the first's from the block's left edge
 * and the last's from its right, so a row wider than its block never pokes past the course's ends; any other centred.
 */
export function marksAnchor(at: number, len: number): { readonly justifyContent: string; readonly transformOrigin: string } {
  return at === len - 1 && at > 0 ? { justifyContent: "flex-end", transformOrigin: "right center" } : at === 0 && len > 1 ? { justifyContent: "flex-start", transformOrigin: "left center" } : { justifyContent: "center", transformOrigin: "center center" };
}

/** The course's blocks and what lies on them, in a window that scrolls along where the course is longer than it. */
export function CourseWindow(props: { readonly l: FightLayout; readonly children: ReactNode }): ReactNode {
  const { l } = props;
  if (!isPhone(l) || !l.phone.scrolls) return props.children;
  const v = l.phone.courseView;
  const span = l.phone.blocks * (l.course.block + l.course.gap) - l.course.gap;
  return (
    <div data-course-window="" style={{ position: "absolute", left: v.x, top: v.y, width: v.w, height: v.h, overflowX: "auto", overflowY: "hidden", touchAction: "pan-x", zIndex: 1 }}>
      <div style={{ position: "relative", left: -v.x, top: -v.y, width: v.x + span, height: v.y + v.h }}>{props.children}</div>
    </div>
  );
}
