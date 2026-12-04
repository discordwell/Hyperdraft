// The encounter screen (SPEC §5): the case band across the top, a full-width
// stage, then the window column, the hand and the spend clip. Labels come from
// the newest encounter observation, numbers from the presented View, and
// every preview from the core run on a public sample.

import { useMemo, useState, useSyncExternalStore } from "react";
import { drunkFree } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Frame } from "../shared/layout/screens.ts";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { TipLayer } from "../shared/ui/Tip.tsx";
import type { StageScene } from "../stage/scene.ts";
import { sceneOf } from "../stage/scene.ts";
import { StageCanvas } from "../stage/StageCanvas.tsx";
import { stageFit } from "../stage/fit.ts";
import type { NoteFacts } from "../run/teach/notes.ts";
import { EncounterTeach, TEACH_CSS } from "../run/teach/Teach.tsx";
import { CaseBand } from "./CaseBand.tsx";
import { ChoiceBanner } from "./ChoiceBanner.tsx";
import { dragOf, parkedAt } from "./drag.ts";
import { AimLayer } from "./AimLayer.tsx";
import { DragLayer } from "./DragLayer.tsx";
import { Enemies, EnemyHits } from "./EnemyPlate.tsx";
import { FxLayer } from "./fx/FxLayer.tsx";
import { fxOf } from "./fx/fx.ts";
import { Hand } from "./Hand.tsx";
import { InPlayRail } from "./InPlayRail.tsx";
import { LabelLayer } from "./LabelLayer.tsx";
import { LineBubble } from "./LineBubble.tsx";
import { EncounterInspect } from "./Inspect.tsx";
import { LeftColumn } from "./LeftColumn.tsx";
import { encounterModel, rememberModel } from "./model.ts";
import { at } from "./place.ts";
import { PlayerPlate } from "./PlayerPlate.tsx";
import { ArrivalChips } from "./ArrivalChips.tsx";
import type { ScreenPlan } from "./plan.ts";
import { heartOf } from "./plan.ts";
import { SceneChips } from "./SceneChips.tsx";
import { ScryTray } from "./ScryTray.tsx";
import { SpendClip } from "./SpendClip.tsx";
import { Standers } from "./Standers.tsx";
import { ENCOUNTER_CSS } from "./styles.ts";
import { aimOf, clearTags, hpCuts, playAfter, statusGhosts } from "./targeting.ts";
import { TellChip } from "./TellChip.tsx";

export function EncounterScreen(props: { readonly frame: Frame }) {
  const store = useStore();
  const snap = useSnap();
  const fx = fxOf(store);
  const drag = dragOf(store);
  const spendingKey = useSyncExternalStore(fx.subscribe, fx.getSpendingKey, fx.getSpendingKey);
  const dragging = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  // A card springing back (DragLayer) hides its hand slot until it lands.
  useSyncExternalStore(drag.subscribe, drag.getBack, drag.getBack);
  const [reduced] = useState(() => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true);
  const away = useMemo(() => new Set(spendingKey === "" ? [] : spendingKey.split(",").map(Number)), [spendingKey]);
  // The row's scale as the stage drew it (stage/fit.ts), so what stands by the figures stands by them as drawn.
  const fit = stageFit(store);
  const rowK = useSyncExternalStore(fit.subscribe, fit.get, fit.get);
  const m = encounterModel(snap, props.frame, store.game.content, away, rowK);
  const session = store.currentSession();
  if (m !== null) {
    fx.setScene(m.enc, m.faceOf, m.playPoint);
    rememberModel(store, m);
  }
  const settled = m !== null && m.live && !snap.busy;
  // The plan of ending the turn now with the staged spend (core's endTurnPlan): the chips, the arrival's chips, the
  // ghost pips and END TURN read it once the screen is settled (while a replay runs the chips are the intents it
  // presents); the heart tag and the hatch read the newest one throughout, as Incoming did.
  const ended = m !== null && m.live ? (session?.plan(snap.staging.spend, snap.staging.optionalFirst) ?? null) : null;
  const plan: ScreenPlan | null = ended === null || !settled ? null : { plan: ended, staged: snap.staging.spend.length > 0 };
  // The card whose play the screen previews: the one being dragged, else the selected one.
  const previewUid = dragging?.uid ?? snap.selected;
  const options = m !== null && previewUid !== null && settled ? m.playsOf(previewUid) : [];
  const aim = aimOf(snap.aiming, snap.aimAt, options, m?.pv.enemies ?? []);
  // While aiming, only the target in focus shows its cut (SPEC §6.2: "While a target is pointed at or focused, its
  // preview draws on it"), and while a dragged card is over a target, only that one. Regression (2026-12-03,
  // VERIFY-client defect 9): every plate showed its cut and none looked focused.
  const shownOptions = snap.aiming !== null ? options.filter((o) => o.target === aim.focus) : dragging?.target != null ? options.filter((o) => o.target === dragging.target) : options;
  const cuts = hpCuts(settled ? session : null, shownOptions);
  // Regression (2026-12-03, VERIFY-client defect 14): the play preview drew the HP cut but no ghost status chip.
  const ghosts = statusGhosts(settled ? session : null, shownOptions);
  const clears = clearTags(settled ? session : null, shownOptions, m?.pv.enemies ?? [], m?.enc.ifCleared ?? null);
  const playKey = dragging?.target != null ? (options.find((o) => o.target === dragging.target)?.key ?? null) : options.length === 1 ? options[0]!.key : snap.aiming !== null && aim.focus !== null ? (aim.keys.get(aim.focus) ?? null) : null;
  const after = settled ? playAfter(session, playKey) : null;
  // A dragged card that names a target stands lifted in its place over the stage (AimLayer's line runs from it).
  const parked = m !== null && dragging !== null ? parkedAt(m, dragging, options, snap.staging.spend) : null;
  const reducedMotion = snap.settings.motion === "reduced" || (snap.settings.motion === "system" && reduced);
  const scene: StageScene | null = useMemo(
    () => (m === null ? null : sceneOf({ layout: m.layout, presented: m.pv, enc: m.enc, act: m.act, content: store.game.content, reducedMotion, kindOf: m.kindOf, pose: m.augie.pose, stage: snap.stage })),
    [m?.act, m?.enc.case.id, m?.layout, m?.pv.enemies, m?.augie.pose, snap.stage, reducedMotion],
  );
  if (m === null || scene === null) return null;
  const spendable = store.spendable();
  // What the margin notes read (SPEC §11.2): the staged spend's preview, its kinds, and the selected card's Drink.
  const kinds = new Set<string>();
  for (const u of snap.staging.spend) for (const sym of m.faceOf(u)?.symbols ?? []) if (sym !== "wild") kinds.add(sym);
  for (const b of m.enc.bothSpends) for (const sym of b.symbols) if (sym !== "wild") kinds.add(sym);
  const facts: NoteFacts | null = settled
    ? {
        obs: m.obs,
        firstRun: snap.profile.runsPlayed === 0,
        spend: plan === null ? null : { lost: plan.plan.landing.lost.symbols.length + plan.plan.landing.lost.wilds, floorWilds: plan.plan.landing.floor },
        stagedKinds: kinds.size,
        drinkPastFree: after !== null && after.drunk > m.pv.drunk && after.drunk > drunkFree(store.game.content.tuning),
      }
    : null;
  return (
    <div data-region="encounter" className={reducedMotion ? "enc-reduced" : undefined} style={{ position: "absolute", inset: 0 }}>
      <style>{ENCOUNTER_CSS + TEACH_CSS}</style>
      <StageCanvas key={snap.session} rect={m.layout.backdrop} scale={props.frame.scale} scene={scene} />
      {/* The band the figures act in: no drawing of its own, the region a dropped card plays in. */}
      <div data-region="stage" aria-hidden="true" style={at(m.layout.stage, { pointerEvents: "none" })} />
      <RunBar hideHp style={at(m.layout.runBar)} />
      <CaseBand m={m} preview={plan?.plan.landing ?? null} reduced={reducedMotion} />
      <InPlayRail m={m} />
      <Standers m={m} reduced={reducedMotion} />
      {/* Under the plates and chips, so the line never hides a number it crosses. */}
      {settled && <AimLayer m={m} options={options} aim={aim} drag={dragging} parked={parked} />}
      <SceneChips m={m} plan={plan} reduced={reducedMotion} />
      <TellChip m={m} plan={plan} reduced={reducedMotion} />
      <EnemyHits m={m} aim={aim} />
      <Enemies m={m} aim={aim} cut={cuts} ghostChips={ghosts} clears={clears} plan={plan} reduced={reducedMotion} />
      {/* After the enemies, so the page reads and Tab reaches them in the order they act. */}
      <ArrivalChips m={m} plan={plan} reduced={reducedMotion} />
      <PlayerPlate m={m} heart={ended === null ? null : heartOf(ended, m.enc, m.enemyName)} after={after} reduced={reducedMotion} />
      <LineBubble m={m} />
      <div data-region="bottom" style={at(m.layout.bottom, { pointerEvents: "none" })} />
      <LeftColumn m={m} after={after} reduced={reducedMotion} />
      <Hand m={m} />
      <SpendClip m={m} plan={plan?.plan ?? null} after={after} reduced={reducedMotion} />
      <ScryTray m={m} />
      <ChoiceBanner m={m} />
      <FxLayer act={m.act} />
      <DragLayer m={m} spendable={spendable} parked={parked} reduced={reducedMotion} />
      {snap.inspect !== null && <EncounterInspect m={m} target={snap.inspect} />}
      <EncounterTeach m={m} facts={facts} />
      <LabelLayer />
      <TipLayer />
    </div>
  );
}
