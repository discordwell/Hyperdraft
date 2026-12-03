// The encounter screen (SPEC §5): the case band across the top, a full-width
// stage, then the window column, the hand and the spend clip. Labels come from
// the newest encounter observation, numbers from the presented View.

import { useMemo, useState } from "react";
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
import { EnemyPlates } from "./EnemyPlate.tsx";
import { Hand } from "./Hand.tsx";
import { InPlayRail } from "./InPlayRail.tsx";
import { EncounterInspect } from "./Inspect.tsx";
import { IntentLane } from "./IntentLane.tsx";
import { LeftColumn } from "./LeftColumn.tsx";
import { encounterModel } from "./model.ts";
import { at } from "./place.ts";
import { PlayerPlate } from "./PlayerPlate.tsx";
import { ScenePlaque } from "./ScenePlaque.tsx";
import { ScryTray } from "./ScryTray.tsx";
import { SpendClip } from "./SpendClip.tsx";
import { hpCuts } from "./targeting.ts";

export function EncounterScreen(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const [reduced] = useState(() => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true);
  const m = encounterModel(snap, props.frame);
  const session = store.currentSession();
  const preview = m !== null && m.live && !snap.busy ? (session?.previewSpend(snap.staging.spend, snap.staging.optionalFirst) ?? null) : null;
  const selectedPlays = m !== null && snap.selected !== null ? m.playsOf(snap.selected) : [];
  const aimKeys = useMemo(() => {
    const out = new Map<number, string>();
    if (snap.aiming !== null) for (const o of selectedPlays) if (o.target !== null) out.set(o.target, o.key);
    return out;
  }, [snap.aiming, selectedPlays]);
  const cuts = snap.busy ? new Map<number, number>() : hpCuts(session, selectedPlays);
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
  return (
    <div data-region="encounter" style={{ position: "absolute", inset: 0 }}>
      <RunBar hideHp style={at(m.layout.runBar)} />
      <CaseBand m={m} preview={preview} />
      <StageCanvas rect={m.layout.stage} scale={props.frame.scale} scene={scene} />
      <InPlayRail m={m} />
      <ScenePlaque m={m} />
      <IntentLane m={m} />
      <PlayerPlate m={m} />
      <EnemyPlates m={m} aimKeys={aimKeys} cut={cuts} />
      <div data-region="bottom" style={at(m.layout.bottom, { borderTop: "var(--stroke-hair) solid var(--paper)", pointerEvents: "none" })} />
      <LeftColumn m={m} />
      <Hand m={m} />
      <SpendClip m={m} preview={preview} />
      <ScryTray m={m} />
      <ChoiceBanner m={m} />
      {snap.inspect !== null && <EncounterInspect m={m} target={snap.inspect} />}
      {snap.mode === "guided" && (
        <div style={{ position: "absolute", left: m.layout.inPlay.x, top: m.layout.inPlay.y + m.layout.inPlay.h, zIndex: "var(--z-preview)" }}>
          <MarginNoteSlot id="guided">{snap.suggested !== null ? `Next: ${store.nameOf(snap.suggested)}` : snap.status}</MarginNoteSlot>
        </div>
      )}
    </div>
  );
}
