// The course on a phone (the YARD kit, delve stage 2, 2026-12-19): its blocks a finger's size and square, a card laid
// on one drawn as its glyph in its metal's frame (the desk draws the whole card, shrunk into its cell: at a phone's
// 44 to 64 px its words stood at 4 px), its name and words a hold away (its sheet, phone/sheet.tsx), a tap lifting it as
// on the desk; and a course longer than its window scrolls along it under a finger.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, Observation } from "../../../../packages/core/src/index.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { PAN_X } from "../../../../packages/shell/src/theme/touch.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { TipProps, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { Still } from "../card.tsx";
import { cardData } from "../../mechanics/course/data.ts";
import type { Raised } from "../lifts.tsx";
import { RaisedNumber } from "../lifts.tsx";
import { Peekable } from "../peek.tsx";
import { KEY } from "../shape.tsx";
import { cardFrame } from "../skin.tsx";
import type { FightLayout } from "../table.tsx";
import { playedGame, windowGlyph } from "../table.tsx";
import { isPhone } from "./fight.tsx";
import type { Listed } from "./hand.tsx";
import { listsAttrs } from "./hand.tsx";

/**
 * An anchor's handlers that keep only the clicks landing inside it on the page. A laid card's sheet (peek.tsx) is drawn
 * in a portal but stands inside the card's anchor in React's tree, so a tap on the sheet reaches the anchor's click guard
 * first (Tip.tsx `useTip`: a press that opened its words is no tap), and the guard a hold sets is spent only by a click
 * through the anchor: the shell's window now takes the hold's release (Tip.tsx `Tips.released`). Regression (delve-merge
 * verify-r2, with the trunk's Tip.tsx from the lane's a7de2b180): after a hold on a laid card, the first tap on its
 * sheet's close shut only the words beside it, and the sheet stayed for a second tap, in both browsers.
 */
function ownClicks(tip: TipProps): TipProps {
  return {
    ...tip,
    onClickCapture: (e) => {
      if (e.currentTarget.contains(e.target as Node)) tip.onClickCapture(e);
    },
  };
}

/** A card laid on the course on a phone: its picture in its metal's frame, on `tile`: the whole of its cells (`r`), or their foot where it lies on a thing that stands. All of them take its press. */
export function PhoneLaid(props: { readonly r: Rect; readonly tile: Rect; readonly uid: number; readonly card: CardFaceView & { readonly card: string }; readonly o: Observation; readonly at: number; readonly tip: ReturnType<typeof useTip>; readonly listed: readonly Listed[]; readonly reach: number; /** A foe stops it (course.tsx `stoppedOn`). */ readonly stopped?: string | undefined; /** The number the row raises it to (lifts.tsx). */ readonly raised?: Raised | null; /** It comes too late (course.tsx `Late`): how it looks then, and its sign. */ readonly out?: { readonly look: CSSProperties; readonly sign: ReactNode }; readonly style: CSSProperties }) {
  const { r, tile } = props;
  const glyph = windowGlyph(cardData(playedGame(props.o), props.card.card));
  const g = Math.round(Math.min(tile.h, tile.w) * 0.62);
  return (
    <ActionButton actionKey={KEY.lift(props.uid)} tip={ownClicks(props.tip)} attrs={{ "data-at-once": "" }} style={{ ...at(r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, zIndex: 2, ...props.style }}>
      {/* Its chips stand over it and take no press: its own reaches over them, as an empty block's does (as asked, 2026-12-23). */}
      {props.reach > 0 && <span data-laid-reach={props.uid} aria-hidden="true" style={{ position: "absolute", left: 0, top: -props.reach, width: r.w, height: props.reach }} />}
      <span style={{ display: "block", paddingTop: tile.y - r.y }}>
      <Peekable card={props.card} uid={props.uid} o={props.o} w={tile.w} h={tile.h} frame={false}>
        <span data-laid-tile={props.uid} data-stopped={props.stopped} {...listsAttrs(props.listed)} data-card-uid={props.uid} data-card-zone={`block:${props.at}`} style={{ position: "relative", display: "grid", placeItems: "center", width: tile.w, height: tile.h, boxSizing: "border-box", borderRadius: 6, overflow: "hidden", background: "var(--card)", color: "var(--on-card)", border: "3px solid var(--card-frame)", ...cardFrame(props.card.tier), ...props.out?.look }}>
          <Still card={props.card.card} w={tile.w - 6} h={tile.h - 6} sign={<Glyph name={glyph} size={g} />} />
          {props.raised != null && <RaisedNumber raised={props.raised} w={tile.w - 6} />}
        </span>
      </Peekable>
      </span>
      {props.out !== undefined && <span style={{ position: "absolute", left: 0, top: tile.y - r.y, width: tile.w, height: tile.h, pointerEvents: "none" }}>{props.out.sign}</span>}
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

/** Which way a phone's row of marks stands from its block: from its left edge, from its right, or centred on it. */
export type MarksSide = "left" | "right" | "centre";

/**
 * How a phone's row of marks over block `at` of `len` stands against its block: the first's from the block's left edge
 * and the last's from its right, so a row wider than its block never pokes past the course's ends; any other centred.
 */
export const marksSide = (at: number, len: number): MarksSide => (at === len - 1 && at > 0 ? "right" : at === 0 && len > 1 ? "left" : "centre");

/** A row's flex anchor and its scale's origin for a side. */
export const anchorOf = (side: MarksSide): { readonly justifyContent: string; readonly transformOrigin: string } =>
  side === "right" ? { justifyContent: "flex-end", transformOrigin: "right center" } : side === "left" ? { justifyContent: "flex-start", transformOrigin: "left center" } : { justifyContent: "center", transformOrigin: "center center" };

/** A phone's row of marks as `phoneMarksScales` stands it: its scale and the side it stands from. */
type MarksRow = { readonly scale: number; readonly side: MarksSide };

/**
 * The scale of each row of marks over the course on a phone, by its block (`at`) and its width unscaled (`w`): whole
 * where it fits its block, else shrunk, never under `least` (the phone's floor for its numbers) while its drawn extent
 * (`marksSide`) stays clear of its neighbours' rows; a row the floor would stand over a neighbour's shrinks further,
 * as far as clears it, never under `floor` (a row inside its block is never the one that gives way) (delve-merge, 2026-12-20, screen.phone-fits: rows shrunk to the desk's least
 * drew their numbers at 8.65 px; at the phone's floor alone a wide row stood over the next block's). `tail`: the room
 * the course's window has after its last block, where the course ends short of it. The last block's row, too wide to
 * stand from its block's right edge clear of the row before, stands from its left edge instead, on into that room, where
 * it ends inside it at the floor or larger (example-2's last row, a fire twice and the face's take, had no room left of it and drew its numbers at 8.65 px).
 */
export function phoneMarksScales(rows: readonly { readonly at: number; readonly w: number; /** What lies on the block has its sign first in it, whose place is the block's left end (on-block.tsx), where the row fits the block. */ readonly left?: true }[], c: { readonly block: number; readonly gap: number }, len: number, least: number, floor: number, gap: number, tail = 0): ReadonlyMap<number, MarksRow> {
  const room = c.block + c.gap;
  const down = (k: number): number => Math.floor(k * 100) / 100;
  const sorted = [...rows].sort((a, b) => a.at - b.at);
  const scale = new Map(sorted.map((r) => [r.at, r.w <= room ? 1 : Math.max(least, down(room / r.w))]));
  const sides = new Map(sorted.map((r) => [r.at, r.left === true && r.w <= c.block ? "left" as const : marksSide(r.at, len)]));
  const extent = (r: { readonly at: number; readonly w: number }): { readonly l: number; readonly r: number } => {
    const x = r.at * room;
    const d = r.w * scale.get(r.at)!;
    const s = sides.get(r.at)!;
    return s === "left" ? { l: x, r: x + d } : s === "right" ? { l: x + c.block - d, r: x + c.block } : { l: x + c.block / 2 - d / 2, r: x + c.block / 2 + d / 2 };
  };
  // Twice: a row shrunk only frees room for the rows beside it.
  for (let pass = 0; pass < 2; pass++)
    sorted.forEach((row, i) => {
      const before = i > 0 ? extent(sorted[i - 1]!).r + gap : -Infinity;
      const after = i < sorted.length - 1 ? extent(sorted[i + 1]!).l - gap : Infinity;
      const e = extent(row);
      // A row inside its block stands over no other: only one wider than its block gives way.
      if (row.w <= room || (e.l >= before && e.r <= after)) return;
      const x = row.at * room;
      // Stood from its left edge it ends inside the window, at the floor or larger, or it stays as it was.
      const onward = down((c.block + tail) / row.w);
      if (sides.get(row.at) === "right" && row.at === len - 1 && tail > 0 && onward >= least) {
        sides.set(row.at, "left");
        scale.set(row.at, Math.min(1, onward));
        if (extent(row).l >= before) return;
      }
      const s = sides.get(row.at)!;
      const most = s === "left" ? after - x : s === "right" ? x + c.block - before : 2 * Math.min(x + c.block / 2 - before, after - x - c.block / 2);
      scale.set(row.at, Math.max(floor, Math.min(scale.get(row.at)!, down(most / row.w))));
    });
  return new Map(sorted.map((r) => [r.at, { scale: scale.get(r.at)!, side: sides.get(r.at)! }]));
}

/** The course's blocks and what lies on them, in a window that scrolls along where the course is longer than it. */
export function CourseWindow(props: { readonly l: FightLayout; readonly children: ReactNode }): ReactNode {
  const { l } = props;
  if (!isPhone(l) || !l.phone.scrolls) return props.children;
  const v = l.phone.courseView;
  const span = l.phone.blocks * (l.course.block + l.course.gap) + l.den.w;
  return (
    <div data-course-window="" style={{ position: "absolute", left: v.x, top: v.y, width: v.w, height: v.h, overflowX: "auto", overflowY: "hidden", touchAction: PAN_X, zIndex: 1 }}>
      <div style={{ position: "relative", left: -v.x, top: -v.y, width: v.x + span, height: v.y + v.h }}>{props.children}</div>
    </div>
  );
}
