// The run page on a phone held sideways (the YARD kit, last-train-phone, 2026-12-19; on the branching map since
// 2026-12-21): the act's chart as the desk draws it (sheet/Sheet.tsx), all of the page under the bar, so a route can be
// planned to its end (BRIEF 5.27). Every stop is a tap's size at least; a stop open now goes there on a tap, a stop ahead
// is marked on the way planned, and each says what it is on a hold.
//
// Her whole train stands in the bar's middle, where it has the room. What the stop stood on offers stands on the board
// beside her, as on the desk; what she owes is a chip at the sheet's foot that a tap opens. A Berth's cards stand in a
// column at the right that scrolls by finger, while it asks for one.

import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { PAN_Y } from "../../../../packages/shell/src/theme/touch.ts";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { useOpenedByPress } from "../../../../packages/shell/src/ui/click.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useTextPx } from "../../../../packages/shell/src/ui/text-px.ts";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import type { BerthItem } from "../chart.tsx";
import { BerthAnother, BerthCards, BerthHead, BerthPicked, BerthTrain, CAB_WALL, OWES_SAID, Owes, berthTitle, mapOf, runParts, sheetOf } from "../chart.tsx";
import { useOpens } from "../going.ts";
import { BILL } from "../road.tsx";
import type { Model } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import { Sheet } from "../sheet/Sheet.tsx";
import { INK } from "../skin.tsx";
import { Standing } from "../staged.tsx";
import { picturesOver } from "../pages.tsx";
import { asTextTo } from "../text.ts";
import { PHONE_FACE } from "./pages.tsx";
import { BAR_H, FOOT, GAP, SIDE, TAP } from "./rect.tsx";

/** The column at the chart's right while a Berth asks for a card: a card's least face and a hair. */
export const COLUMN_W = PHONE_FACE.w + 2;

/** The run page's parts on a phone: the chart's sheet, all of the page under the bar, and the Berth's column beside it. */
function phoneRunLayout(size: Size, column: boolean): { readonly sheet: Rect; readonly column: Rect | null } {
  const h = size.h - BAR_H;
  const col: Rect | null = column ? { x: size.w - SIDE - COLUMN_W, y: BAR_H + GAP, w: COLUMN_W, h: h - GAP - FOOT } : null;
  return { sheet: { x: 0, y: BAR_H, w: col === null ? size.w : col.x - GAP, h }, column: col };
}

/** The run page's body on a phone; `drink`: what one just taken healed. */
export function PhoneRunBody(props: { readonly model: Model; readonly size: Size; readonly drink?: number }) {
  const m = props.model;
  const chart = useRef<HTMLDivElement>(null);
  // The second of two quick taps on what was taken before it marks no way on it. Regression (by finger, 2026-12-23).
  useOpenedByPress();
  useOpens(chart, m, "no strip", picturesOver(m).length > 0);
  const tx = useTextPx();
  const o = pageObs(m)?.inner;
  if (o === undefined) return null;
  const map = mapOf(o);
  const parts = runParts(m);
  const L = phoneRunLayout(props.size, parts.berth.length > 0);
  return (
    <div ref={chart} data-part="chart" style={{ position: "absolute", inset: 0 }}>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: BAR_H, bottom: 0, background: CAB_WALL }} />
      {map !== null && (
        <div data-region="chart" style={at(L.sheet)}>
          <Sheet {...sheetOf(m, o, map, parts, props.drink ?? null, true, tx)} w={L.sheet.w} h={L.sheet.h} foot={() => <PhoneOwes owes={map.owes ?? []} />} />
        </div>
      )}
      {L.column !== null && (
        <div data-region="stop-offers" style={{ ...at(L.column), overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", touchAction: PAN_Y }}>
          <BerthPick berth={parts.berth} o={o} />
        </div>
      )}
    </div>
  );
}

/** What the run owes: a chip at the sheet's foot, under whoever waits, a tap opens over the chart, and another shuts. */
export function PhoneOwes(props: { readonly owes: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const { owes } = props;
  if (owes.length === 0) return null;
  const bill = owes.some((x) => x.includes("bill of sale"));
  const paper: CSSProperties = { background: INK.bone, color: INK.plum, border: `2px solid ${INK.plum}`, borderRadius: 6, minWidth: 0, textTransform: "none" };
  return (
    <>
      {open && (
        <TipButton words={OWES_SAID} data-region="owes" aria-label="Shut what you owe" onClick={() => setOpen(false)} style={{ ...paper, position: "absolute", left: 0, bottom: TAP + GAP, width: 330, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 5, padding: "6px 10px", textAlign: "left", fontFamily: "var(--font-body)", letterSpacing: 0, zIndex: 1 }}>
          {owes.map((x) => (
            <Owes key={x} said={x} />
          ))}
        </TipButton>
      )}
      <TipButton words={OWES_SAID} data-control="chart-owes" data-owed={owes.join("\n")} aria-expanded={open} onClick={() => setOpen(!open)} style={{ ...paper, minHeight: TAP, padding: "0 12px", fontSize: asText(14), alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 5 }}>
        {bill && <Standing art={BILL} h={20} style={{ flex: "none" }} />}
        OWED
      </TipButton>
    </>
  );
}

/** A control of the column: a tap tall, the column wide, its words on one line. */
const COLUMN_BUTTON: CSSProperties = { width: "100%", boxSizing: "border-box", minWidth: 0, minHeight: TAP + 4, padding: "4px 8px", justifyContent: "center", fontSize: asTextTo(14, 16), lineHeight: 1.2, flex: "none" };

/** The Berth's choice in the column: its heading, and each card it can take, whole, one under another; then the carriages the one picked may ride, over it. */
function BerthPick(props: { readonly berth: readonly BerthItem[]; readonly o: Observation }) {
  // Larger words have the column's whole width: beside the picture, which the bar has too, they took five lines and left the card's under the window's foot.
  const larger = useTextPx()(1) > 1;
  return (
    <div data-region="berth" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: GAP, flex: "none" }}>
      <BerthHead berth={props.berth} o={props.o} bare={larger} style={{ height: "auto", minHeight: TAP, minWidth: TAP }}>
        <span style={{ fontSize: asText(13), whiteSpace: "normal", lineHeight: 1.2 }}>
          <Words text={berthTitle(props.berth, props.o)} />
        </span>
      </BerthHead>
      <div data-zone="berth" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: GAP }}>
        <BerthTrain berth={props.berth} o={props.o} wrap />
        <BerthAnother berth={props.berth} style={COLUMN_BUTTON} />
        <BerthPicked berth={props.berth} o={props.o} w={PHONE_FACE.w} h={PHONE_FACE.h} />
        <BerthCards berth={props.berth} o={props.o} w={PHONE_FACE.w} h={PHONE_FACE.h} />
      </div>
    </div>
  );
}
