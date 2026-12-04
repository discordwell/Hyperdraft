// A card in the hand (SPEC §6.1, §6.3). Press the upper part to select it and
// PLAY (PLAY ON one target, or AIM) and SPEND stand above it; press its spend
// band to stage it in one press; or drag it up to the stage to play it, or
// right to the clip or the case to spend it. A staged card leaves an empty,
// labelled slot. During a hand choice each card shows CHOOSE instead. A drawn
// card slides in from the pile as its draw cue plays.
//
// owner 2026-12-02, BRIEF §5: a card is played for its effect or spent for its
// symbols; a few premium cards do both.

import { useRef } from "react";
import type { CardUid, HandCardView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import { dragOf, startPress } from "./drag.ts";
import { ease, fxOf, lerpRect } from "./fx/fx.ts";
import { guideMarks } from "./guide.ts";
import type { EncounterModel, HandSlot } from "./model.ts";
import { currentModel } from "./model.ts";
import { blurSentence, blurWords } from "./bill.ts";
import { at } from "./place.ts";
import { playControl } from "./targeting.ts";

/** The key that selects the card in slot `index` (SPEC §6.12): 1 to 9, then 0. */
export function slotKey(index: number): string {
  return index === 9 ? "0" : String(index + 1);
}

/** Why a card cannot be played, in a sentence: the core's reason (request K5's field, `why`). */
export function cannotPlay(face: HandCardView | null): string {
  if (face === null || face.why === null) return "You cannot play this now.";
  return `Cannot play: ${face.why}.`;
}

export function HandCard(props: { readonly m: EncounterModel; readonly slot: HandSlot; readonly index: number; readonly rect: Rect; readonly spendable: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const fx = fxOf(store);
  const drag = dragOf(store);
  const { m, slot, index } = props;
  const uid = slot.uid;
  const raw = m.faceOf(uid);
  const face = raw !== null && "playable" in raw ? raw : null;
  const longPress = useRef<ReturnType<typeof setTimeout> | null>(null);
  if (raw === null) return null;
  const pending = m.live ? m.enc.pending : null;
  const choosing = pending !== null && pending.choice !== "scryPlace";
  const selected = snap.selected === uid;
  // Hidden while it is carried, and while it springs back from a drop nothing took.
  const dragging = drag.get()?.uid === uid || drag.getBack()?.uid === uid;
  const marks = guideMarks(snap);

  if (slot.staged) {
    return (
      <button type="button" className="enc-ghost" data-ghost-uid={uid} onClick={() => store.unstage(uid)} aria-label={`${raw.name} is in the clip. Return it to the hand.`} style={at(props.rect, { zIndex: 1, background: "var(--panel)", textTransform: "none", minHeight: 0 })}>
        <span className="enc-slot-no">{slotKey(index)}</span>
        <span className="display small">IN THE CLIP</span>
        <span className="display">{raw.name}</span>
        <Symbols symbols={raw.symbols} size={16} />
        <span className="small">press to return</span>
      </button>
    );
  }

  let r = props.rect;
  let faceDown = false;
  const arrival = fx.arrival(uid);
  if (arrival !== null) {
    const p = (fx.now() - arrival.t0) / Math.max(1, arrival.t1 - arrival.t0);
    r = lerpRect({ ...arrival.from, w: r.w, h: r.h }, r, ease(p));
    faceDown = arrival.faceDown && p < 0.4;
  }
  const options = m.playsOf(uid);
  const control = playControl(options);
  const playable = face?.playable ?? control.kind !== "none";
  const cardW = r.w;
  const ctlW = Math.max(cardW, 232);
  const ctlLeft = Math.min(Math.max(-(ctlW - cardW) / 2, m.layout.hand.x - r.x), m.layout.hand.x + m.layout.hand.w - r.x - ctlW);
  const stage = props.spendable && !choosing ? () => store.stage(uid as CardUid) : undefined;
  // Rules 166-170: a Blurred card says what it can still do; while Reeling, an Attack card says it misses.
  const bill = m.live ? m.enc.bill : null;
  const blurred = face?.blurred === true && bill !== null ? blurWords(bill.blurred) : undefined;
  // A Blurred Attack that cannot be played cannot miss; under Iron Liver it can, and its text says so.
  const misses = bill !== null && bill.reeling && raw.type === "attack" && (blurred === undefined || bill.blurred.playExtra !== null);
  const chooseKey = choosing ? keyOf(m.obs, "chooseCard", (a) => a.card === uid) : null;
  return (
    <div
      className="enc-hand-card"
      data-card-uid={uid}
      data-hand-uid={uid}
      data-staged="false"
      data-selected={selected ? "true" : undefined}
      data-guide={marks?.card === uid ? "play" : marks?.spend.includes(uid) === true ? "spend" : undefined}
      style={at(r, { zIndex: selected || dragging ? "var(--z-preview)" : 2 + index })}
    >
      {selected && !choosing && (
        // The selected card's controls sit on its own foot: the plates stand right over the hand since the stage shows
        // the whole picture (the maintainer's ruling, 2026-12-03), and controls over the card would hide a plate's
        // preview cut.
        <div className="row" data-card-controls={uid} style={{ position: "absolute", bottom: 3, left: ctlLeft, width: ctlW, gap: 4, flexWrap: "nowrap", alignItems: "stretch", zIndex: 2 }}>
          {control.kind === "play" && (
            <ActionButton actionKey={control.key} style={{ flex: 1 }}>
              PLAY ▲
            </ActionButton>
          )}
          {control.kind === "playOn" && (
            <ActionButton actionKey={control.key} style={{ flex: 1, whiteSpace: "nowrap" }}>
              PLAY ON {m.enemyName(control.target).toUpperCase()}
            </ActionButton>
          )}
          {control.kind === "aim" && (
            <span style={{ flex: 1, display: "flex" }}>
              <UiButton onClick={() => store.aim(uid as CardUid)} selected={snap.aiming === uid} data={{ aim: String(uid), ...(marks?.card === uid && snap.aiming !== uid ? { guide: "aim" } : {}) }}>
                {snap.aiming === uid ? "PICK A TARGET" : "AIM ▲"}
              </UiButton>
            </span>
          )}
          {control.kind === "none" && (
            <span className="paper small" data-cannot-play={uid} style={{ flex: 1, padding: "4px 6px", border: "var(--stroke-hair) dashed var(--ink)" }}>
              {cannotPlay(face)}
            </span>
          )}
          {props.spendable && (
            <UiButton onClick={() => store.stage(uid as CardUid)} data={{ "spend-selected": String(uid) }}>
              SPEND ▸
            </UiButton>
          )}
        </div>
      )}
      {choosing && (
        // CHOOSE sits on the spend band, which a choice cannot use; the rest of the card presses it too.
        <div style={{ position: "absolute", bottom: 3, left: 3, right: 3, height: r.w < 136 ? 30 : 34, zIndex: 1 }}>
          <ActionButton actionKey={chooseKey} style={{ width: "100%", height: "100%", minHeight: 0, borderWidth: "var(--stroke)", fontSize: "var(--fs-md)" }}>
            CHOOSE {slotKey(index)}
          </ActionButton>
        </div>
      )}
      <div
        className="enc-lift"
        role="button"
        tabIndex={0}
        aria-label={`${slotKey(index)}: ${raw.name}${raw.upgraded ? "+" : ""}, ${raw.type}, cost ${raw.cost ?? "none"}. ${raw.text} Symbols: ${raw.symbols.join(" ") || "none"}.${slot.paired ? " Paired." : ""}${blurred !== undefined && bill !== null ? ` ${blurSentence(bill.blurred)}` : ""}${misses ? " You are Reeling: played now, it misses (rule 170)." : ""}`}
        data-blurred={blurred !== undefined ? "true" : undefined}
        data-misses={misses ? "true" : undefined}
        data-select={uid}
        style={{ position: "relative", width: "100%", height: "100%", cursor: "grab", visibility: dragging ? "hidden" : "visible" }}
        onPointerDown={(e) => {
          if (choosing) return;
          longPress.current = setTimeout(() => store.inspect({ kind: "card", uid: uid as CardUid }), 400);
          const clear = () => {
            if (longPress.current !== null) clearTimeout(longPress.current);
            window.removeEventListener("pointerup", clear);
            window.removeEventListener("pointermove", clearOnMove);
          };
          const sx = e.clientX;
          const sy = e.clientY;
          const clearOnMove = (ev: PointerEvent) => {
            if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) clear();
          };
          window.addEventListener("pointerup", clear);
          window.addEventListener("pointermove", clearOnMove);
          startPress(store, () => currentModel(store), uid as CardUid, "hand", e.nativeEvent, r);
        }}
        onClick={() => {
          if (drag.swallowClick) return;
          if (chooseKey !== null) store.press(chooseKey);
          else if (!choosing) store.select(uid as CardUid);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            store.select(uid as CardUid);
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          store.inspect({ kind: "card", uid: uid as CardUid });
        }}
      >
        <Card face={raw} act={m.act} w={r.w} h={r.h} uid={uid} playable={playable} paired={slot.paired} temporary={fx.seen.temporary.has(uid as CardUid)} onSpend={stage === undefined ? undefined : () => !drag.swallowClick && stage()} tips faceDown={faceDown} blurred={blurred} misses={misses} />
        <span className="enc-slot-no" aria-hidden="true">
          {slotKey(index)}
        </span>
      </div>
    </div>
  );
}

