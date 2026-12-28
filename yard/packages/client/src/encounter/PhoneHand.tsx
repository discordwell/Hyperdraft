// The hand on the phone form (DESIGN 1.1 rule 3; encounter-phone.ts): a row of tabs along the screen's foot, each
// card's cost, name and symbols in sight, and over them as much of its picture as the screen has height for. A tap on a
// tab raises the card: its whole face over the stage, its rules at 12 px or more, and beside it what it can do (PLAY, AIM,
// SPEND, and STOP where its symbol stops somebody), each a press; where more than one man would take it, STOP lights them
// and the next press is on the man. A tap on the tab again, or on the face's close mark, puts it back. Raising never plays. A tab is
// dragged up to the stage to play its card, or onto the clip or the case to spend it, as a desk card is; a hold reads the
// card and its upgrade (ui/Tip.tsx). A staged card leaves a dashed tab whose tap takes it back.

import type { CardUid } from "@yard/core";
import type { CSSProperties } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useInputKind } from "../shared/app/input.ts";
import { keyOf } from "../shared/app/legal.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { asText, useTextPx } from "../shared/theme/text.ts";
import { Art } from "../shared/ui/Art.tsx";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import type { CardMarks } from "../shared/ui/card/Card.tsx";
import { BAR, Card, DeadSymbols, MissStamp } from "../shared/ui/card/Card.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { cardName, costOn } from "../shared/ui/card/words.ts";
import { useTip } from "../shared/ui/Tip.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { useVeil } from "./veil.ts";
import type { Stops } from "./answer.ts";
import { answerKey, stopsOf } from "./answer.ts";
import { askedOf, pickingOf, reachedBy } from "./asked.ts";
import { dragOf, pressCard, startPress } from "./drag.ts";
import { drinkMarks, drinkSaid } from "./drink-marks.ts";
import { guideMarks } from "./guide.ts";
import { handPlaces } from "./hand-places.ts";
import { Cuffs, Reach, pullsOf } from "./Hand.tsx";
import { SlotNo, slotKey } from "./HandCard.tsx";
import type { HandTag } from "./Holds.tsx";
import { HandTagMark, handTags } from "./Holds.tsx";
import type { EncounterModel, HandSlot } from "./model.ts";
import { currentModel } from "./model.ts";
import { at } from "./place.ts";
import { nowKey } from "./places.ts";
import { SpendPress } from "./SpendPress.tsx";
import { TabName } from "./TabName.tsx";
import { playControl } from "./targeting.ts";
import { cannotPlay, handWords } from "./why.ts";
import { PHONE_ENC, RAISED, phoneRaisedRects } from "../shared/layout/encounter-phone.ts";
import { PHONE } from "../shared/layout/phone.ts";

/** The raised face's controls column: wide enough for PLAY ON and a long enemy's name on two lines. */
const CONTROLS_W = RAISED.controls;
/** The paper beside the raised face that says why it cannot be played, or does less now than is printed on it. */
const WHY = { padding: "4px 6px", fontSize: asText(12), lineHeight: 1.2, border: "var(--stroke-hair) dashed var(--ink)", pointerEvents: "auto" } as const;
/** The least side of a press on the phone (DESIGN 1.1 sizes). */
const TAP = 44;

export function PhoneHand(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const store = useStore();
  const snap = useSnap();
  const spendable = store.spendable();
  const veiled = m.live && m.enc.pending?.choice === "scryPlace";
  const area = m.layout.hand;
  const laid = handPlaces(store).of(m);
  const spots = m.hand.map((h) => laid.get(h.uid as CardUid));
  const veil = useVeil(m, spots);
  const tags = handTags(m);
  const pulls = new Set(m.live ? pullsOf(m) : []);
  const selected = m.hand.findIndex((h) => h.uid === snap.selected && !h.staged);
  const source = dragOf(store).get()?.uid ?? snap.selected;
  const would = reachedBy(store.currentSession(), m, source);
  const asked = new Set(askedOf(m).map((c) => c.card as number));
  const foot = tabFoot(m.hand.flatMap((h, i) => {
    const [r, face] = [spots[i], m.faceOf(h.uid)];
    return r === undefined || face === null ? [] : [{ w: r.w, symbols: tabSymbols(face, drinkMarks(m, face)), name: cardName(face) }];
  }));
  return (
    <>
      <div data-region="hand" style={at(area, { pointerEvents: "none" })} />
      {veiled && <div {...veil} data-hand-veil="true" aria-hidden="true" style={at({ x: area.x, y: area.y - 4, w: area.w, h: area.h + 8 }, { zIndex: 20, background: "var(--ink)", opacity: 0.6 })} />}
      {m.hand.map((h, i) => {
        const r = spots[i];
        if (r === undefined) return null;
        return <PhoneTab key={h.uid} foot={foot} m={m} slot={h} index={i} rect={r} pulls={pulls.has(h.uid)} asked={asked.has(h.uid) ? "now" : would.has(h.uid) ? "would" : undefined} {...(tags.has(h.uid) ? { tag: tags.get(h.uid)! } : {})} />;
      })}
      {/* On the tabs' foot, clear of their names and symbols, and under a raised card. */}
      <Cuffs m={m} rectOf={(_, i) => spots[i]} side={20} hangs={0.8} />
      <Reach m={m} from={source} to={would} rectOf={(_, i) => spots[i]} side={24} hangs={0.18} />
      {selected >= 0 && spots[selected] !== undefined && <RaisedFace m={m} slot={m.hand[selected]!} index={selected} tab={spots[selected]!} spendable={spendable.has(m.hand[selected]!.uid)} />}
    </>
  );
}

/** A tab's cost disc and the room it takes of its line: on a wide tab, and on a narrow one. */
const DISC = { wide: 17, narrow: 14 } as const;

/**
 * A tab's two lines. Wide enough for its name on one line: the cost and the name, the symbols under. Narrower: the cost
 * and the symbols, the name under in two lines; where its symbols do not fit beside the cost at a size that reads, they
 * have the lower line to themselves. Regression (the owner's phone): past five cards a tab showed no symbol at all.
 */
export function tabLines(w: number, symbols: number): { readonly symbols: "beside" | "under"; readonly size: number } {
  const fit = (room: number, gap: number) => Math.min(15, Math.floor((room - gap * (symbols - 1)) / Math.max(1, symbols)));
  if (w >= 84) return { symbols: "under", size: fit(w - 11 - DISC.wide - 3, 2) };
  const beside = fit(w - 4 - DISC.narrow - 2, 1);
  return beside >= 11 ? { symbols: "beside", size: beside } : { symbols: "under", size: fit(w - 11, 2) };
}

/**
 * What stands under the pictures of a hand, in px: a finger's press less of it where the tabs are narrow and every name
 * needs one line, so that a picture is not a strip over an empty foot (five cards on the smallest phone). One height for
 * the whole hand. A letter of the display face is counted a little wide, so a name that is near its room keeps two lines.
 */
function tabFoot(hand: readonly { readonly w: number; readonly symbols: number; readonly name: string }[]): number {
  const LETTER = 0.42 * PHONE.text;
  const short = hand.every((c) => tabLines(c.w, c.symbols).symbols === "beside" && c.name.length * LETTER <= c.w - 4);
  return short ? PHONE_ENC.row - 15 : PHONE_ENC.row;
}

/** How many signs a tab's symbols take: a card that lost its own to the drink shows them struck, and the sign for that after them. */
const tabSymbols = (face: { readonly symbols: readonly unknown[] }, drink: CardMarks | undefined): number =>
  drink !== undefined && drink.dead.length > 0 ? drink.dead.length + (drink.deadSpendsWild ? 2 : 1) : face.symbols.length;

/** How high the strip on a tab's picture is that says what a press does to the card while cards are chosen. */
const GOES = 12;

/** The same in the symbols' place, on a tab that shows no picture. */
const Goes = (props: { readonly word: string }) => (
  <span className="display" data-goes={props.word} style={{ fontSize: asText(11) }}>
    {props.word}
  </span>
);

/** One card's tab: its picture, its cost, its name, its symbols. */
function PhoneTab(props: { readonly foot: number; readonly m: EncounterModel; readonly slot: HandSlot; readonly index: number; readonly rect: Rect; readonly pulls: boolean; readonly asked?: "would" | "now" | undefined; readonly tag?: HandTag }) {
  const store = useStore();
  const snap = useSnap();
  const drag = dragOf(store);
  const high = useTextPx()(GOES);
  const { m, slot, index } = props;
  const uid = slot.uid;
  const raw = m.faceOf(uid);
  const tip = useTip(raw === null ? { title: "", line: "" } : handWords(raw, slot.paired, props.tag?.words));
  if (raw === null) return null;
  const r = props.rect;
  const pending = m.live ? m.enc.pending : null;
  const choosing = pending !== null && pending.choice !== "scryPlace";
  const picking = pickingOf(m);
  const now = props.asked === "now";
  const chooseKey = picking !== null ? keyOf(m.obs, "chooseCard", (a) => a.card === uid) : null;
  const selected = snap.selected === uid;
  const dragging = drag.holds(uid as CardUid);
  const marks = guideMarks(snap);
  const face = "playable" in raw ? raw : null;
  const playable = face?.playable ?? playControl(m.playsOf(uid)).kind !== "none";
  const bar = BAR[raw.type];
  const drink = drinkMarks(m, raw);
  const lines = tabLines(r.w, tabSymbols(raw, drink));
  const beside = lines.symbols === "beside";
  const picture = r.h > PHONE_ENC.row ? r.h - props.foot : 0;
  // On a narrow tab whose symbols have a line of their own the cost stands on the picture, where that is high enough, and
  // the name has both its lines. Regression (a picture of ten cards on a phone, 2026-12-24): it lay on INDEX CARDS.
  const onPicture = !beside && r.w < 84 && picture >= DISC.narrow + 3;
  const disc = beside || onPicture ? DISC.narrow : DISC.wide, cost = costOn(raw, beside ? 11 : 12);
  // What a press does to it while cards are to be chosen, on every one of them: over its picture, or in its symbols' place
  // where it shows none. Regression (a first player on a phone, 2026-12-24): of nine cards only the last said EXHAUST, so
  // only that one seemed to go.
  const goes = picking === null ? null : picking === "topdeck" ? "ON TOP" : "EXHAUST";
  const strip = goes !== null && picture >= high;
  const name = cardName(raw);
  if (slot.staged)
    return (
      <button type="button" className="enc-ghost" data-ghost-uid={uid} onClick={() => store.unstage(uid as CardUid)} aria-label={`${name} is in a spend slot. Return it to the hand.`} style={at(r, { zIndex: 1, minHeight: 0, minWidth: 0, padding: "2px 4px", borderRadius: 6, fontSize: asText(12), lineHeight: 1.1, overflow: "hidden", textAlign: "left" })}>
        <TabName face={raw} size={12} room={`${r.w}`} style={{ display: "block", width: "100%", height: "100%", opacity: 0.7 }} />
      </button>
    );
  return (
    <div
      {...tip}
      className="enc-hand-card enc-phone-tab"
      role="button"
      aria-label={`${slotKey(index) || index + 1}: ${name}, ${raw.type}, cost ${raw.cost ?? "none"}. ${raw.text} Symbols: ${raw.symbols.join(" ") || "none"}.${slot.paired ? " Paired." : ""}${drinkSaid(drink)}`}
      aria-pressed={selected}
      data-card-uid={uid}
      data-hand-uid={uid}
      data-select={uid}
      data-staged="false"
      data-selected={selected ? "true" : undefined}
      data-asked={dragging ? undefined : props.asked}
      data-pulls={props.pulls ? (dragging || selected ? "now" : "true") : undefined}
      data-playable={playable ? "true" : "false"}
      data-guide={marks?.card === uid ? "play" : marks?.spend.includes(uid) === true ? "spend" : undefined}
      style={at(r, {
        zIndex: selected ? 3 : 2,
        visibility: dragging ? "hidden" : "visible",
        display: "flex",
        flexDirection: "column",
        padding: 0,
        borderRadius: 6,
        borderTop: `5px solid ${bar.background}`,
        background: "var(--paper)",
        color: "var(--ink)",
        boxShadow: selected ? "0 0 0 3px var(--spot)" : "var(--shadow-hard)",
        transform: selected ? "translateY(-6px)" : undefined,
        cursor: "grab",
        overflow: "hidden",
        opacity: playable || choosing ? 1 : 0.78,
      })}
      onPointerDown={(e) => {
        tip.onPointerDown(e);
        if (!pressCard(store, uid as CardUid, e.currentTarget, false) || (choosing && !now)) return;
        startPress(store, () => currentModel(store), uid as CardUid, "hand", e.nativeEvent, r);
      }}
      onClick={(e) => {
        if (chooseKey !== null) {
          if (drag.chooses(uid as CardUid, e)) store.press(chooseKey);
        } else if (drag.meant(uid as CardUid) && (!choosing || now)) store.select(uid as CardUid);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          if (chooseKey !== null) store.press(chooseKey);
          else store.select(uid as CardUid);
        }
      }}
    >
      {picture > 0 && (
        <span data-tab-picture={raw.card} aria-hidden="true" style={{ flex: "none", height: picture, overflow: "hidden", borderBottom: "1px solid var(--ink)" }}>
          <Art assetKey={`card/${raw.card}`} act={m.act} within={{ w: r.w, h: picture }} />
        </span>
      )}
      {strip && (
        <span className="display" data-goes={goes} aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: high, background: "var(--spot)", color: "var(--on-spot)", fontSize: high - 1, lineHeight: `${high}px`, textAlign: "center" }}>
          {goes}
        </span>
      )}
      <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: beside ? "flex-start" : "center", gap: beside || r.w < 84 ? 1 : 2, padding: beside ? "1px 2px 0" : r.w < 84 ? "2px 4px 2px 5px" : "3px 5px 3px 6px" }}>
        <span className="display" data-tab-cost={raw.cost ?? ""} aria-hidden="true" style={{ position: "absolute", left: beside || onPicture ? 2 : 5, top: onPicture ? -disc - (strip ? 1 : 3) : beside ? 1 : 5, width: disc, height: disc, borderRadius: "50%", background: "var(--cost)", color: "var(--on-cost)", border: "1.5px solid var(--cost-ring)", display: "grid", placeItems: "center", fontSize: cost?.px ?? 12, lineHeight: 1 }}>
          {cost?.text ?? "–"}
        </span>
        {beside && (
          <span data-tab-symbols={raw.symbols.join(" ")} aria-hidden="true" style={{ flex: "none", display: "flex", alignItems: "center", paddingLeft: disc + 2, height: disc + 1 }}>
            {goes !== null && !strip ? <Goes word={goes} /> : drink !== undefined && drink.dead.length > 0 ? <DeadSymbols marks={drink} size={lines.size} /> : <Symbols symbols={raw.symbols} struck={raw.struck} size={lines.size} gap={1} lit={m.serves.lit} />}
          </span>
        )}
        {/* Regression (2026-12-24): only its first line stood clear of the cost, and a long name's second was under the disc ("ELIMINATION" read "NATION"). */}
        <TabName face={raw} size={beside ? PHONE.text : r.w >= 84 ? 14 : 13} room={`${r.w}|${r.h}|${lines.symbols}`} data={{ "data-tab-name": name }} style={beside ? { flex: 1, paddingLeft: 2 } : { flex: "0 1 auto", ...(r.w >= 84 ? { paddingLeft: disc + 3 } : onPicture ? {} : { textIndent: disc + 3 }) }} />
        {!beside && (
          <span data-tab-symbols={raw.symbols.join(" ")} aria-hidden="true" style={{ display: "flex", alignItems: "center", paddingLeft: r.w >= 84 ? disc + 3 : 0, height: 16, color: "var(--ink)" }}>
            {goes !== null && !strip ? <Goes word={goes} /> : drink !== undefined && drink.dead.length > 0 ? <DeadSymbols marks={drink} size={lines.size} /> : <Symbols symbols={raw.symbols} struck={raw.struck} size={lines.size} lit={m.serves.lit} />}
          </span>
        )}
      </div>
      {pending?.choice !== "scryPlace" && <SlotNo index={index} />}
      {/* Regression (a look at a phone, 2026-12-24): the Drunk badge said "Jab misses this turn", and of two Jabs neither was marked. */}
      <span className="enc-tab-marks">
        {/* Regression (a new player on a phone, 2026-12-28): Marked Deck gives a card for each Paired one, and only a held finger said which were. */}
        {slot.paired && (
          <span className="enc-tab-paired" data-paired-tab="true">
            <Sym name="link" size={12} />
          </span>
        )}
        {drink !== undefined && <MissStamp marks={drink} size={15} flat />}
        {props.tag !== undefined && <HandTagMark tag={props.tag} small />}
      </span>
    </div>
  );
}

/**
 * The raised card: its whole face over the stage above its tab, its controls beside it. While it is aimed, the face
 * steps aside so the stage and its targets show, and PICK A TARGET stays.
 */
export function RaisedFace(props: { readonly m: EncounterModel; readonly slot: HandSlot; readonly index: number; readonly tab: Rect; readonly spendable: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const keyWord = useInputKind() === "touch" ? "" : "P: ";
  const { m, slot, tab } = props;
  const uid = slot.uid;
  const raw = m.faceOf(uid);
  if (raw === null) return null;
  const face = "playable" in raw ? raw : null;
  const options = m.playsOf(uid);
  const control = playControl(options);
  const playable = face?.playable ?? control.kind !== "none";
  const aiming = snap.aiming === uid;
  // An open choice puts it on the case at once: that is all it can do.
  const now = askedOf(m).some((c) => c.card === uid);
  const marks = guideMarks(snap);
  const drink = drinkMarks(m, raw);
  // Regression (a player with a phone, 2026-12-24): the box that stops a man is small there, and with five men in the room
  // it lay under another's sign; the raised card had no press for it.
  // The foes it can be played on or given to, and the one the guided cellar marks: the face and its controls keep off their plates.
  const index = (u: number | null) => (u === null ? -1 : m.pv.enemies.findIndex((e) => e.uid === u));
  const stops = m.live && !aiming ? stopsOf(m, uid as CardUid) : [];
  const targets = [...new Set([...options.map((o) => o.target), ...stops.map((s) => s.uid)].map(index).filter((i) => i >= 0))];
  const marked = index(marks?.target ?? null);
  const raised = phoneRaisedRects(m.layout, tab, targets, marked >= 0 ? marked : null);
  const card = raised.face;
  // While it is aimed the controls are PICK A TARGET alone, over its own tab: beside the face they stood over the stage,
  // and a tap on an enemy behind them pressed SPEND (regression, the guided cellar by taps, step 6: Jab spent, not played).
  const controls = aiming ? { x: Math.max(8, Math.min(m.layout.endTurn.x - 8 - CONTROLS_W, tab.x + tab.w / 2 - CONTROLS_W / 2)), y: tab.y + tab.h - TAP, w: CONTROLS_W, h: TAP } : raised.controls;
  const left = raised.controls.x < card.x;
  const button = { minHeight: TAP, minWidth: TAP, width: "100%", padding: "0 8px", whiteSpace: "normal" as const, lineHeight: 1.05, pointerEvents: "auto" as const };
  return (
    <>
      {!aiming && (
        <div data-raised={uid} data-region="raised-card" onPointerDown={(e) => (m.enc.pending === null || now) && startPress(store, () => currentModel(store), uid as CardUid, "hand", e.nativeEvent, card, tab)} style={{ position: "absolute", left: card.x, top: card.y, width: card.w, height: card.h, touchAction: "none", zIndex: "var(--z-preview)", filter: "drop-shadow(0 6px 10px var(--shadow))" }}>
          <Card face={raw} act={m.act} w={card.w} h={card.h} trueSize uid={uid} playable={playable} paired={slot.paired} tips marks={drink} typeWord={false} textFloor={12} />
        </div>
      )}
      {/* The column takes no press of its own, only its controls: its empty room lies over the stage, where a tap is the
          stage's (a foe's figure or plate plays the card on it). */}
      <div data-card-controls={uid} className="enc-phone-controls" data-words="prompt" style={at(controls, { zIndex: "var(--z-preview)", display: "flex", flexDirection: "column", justifyContent: aiming ? "flex-end" : "flex-start", alignItems: left ? "flex-end" : "flex-start", gap: RAISED.gap, pointerEvents: "none" })}>
        {/* The close mark first, at the face's top: on the face it lay over the rarity's corner, so a tap on it opened
            "Uncommon" and the card stayed raised (unit hermark-phone, verify r1). */}
        {!aiming && (
          <span style={{ flex: "none", display: "flex", flexDirection: left ? "row-reverse" : "row", gap: RAISED.gap, width: "100%" }}>
            <button type="button" data-control="put-back" aria-label={`Put ${cardName(raw)} back`} onClick={() => store.select(null)} style={{ flex: "none", width: TAP, height: TAP, minHeight: TAP, minWidth: TAP, padding: 0, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 20, lineHeight: 1, pointerEvents: "auto" }}>
              ×
            </button>
            {stops.length === 1 && <StopPress stop={stops[0]!} card={uid as CardUid} style={{ ...button, flex: 1, width: "auto", padding: "0 4px" }} />}
            {stops.length > 1 && (
              <span style={{ display: "flex", flex: 1, pointerEvents: "auto" }}>
                <UiButton onClick={() => store.aim(uid as CardUid, true)} data={{ "stop-asks": String(uid) }}>
                  {stops.every((s) => s.word === stops[0]!.word) ? stops[0]!.word : "STOP"}
                </UiButton>
              </span>
            )}
          </span>
        )}
        {!aiming && control.kind === "play" && (
          <ActionButton keyboardOnly actionKey={control.key} style={button}>
            {keyWord}PLAY ▲
          </ActionButton>
        )}
        {!aiming && control.kind === "playOn" && (
          <ActionButton keyboardOnly actionKey={control.key} style={button}>
            {keyWord}PLAY ON {m.enemyName(control.target).toUpperCase()}
          </ActionButton>
        )}
        {(aiming || control.kind === "aim") && (
          <span style={{ display: "flex", minHeight: TAP, width: "100%", pointerEvents: "auto" }}>
            {/* Aimed, a tap on it puts the card back. */}
            <UiButton onClick={() => (aiming ? store.select(null) : store.aim(uid as CardUid))} selected={aiming} data={{ aim: String(uid), ...(marks?.card === uid && !aiming ? { guide: "aim" } : {}) }}>
              {aiming ? "PICK A TARGET ×" : "AIM ▲"}
            </UiButton>
          </span>
        )}
        {now && (
          <ActionButton actionKey={nowKey(uid, null)} style={button}>
            SPEND ▸
          </ActionButton>
        )}
        {!aiming && !now && control.kind === "none" && (
          <span className="paper" data-cannot-play={uid} style={WHY}>
            <Words text={cannotPlay(face)} />
          </span>
        )}
        {/* Regression (a player by thumb, 2026-12-28): three cards drew one, or filled nothing, and why stood only in the panel a hold opens. */}
        {!aiming && !now && playable && face?.less !== undefined && (
          <span className="paper" data-does-less={uid} style={{ ...WHY, order: 1, width: CONTROLS_W * 1.5 }}>
            <Words text={face.less} />
          </span>
        )}
        {!aiming && props.spendable && (
          <span style={{ display: "flex", minHeight: TAP, width: "100%", pointerEvents: "auto" }}>
            <SpendPress m={m} uid={uid} />
          </span>
        )}
      </div>
    </>
  );
}

/** Gives the one man it stops the raised card, as his box does. The arrow is the one before a move he makes only next turn. */
function StopPress(props: { readonly stop: Stops; readonly card: CardUid; readonly style: CSSProperties }) {
  const { uid, ahead, word } = props.stop;
  return (
    <ActionButton actionKey={answerKey(uid, props.card, ahead)} style={props.style}>
      <span data-stop-press={uid} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        {word}
        {ahead && <Sym name="chevron" size={16} />}
      </span>
    </ActionButton>
  );
}
