// The fight's band on a phone (the YARD kit, last-train-phone, 2026-12-19), in the rects phone/fight.tsx computes, and how
// the shell's hand (ui/hand/Hand.tsx) looks on one: a row of name tabs, and the card read or picked up in a sheet over the
// bar (its face and its whole words) that leaves its places live under it.

import type { CSSProperties, ReactNode } from "react";
import { useContext, useEffect } from "react";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import type { ActionKey, Point, Rect } from "../../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { RulesText, useFlying } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { CardOf, CardPage } from "../../../../packages/shell/src/ui/card/page.tsx";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import type { CardState } from "../../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import type { HandCard as Held } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { WHERE_IT_GOES } from "../../../../packages/shell/src/ui/hand/words.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../../packages/shell/src/ui/text-px.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { UndoButton } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import type { ComesRow } from "../ahead.tsx";
import { COMES_SAID, ComesTable, comesFit } from "../ahead.tsx";
import type { NotchFace } from "../lever.tsx";
import { CONTROL, VALUE, ZONE, faceOf } from "../shape.tsx";
import type { Does } from "../../mechanics/train/plays-now.ts";
import { givesOf, only } from "../gives.ts";
import { Standing } from "../staged.tsx";
import { BILL_IS_ON } from "../marks.tsx";
import { Plus } from "../plus.tsx";
import { cardSides } from "../sides.ts";
import type { HandCard } from "../table.tsx";
import { paintOf } from "../table.tsx";
import type { Folds } from "../ticket.tsx";
import { Bolt, CanCouple, FOLD, Folded, HandRests, LayPrice, PlaysNow, RIM, Signs, holesPath, priceOf, ringOf, slipPath, standsIn, Wheels } from "../ticket.tsx";
import { fitPx } from "../text.ts";
import { putsAway } from "../touch.ts";
import type { PhoneTrainLayout } from "./fight.tsx";
import type { TabWriting } from "./fight.tsx";
import { SHEET_TITLE_PX, TAB_BORDER, TAB_COST, TAB_GAP, TAB_LAY, TAB_LOW, TAB_PAD, TAB_SIGN, TAB_STUB, phoneCardSheet, sheetHolds, sheetRoom, sheetTitlePx, signRoom } from "./fight.tsx";
import { BAR_H, TAP, TEXT_LEAST } from "./rect.tsx";

// ---- the hand: a row of name tabs ------------------------------------------------------------------------------------

/** The card a slid tab carries, small, and how far over the finger's point its foot stands. */
const GHOST = { w: 88, h: 128, over: 18 } as const;
/**
 * Where that card stands as it is lifted: straight over the finger, wherever along the name that pressed, so that the finger
 * hides none of it. Regression (a player's look by finger, 2026-12-24): it stood over the name's middle, beside the finger.
 */
export const tabGhost = (press: Point): Rect => ({ x: press.x - GHOST.w / 2, y: press.y - GHOST.over - GHOST.h, w: GHOST.w, h: GHOST.h });
/** The tabs' places as the hand's row takes them. */
export const tabSpots = (slots: readonly Rect[]): readonly HandSpot[] => slots.map((r) => ({ ...r, narrow: true, inSight: r.w }));

/** How a tab's ticket is cut. */
const SLIP = { corner: 5, notch: 4, bolt: 4 } as const;

type TabProps = CardState & { readonly card: Held; readonly spot: HandSpot; readonly written: TabWriting };

/** A card's tab in the hand, its place empty until its copy has flown there, and at rest before the turn is hers. */
export const HandTab = (props: TabProps) => <Tab {...props} flying={useFlying(props.card.uid)} rests={useContext(HandRests)} couples={useContext(CanCouple).has(props.card.uid)} does={useContext(PlaysNow).get(props.card.uid)} />;

/**
 * A hand card's tab, a ticket lying on its side: its cost in a disc, its name, whole, and what it gives played; at its
 * right the stub, in the paint of its carriage, with what that gives. Regressions: (last-train-phone verify r1, zoom.mjs)
 * the cost was bone on the gauge's bone face, and no cost could be read on a phone, neither on a tab nor on the sheet;
 * (a player's run on a phone, 2026-12-23) the hand was names and costs, and what a card did took a press on each; (filmed,
 * 2026-12-23) a card dealt lay in its place already as its copy flew there from the pile.
 */
export function Tab(props: TabProps & { readonly flying?: boolean; readonly rests?: boolean; readonly couples?: boolean; readonly does?: readonly Does[] | undefined }) {
  const { card, up } = props;
  const { face } = card;
  const { px, lines, over } = props.written;
  const { w, h } = props.spot;
  const no = !props.playable;
  const rests = props.rests === true;
  const parts = cardSides(face.text);
  const tear = (parts?.length ?? 0) < 2 ? null : w - TAB_STUB;
  const [plays, couples] = givesOf(face.text, props.does);
  const holes = tear === null ? "" : holesPath(h, tear, SLIP.notch, true, true);
  // A sign of its own or a bill beside its cost leaves the tab no room for more.
  const own = face.also !== undefined || face.pinned !== undefined;
  // The signs stand a little smaller where not one of them would stand at their size.
  const room = own ? 0 : signRoom(w, over);
  const signPx = [TAB_SIGN.px, TAB_SIGN.least + 1, TAB_SIGN.least].find((at) => standsIn(plays, room, at).signs.length > 0) ?? TAB_SIGN.px;
  const played = standsIn(plays, room, signPx);
  // The stub has the room for one sign, its number under it, and over it what coupling costs: a little smaller then in dashes, or on a low tab.
  const coupled = only(couples, 1);
  const stubPx = coupled.price !== undefined && (h < TAB_LOW || coupled.signs[0]?.waits === true) ? TAB_SIGN.least : TAB_SIGN.px;
  const folds: Folds = { px: Math.min(FOLD.phone, Math.round(h * 0.19)), play: played.more ? h : null, couple: tear !== null && coupled.more ? h : null };
  const out = slipPath(w, h, SLIP.corner, SLIP.notch, tear, folds);
  const ground = parts === null ? "var(--stub)" : "var(--ground)";
  const ink = parts === null ? "var(--game-ink-plum-deep)" : "var(--on-card)";
  const paint = face.id === "cinder" ? "ash" : (paintOf(face.id ?? null) ?? "bone");
  // A tap on a card that can go nowhere opens its sheet to read, and the shell tells no touch of it.
  const refuses = no ? () => sayTouch("refused", { kind: "card", id: String(face.uid), zone: ZONE.hand }) : undefined;
  return (
    <span onClick={refuses} data-card-uid={face.uid} data-card-zone={ZONE.hand} data-tab="" data-ticket="slip" data-no={no ? "" : undefined} data-rest={rests ? "" : undefined} data-lit={up ? "" : undefined} data-selected={up ? "true" : undefined} {...(card.says == null ? {} : saysAttrs(card.says))} style={{ position: "relative", display: "block", width: w, height: h, transform: up ? "translateY(-4px)" : undefined, transition: "transform var(--t-fast)", ...(props.flying === true ? { visibility: "hidden" } : {}), "--stock": `var(--game-stock-${paint})` } as CSSProperties}>
      <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        <path data-glow="" d={out} style={{ fill: "none", stroke: "var(--game-ring)", strokeWidth: 7, strokeLinejoin: "round" }} />
        <path d={out} style={{ fill: "none", stroke: "var(--game-ink-plum-deep)", strokeWidth: 4, strokeLinejoin: "round" }} />
      </svg>
      <span style={{ position: "absolute", inset: 0, display: "flex", clipPath: `path(evenodd, "${out}${holes}")` }}>
        {/* A name of two lines along the foot stands clear of the corner folded there. */}
        <span style={{ flex: "1 1 0", minWidth: 0, boxSizing: "border-box", display: "grid", gridTemplate: over ? `"cost gives" ${TAB_COST}px "name name" auto / ${TAB_COST}px 1fr` : `"cost name" auto "cost gives" ${played.signs.length === 0 ? 0 : TAB_SIGN.h}px / ${TAB_COST}px 1fr`, columnGap: TAB_GAP, alignContent: "center", alignItems: "center", padding: `0 ${TAB_PAD}px ${over ? 4 : 0}px ${TAB_BORDER + TAB_PAD}px`, background: ground, color: ink }}>
          <span className="display" data-tab-cost="" data-price={priceOf(no, rests)} aria-hidden="true" style={{ gridArea: "cost", position: "relative", width: TAB_COST, height: TAB_COST, boxSizing: "border-box", borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 13, lineHeight: 1, ...(face.cost === null ? { visibility: "hidden" } : {}) }}>
            {face.cost ?? ""}
          </span>
          <span data-tab-name="" className="display" style={{ gridArea: "name", minWidth: 0, ...(over ? { marginTop: -2 } : {}), fontSize: px, lineHeight: 1, maxHeight: lines * px, textAlign: "left", overflowWrap: "normal", hyphens: "none" }}>{face.title}{face.upgraded && <Plus least={13} />}</span>
          <span className="display" aria-hidden="true" data-tab-gives="" style={{ gridArea: "gives", minWidth: 0, display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}>
            {face.also !== undefined && (
              <span data-card-also="" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 13, lineHeight: 1 }}>
                {face.also.glyph !== undefined && <Glyph name={face.also.glyph} size={12} />}
                {face.also.text}
              </span>
            )}
            {face.pinned !== undefined && (
              <span data-bill="" role="img" aria-label={BILL_IS_ON} style={{ display: "inline-flex" }}>
                <Standing art={face.pinned} h={TAB_SIGN.h} />
              </span>
            )}
            {played.signs.length > 0 && <Signs signs={played.signs} px={signPx} />}
          </span>
        </span>
        {tear !== null && (
          <span aria-hidden="true" data-tab-stub="" className="display" style={{ flex: "none", width: TAB_STUB, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: `0 1px ${folds.couple === null || coupled.price !== undefined ? 0 : 4}px 0`, fontSize: stubPx, lineHeight: 1, background: "var(--stub)", color: "var(--game-ink-plum-deep)" }}>
            {coupled.price !== undefined && <LayPrice n={coupled.price} px={TAB_LAY} price={priceOf(props.couples !== true, rests)} />}
            {coupled.signs.map((s, i) => (
              <span key={i} data-waits={s.waits} style={{ display: "grid", justifyItems: "center", gap: 1, ...(coupled.price !== undefined && folds.couple !== null ? { marginRight: 4 } : {}), ...(s.waits === true ? { ...ringOf(stubPx), padding: "2px 1px 1px", minWidth: 20, boxSizing: "border-box" } : {}) }}>
                {s.glyph !== undefined && <Glyph name={s.glyph} size={stubPx - 2} />}
                {s.of === undefined ? s.text : (
                  // "=" and what of, or its share of it: the stub is too narrow for both.
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                    {s.text!.length > 1 ? s.text!.slice(1) : s.text}
                    <Glyph name={s.of} size={11} />
                  </span>
                )}
              </span>
            ))}
          </span>
        )}
        <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
          <path data-rim="" d={out} style={{ fill: "none", stroke: RIM[face.rarity] ?? "var(--card-frame)", strokeWidth: 2 * TAB_BORDER - 1 }} />
          <Folded folds={folds} w={w} />
        </svg>
      </span>
      {tear !== null && (
        <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(${tear} 0)`}><Wheels w={folds.couple === null ? TAB_STUB : TAB_STUB - 6} y={h - 0.5} r={3.8} /></g>
        </svg>
      )}
      {face.upgraded && (
        <svg width={w} height={h} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[[1, 1, 45], [w - 1, 1, -45], [w - 1, h - 1, 45], [1, h - 1, -45]].map(([x, y, turn], i) => <Bolt key={i} x={x!} y={y!} r={SLIP.bolt} turn={turn!} />)}
        </svg>
      )}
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
export function PhoneSheet(props: { readonly room: Rect; readonly card: HandCard; readonly held: boolean; readonly idle: string | null; readonly why: string | null; readonly close: () => void }) {
  const rests = useContext(HandRests);
  const closeTip = useTip(SHEET_CLOSE);
  const { card } = props;
  // Put back, a card that was held is heard for itself. One only read is shut by any press beside it (ui/hand/Hand.tsx `pinned`).
  const reads = !props.held;
  useEffect(() => {
    if (!reads) return;
    const beside = (e: PointerEvent): void => {
      if (e.target instanceof Element && e.target.closest("[data-hand-card], [data-own-look]") === null) putsAway(e);
    };
    window.addEventListener("pointerdown", beside, { capture: true });
    return () => window.removeEventListener("pointerdown", beside, { capture: true });
  }, [reads]);
  const label = cardLabel(card);
  // A picked card says what to do next (LN4015); one only read, why it can go nowhere now, the name beginning the sentence
  // ("Brace costs 1 energy, and you have none left.").
  const next = WHERE_IT_GOES[useInputKind()];
  const says = props.held ? (props.idle ?? next) : (props.why ?? "").replace(`${label} `, "");
  const title = says === "" || props.held ? label : `${label} ${says}`;
  const tx = useTextPx();
  const s = phoneCardSheet(sheetRoom(props.room, title, card.text, tx));
  const px = sheetHolds(s.words, title, card.text, tx) ?? 12;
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
          <span className="display" data-price={priceOf(props.why !== null && !props.held, rests)} style={{ position: "absolute", left: 3, top: 3, width: 22, height: 22, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 14, lineHeight: 1 }}>
            {card.cost}
          </span>
        )}
      </div>
      <div data-sheet-words="" style={{ ...rel(s.words), overflowY: "auto", overscrollBehavior: "contain" }}>
        <div className="display" style={{ fontSize: sheetTitlePx(px), lineHeight: 1.2 }}>
          {label}
          {says !== "" && (
            <span data-sheet-why={props.held ? undefined : ""} style={{ fontSize: (TEXT_LEAST * sheetTitlePx(px)) / SHEET_TITLE_PX, opacity: 0.8, fontFamily: "var(--font-body)", textTransform: "none" }}>
              {` ${says}`}
            </span>
          )}
        </div>
        {/* The card's own words as its face says them, each keyword's meaning a tap away (LN496: no tooltip lost). */}
        <div data-sheet-line="" data-words="rules" style={{ fontSize: px, lineHeight: 1.32 }}>
          <RulesText text={card.text} size={px} tips />
        </div>
      </div>
      <button type="button" {...closeTip} data-control="sheet-close" aria-label={SHEET_CLOSE.title} onClick={() => (reads && putsAway(), props.close())} style={{ ...rel(s.close), minWidth: TAP, minHeight: TAP, padding: 0, display: "grid", placeItems: "center", fontSize: 22, lineHeight: 1 }}>
        ×
      </button>
      <CardPage face={faceOf(card)} style={{ ...rel(s.page), fontSize: asText(14) }} />
      <UndoButton style={{ ...rel(s.undo), minWidth: TAP, minHeight: TAP, padding: 0, fontSize: asText(12) }} />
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
  const said = useTip(COMES_SAID, { focusable: false, page: "t:block" });
  const rows = comesFit(props.rows);
  // As large as the player has the words, as far as two tables of them stand beside the close mark.
  const row = Math.floor((props.room.h - 8) / 4);
  const fits = Math.max(13, Math.min(useTextPx()(13), row - 4, (13 * (props.room.w - TAP - 40)) / (rows.length <= 3 ? 330 : 680)));
  // One column of three rows, or two.
  const cols = rows.length <= 3 ? [rows] : [rows.slice(0, 3), rows.slice(3)];
  return (
    <div data-region="comes" role="dialog" aria-label="What comes at Daisy this turn" style={{ ...at(props.room), boxSizing: "border-box", zIndex: "calc(var(--z-dialog) + 1)", background: "var(--game-band)", borderBottom: "var(--stroke-hair) solid var(--line)", borderLeft: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: 8, color: "var(--paper)", padding: "4px 8px 4px 12px", display: "flex", alignItems: "flex-start", gap: 20 }}>
      {rows.length === 0 ? <span style={{ alignSelf: "center", fontSize: asText(14) }}>Nothing comes at Daisy this turn.</span> : <span {...said} style={{ display: "flex", gap: 20 }}>{cols.map((col, i) => <ComesTable key={i} rows={col} least={70} row={row} px={fits} />)}</span>}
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
    <div data-region="notch" data-words="line" role="status" style={{ position: "absolute", left: 0, right: 0, top: 0, minHeight: BAR_H, boxSizing: "border-box", zIndex: "calc(var(--z-dialog) + 1)", background: "var(--paper)", color: "var(--on-paper)", borderBottom: "2px solid var(--game-ink-plum)", padding: "4px 12px 5px", fontSize: asText(12.5), lineHeight: 1.28, pointerEvents: "none" }}>
      <b className="display" style={{ fontSize: asText(14), marginRight: 8, textTransform: "uppercase" }}>{f.title}</b>
      {f.why === null ? f.line : `${f.why} ${f.line}`}
    </div>
  );
}

/** DONE, in the lever's place while the engine lets the player stop a choice. */
export function PhoneDone(props: { readonly r: Rect; readonly actionKey: ActionKey }) {
  const tip = useTip({ title: "Done", line: "Stop choosing and go on." });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} moveOn="done" control={CONTROL.done} style={{ ...at(props.r), boxSizing: "border-box", minWidth: 0, minHeight: 0, padding: 0, fontSize: asText(16) }}>
      DONE
    </ActionButton>
  );
}

/** The pending choice's prompt over DONE: what to pick and how many are left. */
export function PhoneChoice(props: { readonly r: Rect; readonly choice: { readonly choice: string; readonly remaining: number } }) {
  const what = props.choice.choice === "topdeck" ? "ON TOP" : "EXHAUST";
  return (
    <span data-region="choice" data-words="prompt" className="display" style={{ ...at(props.r), display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: fitPx(what.length + 2, 15, props.r.w, useTextPx(), "display") }}>
      {what} <span data-value-of={VALUE.choiceLeft}>{props.choice.remaining}</span>
    </span>
  );
}

/** A count on the open ground (a pile's, the Cinders'), on a plate so it reads over the backdrop, a tap's size; a ticket raised in the hand under it stands over its foot. `over`: it lies over the places marked for a card held. */
export function GroundCount(props: { readonly r: Rect; readonly over: boolean; readonly children: ReactNode }) {
  return (
    <div className="plate" style={{ ...at(props.r), boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, ...(props.over ? { zIndex: "calc(var(--z-live) + 2)" } : {}) }}>
      {props.children}
    </div>
  );
}

/** The band's ground under the hand and the lever's foot. */
export function PhoneBandGround(props: { readonly l: PhoneTrainLayout }) {
  return <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: props.l.bandTop, bottom: 0, background: "var(--game-band)", borderTop: "var(--stroke-hair) solid var(--line)" }} />;
}
