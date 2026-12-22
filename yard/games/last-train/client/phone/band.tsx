// The fight's band and hand on a phone (the YARD kit, last-train-phone, 2026-12-19), in the rects phone/fight.tsx
// computes. The hand is a row of name tabs: a tap on a tab picks the card up and opens its sheet over the bar (its face
// and its whole words), and every place the card can go is ringed on the stage under it, the next tap there plays or
// lays it; a tap on a card that can't go anywhere now only opens its sheet. A tab slid up onto a foe, a flatcar or the
// open ground plays it or lays it there, as the desk's drag does; let go on the open ground, a card with one foe to go
// to is played at it, and a card with more places is picked up, its places ringed. A hold on a tab says its words (the
// shell's tooltips: a hold on what acts, a tap on what only explains).
//
// Chosen over a hold that shows the face: a tap on a tab must pick the card up (a finger's way to aim, LN503), so the
// face is shown by that same tap, in a sheet that leaves the targets live under it; a hold keeps the tooltip's place
// (GRAMMAR.md: the hold on a card is never taken for anything else).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { ActionKey, Legal, Rect } from "../../../../packages/shell/src/game.ts";
import type { Says } from "../../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { RulesText } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { CardOf, CardPage } from "../../../../packages/shell/src/ui/card/page.tsx";
import { drags, designRect } from "../../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { WHERE_IT_GOES } from "../../../../packages/shell/src/ui/PlayHere.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { ComesRow } from "../ahead.tsx";
import { ComesTable, comesFit } from "../ahead.tsx";
import { useWhyNot } from "../wiki.tsx";
import type { Shape } from "../shape.tsx";
import { CONTROL, DROP, VALUE, ZONE, faceOf } from "../shape.tsx";
import type { HandCard } from "../table.tsx";
import { dropKey, laysOf, playsOf } from "../table.tsx";
import type { PhoneTrainLayout } from "./fight.tsx";
import { SHEET_RULES_PX, SHEET_TITLE_PX, TAB_BORDER, TAB_COST, TAB_GAP, TAB_PAD, phoneCardSheet, phoneHandTabs, sheetHolds } from "./fight.tsx";
import { BAR_H, TAP, TEXT_LEAST, lineH } from "./rect.tsx";
import type { NotchFace } from "../lever.tsx";
import { CHOOSE_LINE } from "./words.tsx";

// ---- what a drop means on a phone ------------------------------------------------------------------------------------

/** What a hand card let go on a drop does on a phone: an action, the card picked up, or nothing (it springs back). */
export type PhoneDrop = { readonly t: "act"; readonly key: ActionKey } | { readonly t: "aim" } | { readonly t: "none" };

/**
 * A card with a foe to be played at, when one foe is all it can be played at and it has no flatcar to go to: its one
 * play, which a drop anywhere on the open ground makes (the client template's `soleTargetPlay`, LN503).
 */
export function soleTargetPlay(legal: readonly Legal<Shape>[], card: number): ActionKey | null {
  const plays = playsOf(legal, card);
  return plays.length === 1 && plays[0]!.target !== null && laysOf(legal, card).length === 0 ? plays[0]!.key : null;
}

/**
 * What a hand card let go on `target` (a `data-drop`, or null) does on a phone: the desk's drop (table.tsx `dropKey`: a
 * lay on its flatcar, a play at its foe, a play with no foe wherever on the stage); on the open ground, a card with one
 * foe and nowhere else to go is played at it, and a card with places to go is picked up, its places ringed for a tap.
 * Regression (LN503): a card with a foe slid up onto the open stage sprang back, though a finger cannot always find a
 * foe's small box at 712 by 300.
 */
export function phoneDrop(legal: readonly Legal<Shape>[], card: number, target: string | null, aboard?: ReadonlyMap<number, number>): PhoneDrop {
  const key = dropKey(legal, card, target, aboard);
  if (key !== null) return { t: "act", key };
  if (target !== DROP.stage) return { t: "none" };
  const sole = soleTargetPlay(legal, card);
  if (sole !== null) return { t: "act", key: sole };
  return playsOf(legal, card).length + laysOf(legal, card).length > 0 ? { t: "aim" } : { t: "none" };
}

/** Every place a held card can go (a `data-drop` other than the open ground), by name. */
export function heldDrops(legal: readonly Legal<Shape>[], card: number, drops: readonly { readonly name: string; readonly rect: Rect }[]): readonly { readonly name: string; readonly rect: Rect }[] {
  return drops.filter((d) => d.name !== DROP.stage && dropKey(legal, card, d.name) !== null);
}

/** The hand card being slid now, or null: read as its uid alone, so a move of the finger draws nothing again. */
export function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === ZONE.hand ? d.uid : null;
}

/** The hand card being slid now (`draggedFromHand`), drawn again only when it changes. */
export const useDragged = (): number | null => useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);

/**
 * Every place the card held (slid, or picked up) can go, ringed while it is held, so the screen shows where it can go
 * (LN503); the one under the finger is ringed brighter by the desk's DropRing.
 */
export function HeldRings(props: { readonly drops: readonly { readonly name: string; readonly rect: Rect }[] }) {
  return (
    <>
      {props.drops.map((d) => (
        <span key={d.name} data-held-ring={d.name} aria-hidden="true" style={{ ...at(d.rect), pointerEvents: "none", zIndex: "var(--z-live)", borderRadius: 6, border: "2px dashed var(--game-ring)", boxShadow: "0 0 6px var(--game-ring)" }} />
      ))}
    </>
  );
}

// ---- the hand: a row of name tabs ------------------------------------------------------------------------------------

/** The ghost a slid tab carries: a small card standing over the finger, so the finger hides none of it. */
export const TAB_GHOST = { w: 88, h: 128 } as const;

/** What a tab needs of its card: the card, whether it can go anywhere, its words, its cost mark's claim, its choice. */
export type TabCard = {
  readonly card: HandCard;
  /** It can be played or laid now (a tap picks it up); else a tap only shows it. */
  readonly can: boolean;
  /** While the engine waits on a choice from the hand: the choice's key for this card (a tap makes it), or null. */
  readonly chosen: ActionKey | null;
  readonly line: string;
  readonly says: Says | null;
};

/**
 * A hand card's tab: its cost in a disc and its name, whole; a tap picks it up or shows it, a slide plays or lays it. The
 * disc is the boiler gauge's face with its figures (bone and plum: what a card costs is the gauge's energy).
 * Regression (last-train-phone verify r1, zoom.mjs): the cost was bone on the gauge's bone face, and no cost could be read
 * on a phone, neither on a tab nor on the sheet.
 */
function Tab(props: { readonly t: TabCard; readonly r: Rect; readonly px: number; readonly lines: number; readonly aimed: boolean; readonly choosing: boolean; readonly pan: boolean; readonly onTap: () => void; readonly onDown: ((e: PointerEvent<HTMLElement>, ghost: Rect) => void) | undefined }) {
  const { t, r } = props;
  const why = useWhyNot(t.card, { title: t.card.name, line: t.line });
  // Regression (the kit, 2026-12-22): a card the game asked you to choose said it can't be played or laid now.
  const tip = useTip(props.choosing ? { title: t.card.name, line: t.chosen === null ? CHOOSE_LINE.no : CHOOSE_LINE.yes } : why);
  const style: CSSProperties = {
    ...at(r),
    boxSizing: "border-box",
    padding: `0 ${TAB_PAD}px`,
    margin: 0,
    minWidth: 0,
    minHeight: 0,
    borderRadius: 6,
    border: `${TAB_BORDER}px solid ${props.aimed ? "var(--game-ring)" : "var(--line)"}`,
    background: props.aimed ? "var(--game-ring)" : "var(--plate)",
    color: props.aimed ? "var(--ink)" : "var(--on-plate)",
    opacity: props.choosing ? (t.chosen === null ? 0.55 : 1) : t.can ? 1 : 0.62,
    transform: props.aimed ? "translateY(-4px)" : undefined,
    transition: "transform var(--t-fast)",
    // A card a finger can drag takes no pan of the browser's, in a row that scrolls too: its drag slides the row (the
    // shell's ui/drag.ts `handRow`).
    touchAction: props.pan && props.onDown === undefined ? "pan-x" : "none",
    display: "flex",
    alignItems: "center",
    gap: TAB_GAP,
    textTransform: "none",
    overflow: "hidden",
  };
  const words = (
    <>
      <span aria-hidden="true" className="display" style={{ flex: "none", width: TAB_COST, height: TAB_COST, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 12, lineHeight: 1, background: "var(--game-gauge)", color: "var(--game-needle)", border: "1px solid var(--line)", position: "relative" }}>
        {t.card.cost ?? ""}
        {!t.can && !props.choosing && t.card.cost !== null && (
          <svg data-cant-play="" aria-hidden="true" width={TAB_COST} height={TAB_COST} viewBox="0 0 24 24" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <line x1={3} y1={21} x2={21} y2={3} style={{ stroke: "var(--game-devil)", strokeWidth: 3.5, strokeLinecap: "round" }} />
          </svg>
        )}
      </span>
      <span className="display" style={{ flex: 1, minWidth: 0, fontSize: props.px, lineHeight: `${lineH(props.px)}px`, textAlign: "left", textTransform: "uppercase", display: "-webkit-box", WebkitLineClamp: props.lines, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "normal", wordBreak: "normal", hyphens: "none" }}>
        {t.card.name}
      </span>
      <CardOf face={faceOf(t.card)} />
    </>
  );
  const attrs = { "data-card-uid": String(t.card.uid), "data-card-zone": ZONE.hand, "data-tab": "", ...(t.says === null ? {} : saysAttrs(t.says)) };
  if (props.choosing)
    return (
      <ActionButton actionKey={t.chosen} tip={tip} style={style} attrs={attrs}>
        {words}
      </ActionButton>
    );
  return (
    <button
      type="button"
      {...tip}
      {...attrs}
      data-control="aim"
      aria-label={t.card.name}
      aria-pressed={props.aimed}
      data-selected={props.aimed ? "true" : undefined}
      data-cant={t.can ? undefined : "true"}
      onPointerDown={(e) => {
        tip.onPointerDown?.(e);
        if (props.onDown === undefined) return;
        const b = designRect(e.currentTarget);
        props.onDown(e, { x: b.x + b.w / 2 - TAB_GHOST.w / 2, y: b.y - TAB_GHOST.h - 8, w: TAB_GHOST.w, h: TAB_GHOST.h });
      }}
      onClick={props.onTap}
      style={style}
    >
      {words}
    </button>
  );
}

/**
 * The hand's row of tabs in `row` (the layout's `phone.tabs`); a row too long for its room scrolls along by finger.
 */
export function PhoneHand(props: { readonly row: Rect; readonly cards: readonly TabCard[]; readonly aim: number | null; readonly choosing: boolean; readonly onTap: (uid: number) => void; readonly onDown: (uid: number) => ((e: PointerEvent<HTMLElement>, ghost: Rect) => void) | undefined }) {
  const tabs = phoneHandTabs(props.row, props.cards.map((c) => c.card.name));
  return (
    <div data-zone={ZONE.hand} style={{ ...at(props.row), overflowX: tabs.scrolls ? "auto" : "visible", overflowY: "hidden", overscrollBehavior: "contain", zIndex: "var(--z-live)" }}>
      <div style={{ position: "relative", width: tabs.scrolls ? tabs.span : "100%", height: "100%" }}>
        {props.cards.map((c, i) => (
          <Tab key={c.card.uid} t={c} r={tabs.slots[i]!} px={tabs.px} lines={tabs.lines} aimed={props.aim === c.card.uid} choosing={props.choosing} pan={tabs.scrolls} onTap={() => props.onTap(c.card.uid)} onDown={props.onDown(c.card.uid)} />
        ))}
      </div>
    </div>
  );
}

// ---- a card's sheet ----------------------------------------------------------------------------------------------------

/** The sheet's close mark's words. */
export const SHEET_CLOSE = { title: "Close", line: "Put the card back in your hand." } as const;

/**
 * A card's sheet in `room` (the fight's `phone.sheet`): its picture with its cost, its name and its whole words at 12 px
 * or more beside it, and at the top right, where a right thumb reaches, the way to its wiki page and the close mark.
 * Picked up (`held`), it says what to do next, and the card's places are ringed under the sheet; shown only, it says why
 * it can go nowhere now (`why`, the words its hover says: wiki.tsx `refusal`). Regression (the wiki's check, 2026-12-22): it said "can't go
 * anywhere now" and not what the card lacked.
 */
export function PhoneSheet(props: { readonly room: Rect; readonly card: HandCard; readonly held: boolean; readonly why: string | null; readonly close: () => void }) {
  const closeTip = useTip(SHEET_CLOSE);
  const s = phoneCardSheet(props.room);
  const { card } = props;
  // A picked card says what to do next (LN4015); one only read, why it can go nowhere now, the name beginning the sentence
  // ("Brace costs 1 energy, and you have none left.").
  const next = WHERE_IT_GOES[useInputKind()];
  const says = props.held ? next : (props.why ?? "").replace(`${card.name} `, "");
  const px = sheetHolds(s.words, says === "" || props.held ? card.name : `${card.name} ${says}`, card.text) ?? 12;
  const rel = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x - s.box.x, top: r.y - s.box.y, width: r.w, height: r.h });
  return (
    <div
      data-region="sheet"
      data-sheet-of={String(card.uid)}
      role="dialog"
      aria-label={card.name}
      onContextMenu={(e) => e.preventDefault()}
      style={{ ...at(s.box), zIndex: "calc(var(--z-dialog) + 1)", background: "color-mix(in srgb, var(--game-band) 94%, transparent)", borderBottom: "var(--stroke-hair) solid var(--line)", ...(s.box.x > 0 ? { borderLeft: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: 8 } : {}), color: "var(--paper)", touchAction: "manipulation" }}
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
          {card.name}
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
    <div data-region="comes" role="dialog" aria-label="What comes at Daisy this turn" style={{ ...at(props.room), boxSizing: "border-box", zIndex: "calc(var(--z-dialog) + 1)", background: "color-mix(in srgb, var(--game-band) 94%, transparent)", borderBottom: "var(--stroke-hair) solid var(--line)", borderLeft: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: 8, color: "var(--paper)", padding: "4px 8px 4px 12px", display: "flex", alignItems: "flex-start", gap: 20 }}>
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
