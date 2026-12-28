// The encounter screen (SPEC §5): the case band across the top, a full-width
// stage, then the window column, the hand and the spend clip. Labels come from
// the newest encounter observation, numbers from the presented View, and
// every preview from the core run on a public sample. A case no lead card
// named (a cold open, a boss, a street case walked to) shows its name over the
// first frame for a moment as the hand is dealt (BUILD-WORDS W3: no case card).

import type { ReactNode } from "react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { CardUid } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { CaseName as Named } from "../shared/app/store.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { boundsOf } from "../shared/layout/screens.ts";
import { HisInFight } from "../shared/ui/His.tsx";
import { tips } from "../shared/ui/Tip.tsx";
import type { StageScene } from "../stage/scene.ts";
import { roomIntentOf, sceneOf } from "../stage/scene.ts";
import { StageCanvas } from "../stage/StageCanvas.tsx";
import { motionLevel } from "../stage/level.ts";
import { stageFit } from "../stage/fit.ts";
import { EncounterTeach, TEACH_CSS } from "../run/teach/Teach.tsx";
import { keepsHim } from "./answer.ts";
import { BossComes } from "./BossComes.tsx";
import { CaseBand } from "./CaseBand.tsx";
import { tearsOf } from "./asked.ts";
import { ChoiceBanner, OverHim } from "./ChoiceBanner.tsx";
import { FirstFightDemo } from "./Demo.tsx";
import { Lessons } from "./Lessons.tsx";
import { dragOf, under } from "./drag.ts";
import type { Held } from "./places.ts";
import { SLOT, placesOf, stopsHim, thenOf } from "./places.ts";
import { AimLayer, FirstLayer } from "./AimLayer.tsx";
import { Along } from "./Along.tsx";
import { DragLayer } from "./DragLayer.tsx";
import { Enemies, EnemyHits } from "./EnemyPlate.tsx";
import { RoomTake } from "./RoomTake.tsx";
import { FaceUp, laidBy, stillLaid } from "./FaceUp.tsx";
import { useForesight } from "./foresee.ts";
import { OnHim } from "./OnHim.tsx";
import { Favors } from "./Favors.tsx";
import { FxLayer } from "./fx/FxLayer.tsx";
import { fxOf } from "./fx/fx.ts";
import { PhoneHand } from "./PhoneHand.tsx";
import { Hand } from "./Hand.tsx";
import { InPlayRail } from "./InPlayRail.tsx";
import { LabelLayer } from "./LabelLayer.tsx";
import { LineBubble, useSpeaks } from "./LineBubble.tsx";
import { onTheStand } from "./said.ts";
import { EncounterInspect } from "./Inspect.tsx";
import { LeftColumn } from "./LeftColumn.tsx";
import { currentModel, encounterModel, rememberModel } from "./model.ts";
import { at } from "./place.ts";
import { PlayerPlate } from "./PlayerPlate.tsx";
import type { ScreenPlan } from "./plan.ts";
import { asLetGo, fireAsEnds, firstOf, heartOf, hookAsEnds, idleOf, overHisBox, paysAsEnds } from "./plan.ts";
import { SceneChips } from "./SceneChips.tsx";
import { ScryPanel } from "./ScryPanel.tsx";
import { Tune } from "./Tune.tsx";
import { SpendClip } from "./SpendClip.tsx";
import { Standers } from "./Standers.tsx";
import { ENCOUNTER_CSS } from "./styles.ts";
import type { LaidThen } from "./laid.ts";
import { useOwed } from "./owed.ts";
import { aimOf, callsIn, clearTags, clearsAll, hpCuts, leftBehind, pinnedOn, playAfter, provoked, putOn, rewrittenBy, sentOff, shownPlays, statusGhosts, stopAim } from "./targeting.ts";
import { WayChips, fallsNow, sceneMove } from "./WayChips.tsx";
import { comingMoves } from "./IntentChips.tsx";
import { askedBy, comingRewrites } from "./band.ts";

/** What says nothing while a deed is played: a foe's figure, his plate and his chips, and how the turn would end. */
const HUSHED = "[data-enemy-hit], [data-enemy-uid], [data-intent-of], [data-region=end-turn]";

export function EncounterScreen(props: { readonly frame: Frame }) {
  const store = useStore();
  const seen = useSnap();
  const speaks = useSpeaks(seen, props.frame.form === "phone");
  const snap = useMemo(() => onTheStand(seen, speaks.said), [seen, speaks.said]);
  const fx = fxOf(store);
  const drag = dragOf(store);
  const spendingKey = useSyncExternalStore(fx.subscribe, fx.getSpendingKey, fx.getSpendingKey);
  const placing = useSyncExternalStore(fx.subscribe, fx.getPlacing, fx.getPlacing);
  const ending = useSyncExternalStore(fx.subscribe, fx.getEnding, fx.getEnding);
  const boss = useSyncExternalStore(fx.subscribe, fx.getBoss, fx.getBoss);
  const table = useSyncExternalStore(fx.subscribe, fx.getTable, fx.getTable);
  const landed = useSyncExternalStore(fx.subscribe, fx.getLanded, fx.getLanded);
  const dragging = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const pointed = useSyncExternalStore(drag.subscribe, drag.getOver, drag.getOver);
  // A card springing back (DragLayer) hides its hand slot until it lands.
  useSyncExternalStore(drag.subscribe, drag.getBack, drag.getBack);
  const [reduced] = useState(() => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true);
  const reducedMotion = motionLevel(snap.settings.motion, reduced) === "off";
  const away = useMemo(() => new Set(spendingKey === "" ? [] : spendingKey.split(",").map(Number)), [spendingKey]);
  // The row's scale as the stage drew it (stage/fit.ts), so what stands by the figures stands by them as drawn.
  const fit = stageFit(store);
  const rowK = useSyncExternalStore(fit.subscribe, fit.get, fit.get);
  const drawn = encounterModel(snap, props.frame, store.game.content, away, rowK, placing);
  const session = store.currentSession();
  const settled = drawn !== null && drawn.live && !snap.busy;
  // The plan of ending the turn now with the staged spend (core's endTurnPlan): the chips, the arrival's chips, the
  // ghost pips and END TURN read it once the screen is settled (while a replay runs the chips are the intents it
  // presents); the heart tag and the hatch read the newest one throughout, as Incoming did.
  const ended = drawn !== null && drawn.live ? (session?.plan(snap.staging.spend, false, snap.staging.sent) ?? null) : null;
  const plan: ScreenPlan | null = ended === null || !settled ? null : { plan: ended, staged: snap.staging.spend.length > 0 };
  // What a scry turned up waits until the card that asked for it is in his hand.
  const told = drawn !== null && drawn.enc.pending?.choice === "scryPlace" && fx.scryAhead() ? { ...drawn, enc: { ...drawn.enc, pending: null } } : drawn;
  // What a card can stop is his move as the turn stands (`idle`), whatever the one in his hand would make of it.
  const now = told === null ? null : { ...told, ...(plan === null ? {} : { idle: idleOf(plan) }) };
  // The card in the air, the raised one where the mouse points, or the one being aimed: what the page says is what would be
  // true if it were let go there.
  const giving = now !== null && snap.aimStops ? stopAim(now, snap) : null;
  const aims = now === null || snap.aiming === null ? null : (giving ?? aimOf(snap.aiming, snap.aimAt, now.playsOf(snap.aiming), now.pv.enemies)).focus;
  const held: Held | null = dragging ?? (aims !== null ? { uid: snap.aiming as CardUid, zone: giving === null ? "play" : giving.keys.get(aims)!.endsWith(":ahead") ? "ahead" : "answer", target: aims } : pointed?.uid === snap.selected ? pointed : null);
  const then = now === null || held === null || !settled ? null : thenOf(store, now, held);
  const shown: ScreenPlan | null = plan === null || then === null ? plan : asLetGo(plan, then);
  const laid = told === null || store.game.content.cases[told.enc.case.id]?.faceUp !== "his" ? {} : { laid: shown === null ? stillLaid(currentModel(store), told) : laidBy(shown.plan) };
  // The card whose play the screen previews: the one being dragged, else the selected one.
  const previewUid = dragging?.uid ?? snap.selected;
  // While symbols come off the case for a blow, that blow at the man it is for, as it stands.
  const tears = now === null ? null : tearsOf(now);
  const options = now === null || !settled || giving !== null ? [] : tears?.target != null ? [{ key: "doneChoosing", target: tears.target }] : previewUid !== null ? now.playsOf(previewUid) : [];
  const aim = giving ?? aimOf(snap.aiming, snap.aimAt, options, now?.pv.enemies ?? []);
  // Regression (2026-12-03, VERIFY-client defect 9): every plate showed its cut and none looked focused.
  const shownOptions = shownPlays(options, held, aim.focus, snap.aiming !== null);
  // Of a card for one man that is over none of them yet, each man's is what it would do were he the one: one or another, never all.
  const either = shownOptions.length > 1;
  // Whoever a raised card would have swing at him shows that blow, and the heart what it costs, before the card is held out.
  const swing = provoked(settled ? session : null, shownOptions);
  const said = swing.size === 0 || plan === null || previewUid === null ? null : thenOf(store, now!, { uid: previewUid as CardUid, zone: "play", target: null });
  const swung = said === null ? shown : asLetGo(plan!, said);
  const m = now === null ? null : { ...now, ...laid, ...(shown === null ? {} : { enc: paysAsEnds(fireAsEnds(hookAsEnds(now.enc, shown.plan), shown.plan), shown.plan) }) };
  if (m !== null) {
    fx.setScene(m.enc, m.faceOf, m.augieHand, m.layout.card, m.layout.backdrop, reducedMotion, m.layout.phone === true);
    rememberModel(store, m);
  }
  useForesight(settled);
  // A raised card's places are pressed: the one under the mouse shows beforehand what the press will do.
  const raised = snap.aiming === null ? snap.selected : null;
  useEffect(() => {
    if (raised === null) return;
    const on = (e: PointerEvent) => {
      const at = currentModel(store);
      if (e.pointerType !== "mouse" || at === null || drag.get() !== null) return;
      const covered = e.target instanceof Element && e.target.closest("[data-raised], [data-card-controls]") !== null;
      drag.points(covered ? null : { uid: raised as CardUid, step: null, ...under(at, placesOf(store, at, raised as CardUid), { x: e.clientX, y: e.clientY }, false) });
    };
    window.addEventListener("pointermove", on);
    return () => {
      window.removeEventListener("pointermove", on);
      drag.points(null);
    };
  }, [raised]);
  // Nobody's words open over a deed as it is played.
  useEffect(() => {
    tips.hush(snap.busy ? HUSHED : null);
    return () => tips.hush(null);
  }, [snap.busy]);
  const cuts = hpCuts(settled ? session : null, shownOptions);
  const pins = pinnedOn(settled ? session : null, shownOptions);
  // Whoever it is pinned on owes the steps his wilds, and so does the one man the card is held over.
  const pinning = pins.size === 1 && shownOptions.length === 1 ? shownOptions[0]!.key : null;
  const owes = useOwed(settled ? session : null, pinning, m?.pv.enemies ?? []);
  const put = putOn(settled ? session : null, shownOptions);
  // A raised card that is over nothing shows on the steps where it goes when it is spent as it is, by SPEND or its key,
  // unless playing it puts something there.
  const alone = now === null || !settled || raised === null || dragging !== null || held?.zone != null || put.size > 0 || pinning !== null || snap.staging.spend.includes(raised as CardUid) ? undefined : placesOf(store, now, raised as CardUid).get(SLOT);
  const spent = alone?.goes.zone === "spend" ? thenOf(store, now!, { uid: raised as CardUid, ...alone.goes }) : null;
  const steps = spent?.plan ?? shown?.plan ?? null;
  const laidThen: LaidThen = { landing: steps?.landing ?? null, cuts, put, owes };
  // Whoever goes home with what is held out to his box goes as one a card sends off: his plate says so before it is let go.
  // Regression (Coffee in the Jungle, 2026-12-24): only the words under the box said that a cup sends a man away.
  const answered = held !== null && stopsHim(held.zone) && then !== null && then.plan !== null && !(held.target! in then.plan.foes) ? [held.target!] : [];
  const off = new Set([...sentOff(settled ? session : null, shownOptions), ...answered]);
  // Regression (2026-12-03, VERIFY-client defect 14): the play preview drew the HP cut but no ghost status chip.
  const ghosts = statusGhosts(settled ? session : null, shownOptions);
  const clears = clearTags(settled ? session : null, shownOptions, m?.pv.enemies ?? []);
  const all = clearsAll(settled ? session : null, shownOptions, m?.pv.enemies ?? []);
  const brings = [...clears.values(), ...(all === null ? [] : [all])];
  const called = callsIn(settled ? session : null, shownOptions);
  const comesNow = (called === null ? brings : [called.comes]).find((c) => c.wave !== undefined)?.wave?.i ?? null;
  const playKey = shownOptions.length === 1 ? shownOptions[0]!.key : null;
  const after = settled ? playAfter(session, playKey) : null;
  const roomIntent = m === null ? null : roomIntentOf(snap, m.enc);
  const scene: StageScene | null = useMemo(
    () => (m === null ? null : sceneOf({ layout: m.layout, presented: m.pv, lying: m.lying, enc: m.enc, act: m.act, content: store.game.content, reducedMotion, kindOf: m.kindOf, drawnAs: m.drawnAs, known: snap.knownEnemies, pose: m.augie.pose, faces: m.augie.faces, step: m.augie.step, stage: snap.stage, roomIntent, intents: snap.intents, comesNow, outside: table === "away" })),
    [m?.act, m?.enc.case.id, m?.layout, m?.pv.enemies, snap.knownEnemies, m?.augie.pose, m?.augie.step, snap.stage, reducedMotion, roomIntent, snap.intents, comesNow, table === "away"],
  );
  if (m === null || scene === null) return null;
  const lit = scene.look.windows.filter((w) => w.lit).map((w) => boundsOf(w.glass));
  const falls = fallsNow(m, snap, shown, clears, all);
  // Over the box that stops him his own move is struck out as it is, not gone (IntentChips.tsx).
  const moves = plan !== null && shown !== null && held !== null && stopsHim(held.zone) && held.target !== null ? overHisBox(plan, shown, held.target) : swung;
  const first = moves === null ? [] : firstOf(moves.plan);
  return (
    <div data-region="encounter" data-ends={ending ?? undefined} data-comes={reducedMotion ? undefined : (boss ?? table ?? undefined)} className={reducedMotion ? "enc-reduced" : undefined} style={{ position: "absolute", inset: 0 }}>
      <style>{ENCOUNTER_CSS + TEACH_CSS}</style>
      <StageCanvas key={snap.session} rect={m.layout.backdrop} scale={props.frame.scale} form={props.frame.form} scene={scene} />
      {/* The band the figures act in: no drawing of its own, the region a dropped card plays in. */}
      <div data-region="stage" aria-hidden="true" style={at(m.layout.stage, { pointerEvents: "none" })} />
      {/* On a phone they stand over the strip's chips and their tap pads, which reach up into them. Where cards are paid with money
          (Big Sal's telling) it stands in the star over the block there, and the purse, which would lie on a step, stays away. A lesson pays nothing, so it shows none as its case closes. */}
      <HisInFight u={m.layout.u} kept={m.layout.kept} landed={landed} purse={(m.enc.paysGold === true && m.layout.phone !== true) ||(m.enc.mech?.["case"] as CaseView | undefined)?.sale?.pays === "gold" || (snap.mode !== "guided" && (ending === "won" || fx.closed() !== null))} {...(m.layout.phone === true ? { style: { zIndex: "var(--z-preview)" } } : {})} />
      <CaseBand m={m} preview={steps} laidThen={laidThen} leaves={settled && leftBehind(session, shownOptions, shown?.plan ?? null, m.enc.optional)} reduced={reducedMotion} rewrites={new Map([...rewrittenBy(settled ? session : null, shownOptions), ...askedBy(spent !== null || shown?.staged === true ? (steps?.landing ?? null) : null, m.enc, comingRewrites(m, [((room) => ({ intent: room.intent, by: null, later: room.justIn }))(sceneMove(m, shown, snap.intents)), ...comingMoves(m, moves, snap.intents, held !== null && stopsHim(held.zone) && keepsHim(m, held.target!, held.zone === "ahead", held.uid) ? { uid: held.target!, later: held.zone === "ahead" } : null)], snap.stage !== null ? snap.stage.tell : m.enc.scene.tell))])} />
      <Leaves by="left">
        <InPlayRail m={m} />
      </Leaves>
      <Leaves by="top">
        <Standers m={m} reduced={reducedMotion} />
      </Leaves>
      {/* Over whoever stands by: he lay over the card of one who owes you one, and took its press (found by the page check, 2026-12-25). */}
      <Leaves by="left">
        <Favors m={m} />
      </Leaves>
      <Leaves by="top">
        <FaceUp m={m} />
        <OnHim m={m} />
      </Leaves>
      {/* Under the plates and chips, so the line never hides a number it crosses. */}
      {m.live && previewUid !== null && <AimLayer m={m} options={options} aim={aim} held={held} carried={dragging !== null} swing={swing} />}
      {first.length > 0 && <FirstLayer m={m} first={first} />}
      <Leaves by="top">
      <SceneChips m={m} plan={shown} reduced={reducedMotion} />
      <EnemyHits m={m} aim={aim} plan={moves} reduced={reducedMotion} />
      {settled && dragging === null && <RoomTake m={m} />}
      <Enemies m={m} aim={aim} held={shownOptions.some((o) => o.target !== null)} cut={cuts} either={either} pins={pins} off={off} ghostChips={ghosts} clears={clears} plan={moves} laidThen={laidThen} reduced={reducedMotion} />
      {/* After the enemies, so the page reads and Tab reaches them in the order they act: the room, the wave, who a spend brings. */}
      <WayChips m={m} plan={shown} falls={falls} held={brings} called={called} reduced={reducedMotion} />
      </Leaves>
      <Along uids={m.pv.enemies.map((e) => e.uid)} lying={m.lying.map((d) => d.uid)} reduced={reducedMotion} />
      <PlayerPlate m={m} heart={ended === null ? null : heartOf(swung?.plan ?? ended, m.enc, m.enemyName, m.obs.run.hp)} after={after} reduced={reducedMotion} />
      <LineBubble m={m} speaks={speaks} lit={lit} quiet={first.length > 0 && m.layout.phone === true} />
      <Leaves by="top">
        <Tune m={m} reduced={reducedMotion} />
      </Leaves>
      <div data-region="bottom" style={at(m.layout.bottom, { pointerEvents: "none" })} />
      <Leaves by="left">
        <LeftColumn m={m} after={after} reduced={reducedMotion} />
      </Leaves>
      <Leaves by="bottom">{m.layout.phone === true ? <PhoneHand m={m} /> : <Hand m={m} />}</Leaves>
      <Leaves by="right">
        <SpendClip m={m} plan={shown?.plan ?? null} spend={then?.spend ?? snap.staging.spend} after={after} reduced={reducedMotion} />
      </Leaves>
      <ScryPanel m={m} />
      <ChoiceBanner m={m} />
      <OverHim m={m} />
      <FxLayer act={m.act} size={m.layout.backdrop} />
      <FirstFightDemo m={m} reduced={reducedMotion} />
      <Lessons m={m} reduced={reducedMotion} />
      <DragLayer m={m} reduced={reducedMotion} />
      {snap.inspect !== null && <EncounterInspect m={m} target={snap.inspect} />}
      <EncounterTeach m={m} />
      <LabelLayer phone={m.layout.phone === true} />
      {boss !== null && <BossComes m={m} uid={fx.bossUid()!} phase={boss} />}
      {/* A boss gives his own. */}
      {snap.caseName !== null && !m.enc.enemies.some((e) => store.game.content.enemies[e.enemy]?.role === "boss") && <CaseName named={snap.caseName} rect={m.layout.stage} />}
    </div>
  );
}

/** What lies on the table and leaves it as the fight ends, by the edge it lies nearest (styles.ts `.enc-leaves`): it takes no place and no press of its own. */
function Leaves(props: { readonly by: "left" | "top" | "right" | "bottom"; readonly children: ReactNode }) {
  return (
    <div className="enc-leaves" data-by={props.by}>
      {props.children}
    </div>
  );
}

/**
 * The case's name over the fight's first frame, for a moment as the hand is dealt (BUILD-WORDS W3; first-run.new.md 10:
 * "the case's name lies over the fight's first frame"). It takes no press and holds nothing: the fight is live under
 * it, and the store takes it off after its moment (CASE_NAME_MS).
 */
function CaseName(props: { readonly named: Named; readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } }) {
  const r = props.rect;
  return (
    <div className="case-name" data-region="case-name" data-case-name={props.named.name} aria-live="polite" style={{ position: "absolute", left: r.x, top: r.y + r.h * 0.5, width: r.w, pointerEvents: "none" }}>
      <h1>{props.named.name}</h1>
    </div>
  );
}
