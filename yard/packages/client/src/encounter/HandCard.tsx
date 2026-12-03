// A card in the hand (SPEC §6.1, §6.3): press the upper part to select it, and
// PLAY (or PLAY ON, or AIM) and SPEND stand above it. The spend band is a
// one-press SPEND. During a hand choice each card shows CHOOSE instead.

import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import { CardFace } from "../shared/ui/CardFace.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { playControl } from "./targeting.ts";

export function HandCard(props: { readonly m: EncounterModel; readonly uid: CardUid; readonly paired: boolean; readonly index: number; readonly spendable: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { m, uid } = props;
  const r = m.layout.handCards[props.index];
  const face = m.faceOf(uid);
  if (r === undefined || face === null) return null;
  const selected = snap.selected === uid;
  const pending = m.live ? m.enc.pending : null;
  const choosing = pending !== null && pending.choice !== "scryPlace";
  const control = playControl(m.playsOf(uid));
  const playable = "playable" in face ? face.playable : control.kind !== "none";
  const lift = selected ? 16 : 0;
  const spendBand = props.spendable && !choosing ? (
    <UiButton onClick={() => store.stage(uid)} label={`Spend ${face.name}`} data={{ spend: String(uid) }}>
      SPEND
    </UiButton>
  ) : undefined;
  return (
    <div data-card-uid={uid} data-staged="false" data-selected={selected ? "true" : undefined} style={at({ ...r, y: r.y - lift }, { zIndex: selected ? "var(--z-preview)" : 1 })}>
      {selected && !choosing && (
        <div className="col" style={{ position: "absolute", bottom: "100%", left: 0, width: "100%", gap: 2 }}>
          {control.kind === "play" && <ActionButton actionKey={control.key}>PLAY</ActionButton>}
          {control.kind === "playOn" && <ActionButton actionKey={control.key}>PLAY ON {m.enemyName(control.target).toUpperCase()}</ActionButton>}
          {control.kind === "aim" && (
            <UiButton onClick={() => store.aim(uid)} selected={snap.aiming === uid} data={{ aim: String(uid) }}>
              AIM
            </UiButton>
          )}
          {control.kind === "none" && (
            <span className="small paper" style={{ padding: 2 }}>
              You cannot play this now.
            </span>
          )}
          {props.spendable && (
            <UiButton onClick={() => store.stage(uid)} data={{ "spend-selected": String(uid) }}>
              SPEND
            </UiButton>
          )}
        </div>
      )}
      {choosing && (
        <div style={{ position: "absolute", bottom: "100%", left: 0, width: "100%" }}>
          <ActionButton actionKey={keyOf(m.obs, "chooseCard", (a) => a.card === uid)}>CHOOSE</ActionButton>
        </div>
      )}
      <div
        role="button"
        tabIndex={0}
        aria-label={`${face.name}${face.upgraded ? "+" : ""}`}
        data-select={uid}
        onClick={() => store.select(uid)}
        onKeyDown={(e) => {
          if (e.key === "Enter") store.select(uid);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          store.inspect({ kind: "card", uid });
        }}
        style={{ cursor: "pointer", outline: selected ? "var(--stroke) solid var(--spot)" : undefined }}
      >
        <CardFace face={face} act={m.act} paired={props.paired} playable={playable} spendControl={spendBand} />
      </div>
    </div>
  );
}
