// Who owes you one (core engine/favors.ts), as calling cards at the foot of the left margin. A press raises his card, its
// words in sight, with ASK or AIM and SPEND beside it, and a press again puts it back; a drag throws him at somebody or
// at the room, or lays him in a spend slot for the three symbols he shows, as a hand card's does. Looking asks nobody.

import type { CSSProperties } from "react";
import type { CardUid, HandCardView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { PHONE } from "../shared/layout/phone.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import { Fact } from "../run/parts.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import { favorLine } from "../shared/ui/His.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import { asText } from "../shared/theme/text.ts";
import { dragOf, startPress } from "./drag.ts";
import type { EncounterModel } from "./model.ts";
import { currentModel } from "./model.ts";
import { RaisedFace } from "./PhoneHand.tsx";
import { at } from "./place.ts";
import { playControl } from "./targeting.ts";
import { cannotPlay } from "./why.ts";
import { cardName } from "../shared/ui/card/words.ts";

export function Favors(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const store = useStore();
  const snap = useSnap();
  const rack = m.live ? (m.enc.rack ?? []) : [];
  if (rack.length === 0) return null;
  const { favors: rects, favorsHead: head } = m.layout;
  const raised = rack.findIndex((f) => f.card.uid === snap.selected);
  const spendable = store.spendable();
  return (
    <div data-region="favors">
      {head !== null && (
        <span className="enc-panel" style={{ position: "absolute", left: head.x, top: head.y, padding: "0 4px", boxShadow: "none", zIndex: "var(--z-live)" }}>
          <Fact sym="owed" n={rack.length} tone="spot" size={Math.max(16, 20 * m.layout.u)} tip={{ title: rack.length === 1 ? "Owes you one" : "They owe you one", line: "Ask any time on your turn, once, for nothing. Or spend the favor on the case." }} />
        </span>
      )}
      {rack.map((f, i) => (
        <CallingCard key={f.card.uid} m={m} face={f.card} rect={rects[i]!} raised={raised === i} staged={snap.staging.spend.includes(f.card.uid as CardUid)} />
      ))}
      {raised >= 0 &&
        (m.layout.phone === true ? (
          <RaisedFace m={m} slot={{ uid: rack[raised]!.card.uid, paired: false, staged: false }} index={0} tab={rects[raised]!} spendable={spendable.has(rack[raised]!.card.uid)} />
        ) : (
          <Raised m={m} face={rack[raised]!.card} rect={rects[raised]!} spendable={spendable.has(rack[raised]!.card.uid)} />
        ))}
    </div>
  );
}

function CallingCard(props: { readonly m: EncounterModel; readonly face: HandCardView; readonly rect: Rect; readonly raised: boolean; readonly staged: boolean }) {
  const store = useStore();
  const { m, face, rect } = props;
  const drag = dragOf(store);
  const uid = face.uid as CardUid;
  const phone = m.layout.phone === true;
  const tip = useTip({ page: `c:${face.card}`, title: cardName(face), line: favorLine(face.text, face.symbols) }, { acts: true });
  const flying = drag.holds(uid);
  const style: CSSProperties = {
    // Under the odd rule's slip, where that has no other place on a phone (Says.tsx): it takes no press, and goes back at the first.
    // Regression (seen on a phone, 2026-12-24): in 88 cases the cards of two who owed him one lay on the last row of the rule.
    zIndex: 1, display: "flex", alignItems: "center", padding: `0 ${phone ? 6 : 10}px`, textAlign: "left", fontSize: phone ? asText(PHONE.text) : "var(--fs-md)", lineHeight: 1.05, cursor: "grab",
    borderRadius: 3, border: "var(--stroke-hair) solid var(--ink)", borderBottomWidth: 4, borderBottomColor: "var(--aim-line)", minHeight: 0, touchAction: "none",
    outline: props.raised ? "3px solid var(--aim-ring)" : undefined, opacity: flying || props.staged ? 0.35 : face.playable ? 1 : 0.7,
  };
  return (
    <button
      type="button" {...tip} className="paper display" data-favor={face.card} data-card-uid={uid} data-select={uid} aria-pressed={props.raised} aria-label={`${cardName(face)} owes you one. ${face.text}`} style={at(rect, style)}
      onPointerDown={(e) => {
        tip.onPointerDown?.(e);
        if (m.enc.pending === null) startPress(store, () => currentModel(store), uid, "hand", e.nativeEvent, rect);
      }}
      onClick={() => {
        if (!drag.swallowClick) store.select(uid);
      }}
    >
      <span style={{ flex: 1, overflow: "hidden", whiteSpace: "nowrap" }}>{cardName(face).toUpperCase()}</span>
      {face.symbols[0] !== undefined && <Sym name={CARD_SYMBOL[face.symbols[0]]} size={phone ? 14 : 18 * m.layout.u} />}
    </button>
  );
}

/** The raised card on the desk: beside its calling card, its control under it, all of it between the run bar and the plates. */
function Raised(props: { readonly m: EncounterModel; readonly face: HandCardView; readonly rect: Rect; readonly spendable: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { m, face, rect } = props;
  const { card, playerPlate, runBar, u } = m.layout;
  const control = playControl(m.playsOf(face.uid));
  const foot = 40 * u;
  const y = Math.max(runBar.y + runBar.h + 6, Math.min(rect.y, playerPlate.y - 8 - card.h - foot));
  const aiming = snap.aiming === face.uid;
  return (
    <div data-raised={face.uid} style={{ position: "absolute", left: rect.x + rect.w + 10, top: y, width: card.w, zIndex: "var(--z-preview)" }}>
      <div style={{ cursor: "grab", touchAction: "none" }} onPointerDown={(e) => m.enc.pending === null && startPress(store, () => currentModel(store), face.uid as CardUid, "hand", e.nativeEvent, { x: rect.x + rect.w + 10, y, w: card.w, h: card.h }, rect)}>
        <Card face={face} act={m.act} w={card.w} h={card.h} trueSize uid={face.uid as CardUid} playable={face.playable} tips typeWord={false} />
      </div>
      {/* Why he can't be asked, beside his card: the row under it is one line high. */}
      {control.kind === "none" && (
        <span className="paper small" data-cannot-play={face.uid} style={{ position: "absolute", left: card.w + 8, top: 0, width: 190 * u, boxSizing: "border-box", padding: "4px 8px", border: "var(--stroke-hair) dashed var(--ink)" }}>
          {cannotPlay(face)}
        </span>
      )}
      <div data-card-controls={face.uid} data-words="prompt" style={{ display: "flex", marginTop: 4, height: foot - 4, width: "max-content", minWidth: card.w }}>
        {control.kind === "play" && (
          <ActionButton actionKey={control.key} style={{ flex: 1 }}>
            ASK ▲
          </ActionButton>
        )}
        {control.kind === "playOn" && (
          <ActionButton actionKey={control.key} style={{ flex: "1 0 auto", whiteSpace: "nowrap" }}>
            {m.enemyName(control.target).toUpperCase()} ▲
          </ActionButton>
        )}
        {control.kind === "aim" && (
          <span style={{ flex: 1, display: "flex" }}>
            <UiButton onClick={() => store.aim(face.uid as CardUid)} selected={aiming} data={{ aim: String(face.uid) }}>
              {aiming ? "PICK A TARGET" : "AIM ▲"}
            </UiButton>
          </span>
        )}
        {props.spendable && !aiming && (
          <UiButton onClick={() => store.stage(face.uid as CardUid)} data={{ "spend-selected": String(face.uid) }}>
            SPEND ▸
          </UiButton>
        )}
      </div>
    </div>
  );
}
