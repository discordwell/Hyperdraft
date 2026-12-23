// The hand on the phone form (DESIGN 1.1 rule 3; encounter-phone.ts): a row of tabs along the screen's foot, each
// card's cost, name and symbols in sight. A tap on a tab raises the card: its whole face over the stage, its rules at
// 12 px or more, and beside it what it can do (PLAY, AIM, SPEND), each a press. A tap on the tab again, or on the
// face's close mark, puts it back. Raising never plays. A tab is dragged up to the stage to play its card, or onto the
// clip or the case to spend it, as a desk card is; a hold reads the card and its upgrade (ui/Tip.tsx). A staged card leaves a
// dashed tab whose tap takes it back.

import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useInputKind } from "../shared/app/input.ts";
import { keyOf } from "../shared/app/legal.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import type { CardMarks } from "../shared/ui/card/Card.tsx";
import { BAR, Card } from "../shared/ui/card/Card.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { cardNow, cardWords } from "../shared/ui/card/words.ts";
import { useTip } from "../shared/ui/Tip.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { useVeil } from "./veil.ts";
import { dragOf, pressCard, startPress } from "./drag.ts";
import { guideMarks } from "./guide.ts";
import { Cuffs, pullsOf } from "./Hand.tsx";
import { cannotPlay, slotKey } from "./HandCard.tsx";
import type { HandTag } from "./Holds.tsx";
import { HandTagWords, handTags } from "./Holds.tsx";
import type { EncounterModel, HandSlot } from "./model.ts";
import { currentModel } from "./model.ts";
import { at } from "./place.ts";
import { playControl } from "./targeting.ts";
import { RAISED, phoneRaisedRects } from "../shared/layout/encounter-phone.ts";
import { PHONE } from "../shared/layout/phone.ts";

/** The raised face's controls column: wide enough for PLAY ON and a long enemy's name on two lines. */
const CONTROLS_W = RAISED.controls;
/** The least side of a press on the phone (DESIGN 1.1 sizes). */
const TAP = 44;

export function PhoneHand(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const store = useStore();
  const snap = useSnap();
  const spendable = store.spendable();
  const veiled = m.live && m.enc.pending?.choice === "scryPlace";
  const area = m.layout.hand;
  const veil = useVeil(m, m.layout.handCards);
  const tags = handTags(m);
  const pulls = new Set(m.live ? pullsOf(m) : []);
  const selected = m.hand.findIndex((h) => h.uid === snap.selected && !h.staged);
  return (
    <>
      <div data-region="hand" style={at(area, { pointerEvents: "none" })} />
      {veiled && <div {...veil} data-hand-veil="true" aria-hidden="true" style={at({ x: area.x, y: area.y - 4, w: area.w, h: area.h + 8 }, { zIndex: 20, background: "var(--ink)", opacity: 0.6 })} />}
      {m.hand.map((h, i) => {
        const r = m.layout.handCards[i];
        if (r === undefined) return null;
        return <PhoneTab key={h.uid} m={m} slot={h} index={i} rect={r} pulls={pulls.has(h.uid)} {...(tags.has(h.uid) ? { tag: tags.get(h.uid)! } : {})} />;
      })}
      {/* On the tabs' foot, clear of their names and symbols, and under a raised card. */}
      <Cuffs m={m} rectOf={(_, i) => m.layout.handCards[i]} side={20} hangs={0.8} />
      {selected >= 0 && m.layout.handCards[selected] !== undefined && <RaisedFace m={m} slot={m.hand[selected]!} index={selected} tab={m.layout.handCards[selected]!} spendable={spendable.has(m.hand[selected]!.uid)} />}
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

/** One card's tab: its cost, its name, its symbols. */
function PhoneTab(props: { readonly m: EncounterModel; readonly slot: HandSlot; readonly index: number; readonly rect: Rect; readonly pulls: boolean; readonly tag?: HandTag }) {
  const store = useStore();
  const snap = useSnap();
  const drag = dragOf(store);
  const { m, slot, index } = props;
  const uid = slot.uid;
  const raw = m.faceOf(uid);
  const tip = useTip(raw === null ? { title: "", line: "" } : cardWords(raw, cardNow(raw, slot.paired)));
  if (raw === null) return null;
  const r = props.rect;
  const pending = m.live ? m.enc.pending : null;
  const choosing = pending !== null && pending.choice !== "scryPlace";
  const chooseKey = choosing ? keyOf(m.obs, "chooseCard", (a) => a.card === uid) : null;
  const selected = snap.selected === uid;
  const dragging = drag.holds(uid as CardUid);
  const marks = guideMarks(snap);
  const face = "playable" in raw ? raw : null;
  const playable = face?.playable ?? playControl(m.playsOf(uid)).kind !== "none";
  const bar = BAR[raw.type];
  const lines = tabLines(r.w, raw.symbols.length);
  const beside = lines.symbols === "beside";
  const disc = beside ? DISC.narrow : DISC.wide;
  const name = `${raw.name}${raw.upgraded ? "+" : ""}`;
  if (slot.staged)
    return (
      <button type="button" className="enc-ghost" data-ghost-uid={uid} onClick={() => store.unstage(uid as CardUid)} aria-label={`${name} is in a spend slot. Return it to the hand.`} style={at(r, { zIndex: 1, minHeight: 0, minWidth: 0, padding: "2px 4px", borderRadius: 6, fontSize: 12, lineHeight: 1.1, overflow: "hidden", textAlign: "left" })}>
        <span className="display" style={{ opacity: 0.7, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {name}
        </span>
      </button>
    );
  return (
    <div
      {...tip}
      className="enc-hand-card enc-phone-tab"
      role="button"
      aria-label={`${slotKey(index)}: ${name}, ${raw.type}, cost ${raw.cost ?? "none"}. ${raw.text} Symbols: ${raw.symbols.join(" ") || "none"}.${slot.paired ? " Paired." : ""}`}
      aria-pressed={selected}
      data-card-uid={uid}
      data-hand-uid={uid}
      data-select={uid}
      data-staged="false"
      data-selected={selected ? "true" : undefined}
      data-pulls={props.pulls ? (dragging || selected ? "now" : "true") : undefined}
      data-playable={playable ? "true" : "false"}
      data-guide={marks?.card === uid ? "play" : marks?.spend.includes(uid) === true ? "spend" : undefined}
      style={at(r, {
        zIndex: selected ? 3 : 2,
        visibility: dragging ? "hidden" : "visible",
        display: "flex",
        flexDirection: "column",
        justifyContent: beside ? "flex-start" : "center",
        gap: beside ? 1 : 2,
        padding: beside ? "1px 2px 0" : "3px 5px 3px 6px",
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
        if (!pressCard(store, uid as CardUid, e.currentTarget, false) || choosing) return;
        startPress(store, () => currentModel(store), uid as CardUid, "hand", e.nativeEvent, r);
      }}
      onClick={() => {
        if (!drag.meant(uid as CardUid)) return;
        if (chooseKey !== null) store.press(chooseKey);
        else if (!choosing) store.select(uid as CardUid);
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
      <span className="display" data-tab-cost={raw.cost ?? ""} aria-hidden="true" style={{ position: "absolute", left: beside ? 2 : 5, top: beside ? 1 : 5, width: disc, height: disc, borderRadius: "50%", background: "var(--cost)", color: "var(--on-cost)", border: "1.5px solid var(--cost-ring)", display: "grid", placeItems: "center", fontSize: beside ? 11 : 12, lineHeight: 1 }}>
        {raw.cost ?? "–"}
      </span>
      {beside && (
        <span data-tab-symbols={raw.symbols.join(" ")} aria-hidden="true" style={{ flex: "none", display: "flex", alignItems: "center", paddingLeft: disc + 2, height: disc + 1 }}>
          <Symbols symbols={raw.symbols} struck={raw.struck} size={lines.size} gap={1} lit={m.serves.lit} />
        </span>
      )}
      <span className="display" data-tab-name={name} style={{ lineHeight: 1.05, minWidth: 0, overflow: "hidden", ...(beside ? { fontSize: PHONE.text, paddingLeft: 2, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" } : { fontSize: r.w >= 84 ? 14 : 13, textIndent: disc + 3, whiteSpace: "nowrap", textOverflow: "ellipsis" }) }}>
        {name}
      </span>
      {!beside && (
        <span data-tab-symbols={raw.symbols.join(" ")} aria-hidden="true" style={{ display: "flex", alignItems: "center", paddingLeft: r.w >= 84 ? disc + 3 : 0, height: 16, color: "var(--ink)" }}>
          {choosing && pending !== null ? <span className="display" style={{ fontSize: 12 }}>{pending.choice === "topdeck" ? "ON TOP" : "EXHAUST"}</span> : <Symbols symbols={raw.symbols} struck={raw.struck} size={lines.size} lit={m.serves.lit} />}
        </span>
      )}
      {pending?.choice !== "scryPlace" && (
        <span className="enc-slot-no keycap" aria-hidden="true">
          {slotKey(index)}
        </span>
      )}
      {props.tag !== undefined && <HandTagWords tag={props.tag} small />}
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
  const marks = guideMarks(snap);
  const drink: CardMarks | undefined =
    m.live && face !== null && (face.miss !== null || face.deadSymbols.length > 0 || face.refused)
      ? { miss: face.miss, missPaid: m.enc.drinking.relief.missPaid, dead: face.deadSymbols, deadSpendsWild: m.enc.drinking.relief.deadSpendsWild, refused: face.refused }
      : undefined;
  // The foes it can be played on, and the one the guided cellar marks: the face and its controls keep off their plates.
  const index = (u: number | null) => (u === null ? -1 : m.pv.enemies.findIndex((e) => e.uid === u));
  const targets = [...new Set(options.map((o) => index(o.target)).filter((i) => i >= 0))];
  const marked = index(marks?.target ?? null);
  const raised = phoneRaisedRects(m.layout, tab, targets, marked >= 0 ? marked : null);
  const card = raised.face;
  // While it is aimed the controls are PICK A TARGET alone, over its own tab: beside the face they stood over the stage,
  // and a tap on an enemy behind them pressed SPEND (regression, the guided cellar by taps, step 6: Jab spent, not played).
  const controls = aiming ? { x: Math.max(8, Math.min(m.layout.endTurn.x - 8 - CONTROLS_W, tab.x + tab.w / 2 - CONTROLS_W / 2)), y: tab.y + tab.h - TAP, w: CONTROLS_W, h: TAP } : raised.controls;
  const button = { minHeight: TAP, minWidth: TAP, width: "100%", padding: "0 8px", whiteSpace: "normal" as const, lineHeight: 1.05, pointerEvents: "auto" as const };
  return (
    <>
      {!aiming && (
        <div data-raised={uid} data-region="raised-card" style={{ position: "absolute", left: card.x, top: card.y, width: card.w, height: card.h, zIndex: "var(--z-preview)", filter: "drop-shadow(0 6px 10px var(--shadow))" }}>
          <Card face={raw} act={m.act} w={card.w} h={card.h} trueSize uid={uid} playable={playable} paired={slot.paired} tips marks={drink} typeWord={false} textFloor={12} />
        </div>
      )}
      {/* The column takes no press of its own, only its controls: its empty room lies over the stage, where a tap is the
          stage's (a foe's figure or plate plays the card on it). */}
      <div data-card-controls={uid} className="enc-phone-controls" data-words="prompt" style={at(controls, { zIndex: "var(--z-preview)", display: "flex", flexDirection: "column", justifyContent: aiming ? "flex-end" : "flex-start", alignItems: raised.controls.x < card.x ? "flex-end" : "flex-start", gap: RAISED.gap, pointerEvents: "none" })}>
        {/* The close mark first, at the face's top: on the face it lay over the rarity's corner, so a tap on it opened
            "Uncommon" and the card stayed raised (unit hermark-phone, verify r1). */}
        {!aiming && (
          <button type="button" data-control="put-back" aria-label={`Put ${raw.name} back`} onClick={() => store.select(null)} style={{ flex: "none", width: TAP, height: TAP, minHeight: TAP, minWidth: TAP, padding: 0, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 20, lineHeight: 1, pointerEvents: "auto" }}>
            ×
          </button>
        )}
        {control.kind === "play" && (
          <ActionButton keyboardOnly actionKey={control.key} style={button}>
            {keyWord}PLAY ▲
          </ActionButton>
        )}
        {control.kind === "playOn" && (
          <ActionButton keyboardOnly actionKey={control.key} style={button}>
            {keyWord}PLAY ON {m.enemyName(control.target).toUpperCase()}
          </ActionButton>
        )}
        {control.kind === "aim" && (
          <span style={{ display: "flex", minHeight: TAP, width: "100%", pointerEvents: "auto" }}>
            {/* Aimed, a tap on it puts the card back. */}
            <UiButton onClick={() => (aiming ? store.select(null) : store.aim(uid as CardUid))} selected={aiming} data={{ aim: String(uid), ...(marks?.card === uid && !aiming ? { guide: "aim" } : {}) }}>
              {aiming ? "PICK A TARGET ×" : "AIM ▲"}
            </UiButton>
          </span>
        )}
        {control.kind === "none" && (
          <span className="paper" data-cannot-play={uid} style={{ padding: "4px 6px", fontSize: 12, lineHeight: 1.2, border: "var(--stroke-hair) dashed var(--ink)", pointerEvents: "auto" }}>
            <Words text={cannotPlay(face)} />
          </span>
        )}
        {props.spendable && !aiming && (
          <span style={{ display: "flex", minHeight: TAP, width: "100%", pointerEvents: "auto" }}>
            <UiButton onClick={() => store.stage(uid as CardUid)} data={{ "spend-selected": String(uid) }}>
              SPEND ▸
            </UiButton>
          </span>
        )}
      </div>
    </>
  );
}
