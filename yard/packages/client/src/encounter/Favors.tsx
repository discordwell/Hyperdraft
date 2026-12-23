// Who owes you one (core engine/favors.ts), as calling cards at the foot of the left margin. A press raises his card, its
// words in sight, with ASK or AIM and SPEND beside it, and a press again puts it back; a drag throws him at somebody or
// at the room, or lays him in a spend slot for the three symbols he shows, as a hand card's does. Looking asks nobody.

import type { CSSProperties } from "react";
import type { CardUid, HandCardView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { PHONE } from "../shared/layout/phone.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import { dragOf, startPress } from "./drag.ts";
import { cannotPlay } from "./HandCard.tsx";
import type { EncounterModel } from "./model.ts";
import { currentModel } from "./model.ts";
import { RaisedFace } from "./PhoneHand.tsx";
import { at } from "./place.ts";
import { playControl } from "./targeting.ts";

/** The rows' places, the first at the foot of the margin. More than three on a phone, which only a deal's longer rack holds, stand in two columns. */
export function favorRects(m: EncounterModel, n: number): readonly Rect[] {
  const { inPlay, phone, u } = m.layout;
  const h = phone === true ? PHONE.tap : 32 * u;
  const two = phone === true && n > 3;
  const w = two ? 92 : Math.min(inPlay.w, phone === true ? 110 : 172 * u);
  const rows = two ? Math.ceil(n / 2) : n;
  return Array.from({ length: n }, (_, i) => ({ x: inPlay.x + Math.floor(i / rows) * (w + 4), y: inPlay.y + inPlay.h - ((i % rows) + 1) * (h + 4), w, h }));
}

export function Favors(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const store = useStore();
  const snap = useSnap();
  const rack = m.live ? (m.enc.rack ?? []) : [];
  if (rack.length === 0) return null;
  const rects = favorRects(m, rack.length);
  const top = rects.reduce((a, r) => (r.y < a.y ? r : a));
  const raised = rack.findIndex((f) => f.card.uid === snap.selected);
  const spendable = store.spendable();
  return (
    <div data-region="favors">
      <div className="enc-line enc-panel" style={{ position: "absolute", left: top.x, top: top.y - 22, padding: "0 4px", boxShadow: "none", zIndex: "var(--z-live)" }}>
        {rack.length === 1 ? "OWES YOU ONE" : "OWE YOU ONE"}
      </div>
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
  const tip = useTip({ page: "t:favor", title: face.name, line: `${face.text} Once, any time on your turn, for nothing. Or spend him on the case: ${face.symbols.length} ${face.symbols[0] ?? ""}.` }, { acts: true });
  const flying = drag.get()?.uid === uid || drag.getBack()?.uid === uid;
  const style: CSSProperties = {
    zIndex: "var(--z-live)", display: "flex", alignItems: "center", padding: `0 ${phone ? 6 : 10}px`, textAlign: "left", fontSize: phone ? PHONE.text : "var(--fs-md)", lineHeight: 1.05, cursor: "grab",
    borderRadius: 3, border: "var(--stroke-hair) solid var(--ink)", borderBottomWidth: 4, borderBottomColor: "var(--aim-line)", minHeight: 0, touchAction: "none",
    outline: props.raised ? "3px solid var(--aim-ring)" : undefined, opacity: flying || props.staged ? 0.35 : face.playable ? 1 : 0.7,
  };
  // A thrown card is held by its middle, whatever part of the calling card was taken.
  const held: Rect = { x: rect.x + rect.w / 2 - m.layout.card.w / 2, y: rect.y + rect.h / 2 - m.layout.card.h / 2, w: m.layout.card.w, h: m.layout.card.h };
  return (
    <button
      type="button" {...tip} className="paper display" data-favor={face.card} data-card-uid={uid} data-select={uid} aria-pressed={props.raised} aria-label={`${face.name} owes you one. ${face.text}`} style={at(rect, style)}
      onPointerDown={(e) => {
        tip.onPointerDown?.(e);
        if (m.enc.pending === null) startPress(store, () => currentModel(store), uid, "hand", e.nativeEvent, held);
      }}
      onClick={() => {
        if (!drag.swallowClick) store.select(uid);
      }}
    >
      <span style={{ flex: 1, overflow: "hidden", whiteSpace: "nowrap" }}>{face.name.toUpperCase()}</span>
      {face.symbols[0] !== undefined && <Sym name={CARD_SYMBOL[face.symbols[0]]} size={phone ? 14 : 18 * m.layout.u} />}
    </button>
  );
}

/** The raised card on the desk: beside its calling card, its foot no lower than the margin's, its control under it. */
function Raised(props: { readonly m: EncounterModel; readonly face: HandCardView; readonly rect: Rect; readonly spendable: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { m, face, rect } = props;
  const { card, inPlay, u } = m.layout;
  const control = playControl(m.playsOf(face.uid));
  const foot = 40 * u;
  const y = Math.min(rect.y, inPlay.y + inPlay.h - card.h - foot);
  const aiming = snap.aiming === face.uid;
  return (
    <div data-raised={face.uid} style={{ position: "absolute", left: rect.x + rect.w + 10, top: y, width: card.w, zIndex: "var(--z-preview)" }}>
      <Card face={face} act={m.act} w={card.w} h={card.h} trueSize uid={face.uid as CardUid} playable={face.playable} tips typeWord={false} />
      <div data-card-controls={face.uid} data-words="prompt" style={{ display: "flex", marginTop: 4, height: foot - 4 }}>
        {control.kind === "play" && (
          <ActionButton actionKey={control.key} style={{ flex: 1 }}>
            ASK ▲
          </ActionButton>
        )}
        {control.kind === "playOn" && (
          <ActionButton actionKey={control.key} style={{ flex: 1, whiteSpace: "nowrap" }}>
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
        {control.kind === "none" && (
          <span className="paper small" data-cannot-play={face.uid} style={{ flex: 1, padding: "4px 6px", border: "var(--stroke-hair) dashed var(--ink)" }}>
            {cannotPlay(face)}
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
