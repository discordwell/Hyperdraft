// The fight's band on a phone (the YARD kit, last-train-phone, 2026-12-19), in the rects phone/fight.tsx computes, and how
// the shell's hand (ui/hand/Hand.tsx) looks on one: a row of name tabs, and the card read or picked up in a sheet over the
// bar (its face and its whole words) that leaves its places live under it.

import type { CSSProperties, ReactNode } from "react";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { ActionKey, Rect } from "../../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { CardOf, CardPage } from "../../../../packages/shell/src/ui/card/page.tsx";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import type { CardState } from "../../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import type { HandCard as Held } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { WHERE_IT_GOES } from "../../../../packages/shell/src/ui/hand/words.ts";
import { IDLE_LINE } from "../words.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import type { ComesRow } from "../ahead.tsx";
import { ComesTable, comesFit } from "../ahead.tsx";
import type { NotchFace } from "../lever.tsx";
import { CONTROL, VALUE, ZONE, faceOf } from "../shape.tsx";
import { Standing } from "../staged.tsx";
import { BILL_IS_ON } from "../marks.tsx";
import type { HandCard } from "../table.tsx";
import type { PhoneTrainLayout } from "./fight.tsx";
import { SHEET_TITLE_PX, TAB_BORDER, TAB_COST, TAB_GAP, TAB_MARK, TAB_PAD, phoneCardSheet, sheetHolds, sheetRoom, tabMarks } from "./fight.tsx";
import { BAR_H, TAP, TEXT_LEAST, lineH } from "./rect.tsx";

// ---- the hand: a row of name tabs ------------------------------------------------------------------------------------

/** The ghost a slid tab carries: a small card standing over the finger, so the finger hides none of it. */
export const TAB_GHOST = { w: 88, h: 128 } as const;

/** The tabs' places as the hand's row takes them. */
export const tabSpots = (slots: readonly Rect[]): readonly HandSpot[] => slots.map((r) => ({ ...r, narrow: true, inSight: r.w }));

/**
 * A hand card's tab: its cost in a disc, its name, whole, and what it gives under it where there is room. The disc is the boiler gauge's face with its figures (bone
 * and plum: what a card costs is the gauge's energy). Regression (last-train-phone verify r1, zoom.mjs): the cost was
 * bone on the gauge's bone face, and no cost could be read on a phone, neither on a tab nor on the sheet.
 */
export function Tab(props: CardState & { readonly card: Held; readonly spot: HandSpot; readonly px: number; readonly lines: number }) {
  const { card, up } = props;
  const { face } = card;
  const asked = card.answer !== undefined;
  const name = `${face.title}${face.upgraded ? "+" : ""}`;
  // A sign of its own or a bill beside its name leaves the tab no room for more.
  const gives = face.also !== undefined || face.pinned !== undefined ? [] : tabMarks(face.marks ?? [], name, props.spot, props.px);
  const style: CSSProperties = {
    width: props.spot.w,
    height: props.spot.h,
    boxSizing: "border-box",
    padding: `0 ${TAB_PAD}px`,
    borderRadius: 6,
    border: `${TAB_BORDER}px solid ${up ? "var(--game-ring)" : "var(--line)"}`,
    background: up ? "var(--game-ring)" : "var(--plate)",
    color: up ? "var(--ink)" : "var(--on-plate)",
    opacity: props.playable ? 1 : asked ? 0.55 : 0.62,
    transform: up ? "translateY(-4px)" : undefined,
    transition: "transform var(--t-fast)",
    display: "flex",
    alignItems: "center",
    gap: TAB_GAP,
    textTransform: "none",
    overflow: "hidden",
  };
  return (
    <span data-card-uid={face.uid} data-card-zone={ZONE.hand} data-tab="" data-selected={up ? "true" : undefined} {...(card.says == null ? {} : saysAttrs(card.says))} style={style}>
      <span aria-hidden="true" className="display" style={{ flex: "none", width: TAB_COST, height: TAB_COST, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 12, lineHeight: 1, background: "var(--game-gauge)", color: "var(--game-needle)", border: "1px solid var(--line)", position: "relative" }}>
        {face.cost ?? ""}
        {!props.playable && !asked && face.cost !== null && (
          <svg data-cant-play="" aria-hidden="true" width={TAB_COST} height={TAB_COST} viewBox="0 0 24 24" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <line x1={3} y1={21} x2={21} y2={3} style={{ stroke: "var(--game-devil)", strokeWidth: 3.5, strokeLinecap: "round" }} />
          </svg>
        )}
      </span>
      {face.also !== undefined && (
        <span className="display" data-card-also="" style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 2, fontSize: 13, lineHeight: 1 }}>
          {face.also.glyph !== undefined && <Glyph name={face.also.glyph} size={12} />}
          {face.also.text}
        </span>
      )}
      {face.pinned !== undefined && (
        <span data-bill="" role="img" aria-label={BILL_IS_ON} style={{ display: "inline-flex", flex: "none" }}>
          <Standing art={face.pinned} h={TAB_COST} />
        </span>
      )}
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "stretch" }}>
        <span className="display" style={{ fontSize: props.px, lineHeight: `${lineH(props.px)}px`, textAlign: "left", textTransform: "uppercase", display: "-webkit-box", WebkitLineClamp: props.lines, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "normal", wordBreak: "normal", hyphens: "none" }}>
          {name}
        </span>
        {gives.length > 0 && (
          <span aria-hidden="true" data-tab-gives="" className="display" style={{ display: "flex", alignItems: "center", gap: TAB_MARK.gap, height: TAB_MARK.h, fontSize: TAB_MARK.px, lineHeight: 1, whiteSpace: "nowrap" }}>
            {gives.map((m, i) => (
              <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                {m.glyph !== undefined && <Glyph name={m.glyph} size={TAB_MARK.icon} />}
                {m.text}
              </span>
            ))}
          </span>
        )}
      </span>
      <CardOf face={face} />
    </span>
  );
}

// ---- a card's sheet ----------------------------------------------------------------------------------------------------

/** The sheet's close mark's words. */
export const SHEET_CLOSE = { title: "Close", line: "Put the card back in your hand." } as const;

/**
 * A card's sheet at the top of `room` (the fight's `phone.sheet`), as low as its words let it be: its picture with its cost, its name and its whole words at 12 px
 * or more beside it, and at the top right, where a right thumb reaches, the way to its wiki page and the close mark.
 * Picked up (`held`), it says what to do next, and the card's places are ringed under the sheet; shown only, it says why
 * it can go nowhere now (`why`, the words its hover says: wiki.tsx `refusal`). Regression (the wiki's check, 2026-12-22): it said "can't go
 * anywhere now" and not what the card lacked. UNDO stands in it, for it covers the bar's. Regression (played, 2026-12-22):
 * with a card picked up, the last play could not be taken back.
 */
export function PhoneSheet(props: { readonly room: Rect; readonly card: HandCard; readonly held: boolean; readonly idle: boolean; readonly why: string | null; readonly close: () => void }) {
  const closeTip = useTip(SHEET_CLOSE);
  const { card } = props;
  const label = cardLabel(card);
  // A picked card says what to do next (LN4015); one only read, why it can go nowhere now, the name beginning the sentence
  // ("Brace costs 1 energy, and you have none left.").
  const next = WHERE_IT_GOES[useInputKind()];
  const says = props.held ? (props.idle ? IDLE_LINE : next) : (props.why ?? "").replace(`${label} `, "");
  const title = says === "" || props.held ? label : `${label} ${says}`;
  const s = phoneCardSheet(sheetRoom(props.room, title, card.text));
  const px = sheetHolds(s.words, title, card.text) ?? 12;
  const rel = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x - s.box.x, top: r.y - s.box.y, width: r.w, height: r.h });
  return (
    <div
      data-region="sheet"
      data-sheet-of={String(card.uid)}
      role="dialog"
      aria-label={label}
      onContextMenu={(e) => e.preventDefault()}
      style={{ ...at(s.box), zIndex: "calc(var(--z-dialog) + 1)", background: "var(--game-band)", borderBottom: "var(--stroke-hair) solid var(--line)", ...(s.box.x > 0 ? { borderLeft: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: 8 } : {}), color: "var(--paper)", touchAction: "manipulation" }}
    >
      <div data-sheet-face="" aria-hidden="true" style={{ ...rel(s.face), borderRadius: 6, overflow: "hidden", border: "2px solid var(--line)", boxSizing: "border-box", background: "var(--plate)" }}>
        <Art artKey={`card/${String(card.card)}`} w={s.face.w} h={s.face.h} fit="cover" alt="" />
        {card.cost !== null && (
          <span className="display" style={{ position: "absolute", left: 3, top: 3, width: 20, height: 20, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 13, lineHeight: 1, background: "var(--game-gauge)", color: "var(--game-needle)", border: "1px solid var(--line)" }}>
            {card.cost}
          </span>
        )}
      </div>
      <div data-sheet-words="" style={{ ...rel(s.words), overflowY: "auto", overscrollBehavior: "contain" }}>
        <div className="display" style={{ fontSize: SHEET_TITLE_PX, lineHeight: 1.2 }}>
          {label}
          {says !== "" && (
            <span data-sheet-why={props.held ? undefined : ""} style={{ fontSize: TEXT_LEAST, opacity: 0.8, fontFamily: "var(--font-body)", textTransform: "none" }}>
              {` ${says}`}
            </span>
          )}
        </div>
        {/* The card's own words as its face says them, each keyword's meaning a tap away (LN496: no tooltip lost). */}
        <div data-sheet-line="" data-words="rules" style={{ fontSize: px, lineHeight: 1.32 }}>
          <RulesText text={card.text} size={px} tips />
        </div>
      </div>
      <button type="button" {...closeTip} data-control="sheet-close" aria-label={SHEET_CLOSE.title} onClick={props.close} style={{ ...rel(s.close), minWidth: TAP, minHeight: TAP, padding: 0, display: "grid", placeItems: "center", fontSize: 22, lineHeight: 1 }}>
        ×
      </button>
      <CardPage face={faceOf(card)} style={rel(s.page)} />
      <UndoButton style={{ ...rel(s.undo), minWidth: TAP, minHeight: TAP, padding: 0 }} />
    </div>
  );
}

// ---- the band's controls ---------------------------------------------------------------------------------------------

/**
 * The turn's working on a phone (the desk's DETAILS): what comes at Daisy, hit by hit, in the room a card's sheet takes,
 * over the bar and the cards' row; what each carriage does stands on the carriages under it.
 */
export function PhoneDetails(props: { readonly room: Rect; readonly rows: readonly ComesRow[]; readonly close: () => void }) {
  const tip = useTip({ title: "Hide the details", line: "Back to the train." });
  const rows = comesFit(props.rows);
  // One column of three rows, or two.
  const cols = rows.length <= 3 ? [rows] : [rows.slice(0, 3), rows.slice(3)];
  return (
    <div data-region="comes" role="dialog" aria-label="What comes at Daisy this turn" style={{ ...at(props.room), boxSizing: "border-box", zIndex: "calc(var(--z-dialog) + 1)", background: "var(--game-band)", borderBottom: "var(--stroke-hair) solid var(--line)", borderLeft: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: 8, color: "var(--paper)", padding: "4px 8px 4px 12px", display: "flex", alignItems: "flex-start", gap: 20 }}>
      {rows.length === 0 ? <span style={{ alignSelf: "center", fontSize: 14 }}>Nothing comes at Daisy this turn.</span> : cols.map((col, i) => <ComesTable key={i} rows={col} least={70} row={Math.floor((props.room.h - 8) / 4)} px={13} />)}
      <button type="button" {...tip} data-control="details-close" aria-label="Hide the details" onClick={props.close} style={{ marginLeft: "auto", flex: "none", minWidth: TAP, minHeight: TAP, padding: 0, display: "grid", placeItems: "center", fontSize: 22, lineHeight: 1 }}>
        ×
      </button>
    </div>
  );
}

/**
 * What a notch does, while a finger is held on it: over the bar, a strip as wide as the phone, clear of every carriage,
 * plate and intent, which show that notch's turn meanwhile.
 */
export function PhoneNotch(props: { readonly face: NotchFace }) {
  const { face: f } = props;
  return (
    <div data-region="notch" data-words="line" role="status" style={{ position: "absolute", left: 0, right: 0, top: 0, minHeight: BAR_H, boxSizing: "border-box", zIndex: "calc(var(--z-dialog) + 1)", background: "var(--paper)", color: "var(--on-paper)", borderBottom: "2px solid var(--game-ink-plum)", padding: "4px 12px 5px", fontSize: 12.5, lineHeight: 1.28, pointerEvents: "none" }}>
      <b className="display" style={{ fontSize: 14, marginRight: 8, textTransform: "uppercase" }}>{f.title}</b>
      {f.why === null ? f.line : `${f.why} ${f.line}`}
    </div>
  );
}

/** DONE, in the lever's place while the engine lets the player stop a choice. */
export function PhoneDone(props: { readonly r: Rect; readonly actionKey: ActionKey }) {
  const tip = useTip({ title: "Done", line: "Stop choosing and go on." });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} moveOn="done" control={CONTROL.done} style={{ ...at(props.r), boxSizing: "border-box", minWidth: 0, minHeight: 0, padding: 0, fontSize: 16 }}>
      DONE
    </ActionButton>
  );
}

/** The pending choice's prompt over DONE: what to pick and how many are left. */
export function PhoneChoice(props: { readonly r: Rect; readonly choice: { readonly choice: string; readonly remaining: number } }) {
  const what = props.choice.choice === "topdeck" ? "ON TOP" : "EXHAUST";
  return (
    <span data-region="choice" data-words="prompt" className="display" style={{ ...at(props.r), display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 15 }}>
      {what} <span data-value-of={VALUE.choiceLeft}>{props.choice.remaining}</span>
    </span>
  );
}

/** A count on the open ground (a pile's, the Cinders'), on a plate so it reads over the backdrop, a tap's size. */
export function GroundCount(props: { readonly r: Rect; readonly children: ReactNode }) {
  return (
    <div className="plate" style={{ ...at(props.r), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, zIndex: "var(--z-live)" }}>
      {props.children}
    </div>
  );
}

/** The band's ground under the hand and the lever's foot. */
export function PhoneBandGround(props: { readonly l: PhoneTrainLayout }) {
  return <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: props.l.bandTop, bottom: 0, background: "var(--game-band)", borderTop: "var(--stroke-hair) solid var(--line)" }} />;
}
