// The encounter screen (SPEC §5): the case band across the top, a full-width
// stage, then the window column, the hand and the spend clip. Labels come from
// the newest encounter observation, numbers from the presented View, and
// every preview from the core run on a public sample.

import { useMemo, useState, useSyncExternalStore } from "react";
import type { CardDef, EnemyId } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Frame } from "../shared/layout/screens.ts";
import { playPose } from "../shared/theme/poses.ts";
import { MarginNoteSlot } from "../shared/ui/MarginNoteSlot.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import type { StageScene } from "../stage/scene.ts";
import { StageCanvas } from "../stage/StageCanvas.tsx";
import { CaseBand } from "./CaseBand.tsx";
import { ChoiceBanner } from "./ChoiceBanner.tsx";
import { dragOf } from "./drag.ts";
import { DragLayer } from "./DragLayer.tsx";
import { EnemyPlates } from "./EnemyPlate.tsx";
import { forecast } from "./forecast.ts";
import { FxLayer } from "./fx/FxLayer.tsx";
import { fxOf } from "./fx/fx.ts";
import { Hand } from "./Hand.tsx";
import { InPlayRail } from "./InPlayRail.tsx";
import { EncounterInspect } from "./Inspect.tsx";
import { IntentLane } from "./IntentLane.tsx";
import { LeftColumn } from "./LeftColumn.tsx";
import { encounterModel, rememberModel } from "./model.ts";
import { at } from "./place.ts";
import { PlayerPlate } from "./PlayerPlate.tsx";
import { ScenePlaque } from "./ScenePlaque.tsx";
import { ScryTray } from "./ScryTray.tsx";
import { SpendClip } from "./SpendClip.tsx";
import { ENCOUNTER_CSS } from "./styles.ts";
import { hpCuts, playAfter } from "./targeting.ts";

export function EncounterScreen(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const fx = fxOf(store);
  const drag = dragOf(store);
  const spendingKey = useSyncExternalStore(fx.subscribe, fx.getSpendingKey, fx.getSpendingKey);
  const dragging = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const [reduced] = useState(() => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true);
  const away = useMemo(() => new Set(spendingKey === "" ? [] : spendingKey.split(",").map(Number)), [spendingKey]);
  const m = encounterModel(snap, props.frame, away);
  const session = store.currentSession();
  if (m !== null) {
    fx.setScene(m.enc, m.faceOf, m.playPoint);
    rememberModel(store, m);
  }
  const settled = m !== null && m.live && !snap.busy;
  const spend = settled ? (session?.previewSpend(snap.staging.spend, snap.staging.optionalFirst) ?? null) : null;
  const ahead = spend === null || m === null ? null : forecast(spend, m.enc, snap.staging.spend);
  // The card whose play the screen previews: the one being dragged, else the selected one.
  const previewUid = dragging?.uid ?? snap.selected;
  const options = m !== null && previewUid !== null && settled ? m.playsOf(previewUid) : [];
  const cuts = hpCuts(settled ? session : null, options);
  const playKey = dragging?.target != null ? (options.find((o) => o.target === dragging.target)?.key ?? null) : options.length === 1 ? options[0]!.key : null;
  const after = settled ? playAfter(session, playKey) : null;
  const aimKeys = new Map<number, string>();
  if (snap.aiming !== null) for (const o of options) if (o.target !== null) aimKeys.set(o.target, o.key);
  const content = store.game.content;
  const scene: StageScene | null = useMemo(() => {
    if (m === null) return null;
    const stage = m.layout.stage;
    return {
      width: stage.w,
      height: stage.h,
      act: m.act,
      caseId: m.enc.case.id,
      augie: { feet: { x: m.layout.augie.feet.x - stage.x, y: m.layout.augie.feet.y - stage.y }, height: m.layout.augie.height },
      enemies: m.pv.enemies.map((e, i) => {
        const def = m.enc.enemies.find((x) => x.uid === e.uid)?.enemy;
        const role = def === undefined ? "minion" : (content.enemies[def as EnemyId]?.role ?? "minion");
        const feet = m.layout.enemyFeet[i] ?? { x: 0, y: 0 };
        return { uid: e.uid, id: def ?? "goon", role, feet: { x: feet.x - stage.x, y: feet.y - stage.y }, height: m.layout.personHeight, slotWidth: m.layout.enemySlots[i]?.w ?? 100 };
      }),
      poseOfPlay: (uid) => {
        const id = m.faceOf(uid)?.card;
        const def: CardDef | undefined = id === undefined ? undefined : content.cards[id];
        return def === undefined ? "book" : playPose(def, false);
      },
      reducedMotion: snap.settings.motion === "reduced" || (snap.settings.motion === "system" && reduced),
    };
  }, [m?.act, m?.enc.case.id, m?.layout, m?.pv.enemies, snap.settings.motion]);
  if (m === null || scene === null) return null;
  const spendable = store.spendable();
  return (
    <div data-region="encounter" style={{ position: "absolute", inset: 0 }}>
      <style>{ENCOUNTER_CSS}</style>
      <RunBar hideHp style={at(m.layout.runBar)} />
      <CaseBand m={m} preview={spend} />
      <StageCanvas rect={m.layout.stage} scale={props.frame.scale} scene={scene} />
      <InPlayRail m={m} />
      <ScenePlaque m={m} />
      <IntentLane m={m} />
      <PlayerPlate m={m} />
      <EnemyPlates m={m} aimKeys={aimKeys} cut={cuts} />
      <div data-region="bottom" style={at(m.layout.bottom, { borderTop: "var(--stroke-hair) solid var(--paper)", pointerEvents: "none" })} />
      <LeftColumn m={m} after={after} />
      <Hand m={m} />
      <SpendClip m={m} forecast={ahead} after={after} />
      <ScryTray m={m} />
      <ChoiceBanner m={m} />
      <FxLayer act={m.act} />
      <DragLayer m={m} spendable={spendable} />
      {snap.inspect !== null && <EncounterInspect m={m} target={snap.inspect} />}
      {snap.mode === "guided" && (
        <div style={{ position: "absolute", left: m.layout.inPlay.x, top: m.layout.inPlay.y + m.layout.inPlay.h, zIndex: "var(--z-preview)" }}>
          <MarginNoteSlot id="guided">{snap.suggested !== null ? `Next: ${store.nameOf(snap.suggested)}` : snap.status}</MarginNoteSlot>
        </div>
      )}
    </div>
  );
}
