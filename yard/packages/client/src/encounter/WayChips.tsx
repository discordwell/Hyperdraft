// The chips of what is off the fight line, placed together (ways.ts) so none
// stands in a fighter's column or on another (screen look 3, defect 3):
//
// - The room's chips (rule 49; ui-v2 D1): what the room does this enemy turn,
//   the cold water or the fire and the number that lands, the drain's arrival
//   dashed with 0 when it would do nothing (rule 155), on the hazard where the
//   room acts (`scene.at`), with a tail down to it when they stand off it. A
//   room that acts nowhere in particular keeps its chips in the lane
//   (SceneChips.tsx).
// - A wave's tell where it will come in (rule 179; ui-v2 D12): the paper door
//   with the faces of who comes in and how many, over the figures waiting for
//   that wave (their rims lit, stage/actors.ts), else over the way in it comes
//   by, else at the picture's right edge. No words and no count of turns; its
//   tooltip and its accessible name say it.
// - One who comes in because the last man leaves of himself (the Kid climbs out of the ring) has that same tell.
// - Who comes in as soon as nobody is left standing (rule 180), at the same way in, from the moment one blow can do it:
//   one man is left, or the card in her hand fells them all. A wave whose tell stands is told already. Regression (a
//   player on Hard, 2026-12-23: "I beat the last man, felt clever, and three fresh ones stood there at once").
// - An enemy the end of your turn brings in (core's endTurnPlan), just in
//   (rule 54): he sits the coming enemy turn out, so his row leads with the
//   just-in mark and shows his move for the turn after, over his waiting figure
//   (Big Sal behind his desk while "Talk terms" is staged), else at the way he
//   comes in by, else at the right edge; the heart tag leaves him out. A move
//   his pattern picks as he comes in (rule 48) is not known yet: its chip is his
//   face and the hidden glyph. Regressions: screen look 1, defect 1 (with "Talk
//   terms" staged the tag read −3 and Big Sal, called in by it, hit for 12 more,
//   drawn nowhere); trunk check A, defect 1 (a staged spend's arrival with a
//   known move drew no chip at all).
//
// Once settled each is the plan's (plan.ts): the room's move and the arrivals
// as they land after the staged spend, and the tell the wave the spend leaves
// due (the coal chute blocked brings 3 where nothing spent brings 2).

import type { ArrivalView, EncounterView, IfClearedView, IntentView, PlanActor, StopView, TellView } from "@yard/core";
import type { CaseView, RuleSign } from "@yard/mechanics";
import type { HTMLAttributes } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Snapshot } from "../shared/app/store.ts";
import { CHIP_H } from "../shared/layout/encounter.ts";
import { enemyShare } from "../shared/layout/figures.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { stepsOf } from "./beats.ts";
import type { Chip } from "./chips.ts";
import { calledChips, comersChip, fallChips, intentChips, tellChips, tellComes } from "./chips.ts";
import { StopLater } from "./AnswerSlot.tsx";
import { Ahead, ChipRow } from "./IntentChips.tsx";
import { drawnAt } from "./LineBubble.tsx";
import { patternTip } from "./Pattern.tsx";
import type { EncounterModel } from "./model.ts";
import type { ScreenPlan } from "./plan.ts";
import { plannedIntent, sceneActor } from "./plan.ts";
import type { CalledIn } from "./targeting.ts";
import type { WaySlot, WaySpec } from "./ways.ts";
import { AHEAD, arrivalSpec, arrivalW, arriving, bareOf, comersSpec, crowdedAt, doorCallW, doorFallW, figuresFor, placeWays, roomSpec, standSpec, tellSpec } from "./ways.ts";

/** The chip of an arrival whose move is a pick not yet rolled: who, and that it is not known. */
export function pickChip(a: PlanActor, as?: string): Chip {
  const name = a.arrival?.cast ?? a.arrival?.name ?? "It";
  return { family: "none", sym: "hidden", times: null, n: null, byThen: null, nothing: false, riders: [], faces: a.arrival === null ? [] : [as ?? a.arrival.enemy], tip: { page: "t:intent", title: `${name} · not picked yet`, line: "It comes in now and won't act this turn." }, hit: null };
}

/** The case's file and the tabs that hang from it, as the page draws them. */
export const fileDrawn = (): Rect[] => drawnAt("[data-band], [data-band] .enc-tab").map((r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) }));

/** The men's rows, in one line or two, the sign the rule's slip folds into and what the steps told him, where that stays (Found.tsx), as the page draws them. */
const drawnRows = (): Rect[] => drawnAt("[data-intent-of]:not([data-arrival-of]), [data-region=rule-sign], :not([data-back]) > [data-found-step]").map((r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) }));

/** Who a door brings, for the checks: "ragpicker:2 goon:1". */
export const whoComes = (xs: readonly ArrivalView[]): string => xs.map((a) => `${a.enemy}:${a.count}`).join(" ");

/** Whose sign stands at the door: the told wave's, or that of whoever comes in because the enemies' own turn leaves nobody standing (core `EndTurnPlan.tell`). */
const tellOf = (snap: Snapshot, enc: EncounterView, plan: ScreenPlan | null): TellView | null => (snap.stage !== null ? snap.stage.tell : enc.scene.tell) ?? (plan === null || plan.plan.closes ? null : (plan.plan.tell ?? null));

/**
 * Who comes in as soon as nobody is left standing, from the moment one blow can do it: the last one stands alone, or the
 * card being played names nobody and fells everybody (`all`). Null where nobody comes, where that wave's tell stands at
 * the door already, where a staged spend says better what is to come, and while the blow in her hand says it on the bar
 * of the one it fells (`clears`, EnemyPlate's ClearTag). That tag has the faces alone: where they do something as they
 * come in (the Ball's empty a circle of yours), the row stays, for that is what one weighs with the card held out.
 */
export function fallsNow(m: EncounterModel, snap: Snapshot, plan: ScreenPlan | null, clears: ReadonlyMap<number, IfClearedView>, all: IfClearedView | null): IfClearedView | null {
  const { enemies } = m.pv;
  // The end of the turn fells the last of them too, where the room itself hurts them.
  const none = plan !== null && enemies.length > 0 && enemies.every((e) => (plan.plan.foes[e.uid]?.hp ?? 0) <= 0);
  const then = all ?? (enemies.length === 1 || none ? m.enc.ifCleared : null);
  if (then === null || (clears.size > 0 && (then.onIn ?? []).length === 0) || then.comes.length === 0 || (then.wave !== undefined && then.wave.i === tellOf(snap, m.enc, plan)?.wave)) return null;
  return plan !== null && plan.staged && (plan.plan.closes || plan.plan.actors.some((a) => a.arrival !== null)) ? null : then;
}

/**
 * The Scene's move as the screen draws it now: the plan's once settled, else the replay's, else the observation's. On your
 * first turn a room that hurts you has none, and shows the one of the turn after as the people in it do (`justIn`).
 */
export function sceneMove(m: EncounterModel, plan: ScreenPlan | null, intents: ReadonlyMap<string, IntentView | null>): { readonly intent: IntentView | null; readonly justIn: boolean } {
  const actor = plan === null ? null : sceneActor(plan.plan);
  const now = actor !== null ? plannedIntent(plan!, actor) : intents.has("scene") ? intents.get("scene")! : m.enc.scene.intent;
  const next = actor !== null ? actor.next : m.enc.scene.next;
  return now === null && next !== undefined ? { intent: next, justIn: true } : { intent: now, justIn: false };
}

/**
 * The Scene's chips, each tooltip with the Scene's pattern under its words (Pattern.tsx; the owner's late notes,
 * 2026-12-06, item 10: the room showed only its move now), and what pressing its row does: open its panel. A room that
 * does nothing more once its rule is done (the Funhouse, when you have changed places) has none.
 */
export function useSceneChips(m: EncounterModel, intent: IntentView | null): { readonly chips: Chip[]; readonly press: () => void } {
  const store = useStore();
  const snap = useSnap();
  const steps = stepsOf(m.enc.beats);
  const hp = snap.view?.hp ?? snap.obs?.run.hp;
  const ctx = { actor: null, you: m.pv.statuses, meter: m.enc.meter, steps, ...(hp === undefined ? {} : { hp }) };
  const extra = patternTip(store.currentSession()?.pattern({ of: "scene" }) ?? null, intent?.action ?? null, Math.min(1, m.layout.u) * 0.8, ctx);
  const done = intent?.parts.length === 0 && ((m.enc.mech?.["case"] as CaseView | undefined)?.now as { readonly sign?: Partial<RuleSign> } | null | undefined)?.sign?.off === true;
  const chips = intent === null || done ? [] : intentChips(intent, ctx).map((c) => ({ ...c, tip: { ...c.tip, extra } }));
  return { chips, press: () => store.inspect({ kind: "scene" }) };
}

/** A row's tail: from its foot down to the spot it is about, ending in a ring there. */
function Tail(props: { readonly slot: WaySlot; readonly u: number; readonly of: string }) {
  const { slot, u } = props;
  if (!slot.tail) return null;
  const to = slot.spot;
  const line = `M${slot.over} ${slot.foot} L${to.x} ${to.y}`;
  return (
    <svg data-way-tail={props.of} data-room-tail={props.of === "room" ? `${Math.round(to.x)},${Math.round(to.y)}` : undefined} data-wave-tail={props.of === "room" ? undefined : props.of} aria-hidden="true" width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", zIndex: 1 }}>
      <path d={line} style={{ fill: "none", stroke: "var(--aim-halo)", strokeWidth: 6 * u, strokeLinecap: "round", opacity: 0.7 }} />
      <path d={line} style={{ fill: "none", stroke: "var(--chip-board-rim)", strokeWidth: 2.4 * u, strokeLinecap: "round", strokeDasharray: `${6 * u} ${4 * u}` }} />
      <ellipse cx={to.x} cy={to.y} rx={10 * u} ry={4 * u} style={{ fill: "none", stroke: "var(--aim-halo)", strokeWidth: 5 * u, opacity: 0.7 }} />
      <ellipse cx={to.x} cy={to.y} rx={10 * u} ry={4 * u} style={{ fill: "none", stroke: "var(--chip-board-rim)", strokeWidth: 2.4 * u }} />
    </svg>
  );
}

type Row = {
  readonly key: string;
  readonly spec: WaySpec;
  readonly chips: readonly Chip[];
  readonly row: { readonly "aria-label": string; readonly [data: `data-${string}`]: string | number | undefined } & Pick<HTMLAttributes<HTMLDivElement>, "onClick">;
  readonly cursor?: string;
  /** Rule 54: the row of one just in, drawn as the turn after's (ChipRow). */
  readonly justIn?: boolean;
  /** What will stop his move, and who he is. */
  readonly stop?: { readonly stop: StopView; readonly uid: number };
  /** What one the tell brings comes in to do, where that is told ahead. */
  readonly first?: IntentView;
  /** One the end of the turn brings in: his face, his name, and what he does the turn after. */
  readonly comer?: { readonly as: string; readonly name: string; readonly does: string };
};

export function WayChips(props: { readonly m: EncounterModel; readonly plan: ScreenPlan | null; /** Who comes in as soon as nobody is left standing (`fallsNow`). */ readonly falls: IfClearedView | null; /** What the card held out brings by felling the last of them, on whomever it is let go. */ readonly held: readonly IfClearedView[]; /** Whom the card held out calls in. */ readonly called: CalledIn | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const store = useStore();
  const { m, plan } = props;
  const { enc } = m;
  let rows: Row[] = [];

  const { intent, justIn } = sceneMove(m, plan, snap.intents);
  const scene = useSceneChips(m, intent);
  const room = enc.scene.at === null ? [] : scene.chips;
  if (enc.scene.at !== null && room.length > 0)
    rows.push({ key: "room", spec: roomSpec(m, enc.scene.at, room.length, justIn), chips: room, justIn, row: { "aria-label": `${enc.scene.name}: ${justIn ? "next turn: " : ""}${intent?.text ?? ""}`, "data-scene-chips": "true", "data-scene-at": "hazard", "data-nothing": intent?.nothing ?? undefined, onClick: scene.press }, cursor: "pointer" });

  // The tell is the observation's (between replays, the stage's): ruling 24 fixes who a told wave brings as its tell
  // first shows, so no spend changes it. It is hidden where a staged spend closes the case, and where the end of this turn
  // brings that wave in already: what each of them will do then stands over his figure.
  const shown = tellOf(snap, enc, plan);
  const comes = arriving(plan), figures = figuresFor(m, comes);
  const goneNow = shown !== null && ((plan?.staged === true && plan.plan.closes) || comes.some((a) => a.arrival.wave === shown.wave) || (props.called !== null && props.called.comes.wave?.i === shown.wave));
  const tell = goneNow ? null : shown;
  if (tell !== null) {
    const comes = tellComes(tell, enc.ifCleared, props.held);
    const chips = tellChips(tell, { actor: null, you: m.pv.statuses, meter: enc.meter, steps: stepsOf(enc.beats) }, comes);
    const first = tell.arrivals.find((a) => a.first !== undefined)?.first;
    rows.push({ key: "tell", spec: tellSpec(m, store.game.content, tell), chips, ...(first === undefined ? {} : { first }), row: { "aria-label": tell.text, "data-tell": tell.text, "data-tell-wave": tell.wave, "data-tell-comes": comes, "data-tell-count": tell.arrivals.reduce((n, a) => n + a.count, 0), "data-door-brings": whoComes(tell.arrivals) } });
  }

  const { called } = props;
  if (called !== null) {
    const waiting = m.extras.filter((e) => e.kind === "waiting" && e.wave === called.comes.wave?.i);
    const chips = calledChips(called);
    rows.push({ key: "called", spec: standSpec(m, waiting, called.comes.wave?.from ?? null, Math.max(...called.men.map((a) => enemyShare(store.game.content, a.enemy))), doorCallW(chips)), chips, row: { "aria-label": chips.map((c) => c.tip.title).join(". "), "data-called": called.men.map((x) => `${x.enemy}:${x.hp}>${x.left}`).join(" "), "data-door-brings": whoComes(called.comes.comes) } });
  }

  const falls = called === null ? props.falls : null;
  if (falls !== null) {
    const waiting = m.extras.filter((e) => e.kind === "waiting" && e.wave === falls.wave?.i);
    const chips = fallChips(falls, m.pv.enemies.length === 1 ? m.drawnAs(m.pv.enemies[0]!.uid) : null, { actor: null, you: m.pv.statuses, meter: enc.meter, steps: stepsOf(enc.beats) });
    rows.push({ key: "falls", spec: standSpec(m, waiting, falls.wave?.from ?? null, Math.max(...falls.comes.map((a) => enemyShare(store.game.content, a.enemy))), doorFallW(chips.length)), chips, row: { "aria-label": chips[1]!.tip.title, "data-falls": falls.text, "data-door-brings": whoComes(falls.comes) } });
  }

  if (plan !== null) {
    const steps = stepsOf(enc.beats);
    for (const [i, a] of comes.entries()) {
      const { arrival } = a;
      const planned = plannedIntent(plan, a);
      const figure = figures[i];
      const as = figure === undefined ? m.comesAs(arrival.enemy) : (figure.figure ?? arrival.enemy);
      const drawn: Chip[] = a.unknown ? [pickChip(a, as)] : planned === null ? [] : intentChips(planned, { actor: a.statuses, you: m.pv.statuses, meter: enc.meter, steps });
      if (drawn.length === 0) continue;
      // With no figure to stand over, or with another's beside it, the row says who with the arriver's face on its first chip.
      const alone = figure !== undefined && !figures.some((f, k) => k !== i && f !== undefined && Math.abs(f.feet.x - figure.feet.x) < arrivalW(drawn.length, a.justIn) * m.layout.u);
      const chips = alone || a.unknown ? drawn : drawn.map((c, k) => (k === 0 ? { ...c, faces: [as, ...c.faces] } : c));
      const name = arrival.cast ?? arrival.name;
      rows.push({
        key: `arrival:${a.uid}`,
        spec: arrivalSpec(m, store.game.content, a, figure, chips.length),
        chips,
        justIn: a.justIn,
        comer: { as, name, does: a.unknown ? "not picked yet." : (planned?.text ?? "nothing.") },
        ...(planned?.stop === undefined || a.uid === null ? {} : { stop: { stop: planned.stop, uid: a.uid } }),
        row: { "aria-label": a.unknown ? `${name} comes in and waits; its move is not picked yet` : `${name} comes in and waits; next turn: ${planned?.text ?? ""}`, "data-intent-of": a.uid ?? undefined, "data-arrival-of": arrival.enemy },
      });
    }
  }

  // On a phone the odd rule's line stands under the menu buttons, where a crowded floor lifts the room's chip: one that
  // says nothing comes gives way to it.
  const { phone, clip, u } = m.layout;
  // The file as the page draws it, once it does: wider or narrower than its strip.
  const [file, setFile] = useState<string | null>(null);
  useLayoutEffect(() => {
    const now = JSON.stringify(fileDrawn());
    if (now !== "[]" && now !== file) setFile(now);
  });
  // A man's row takes its two lines after this has drawn: read again as the next picture comes.
  const [beside, setBeside] = useState("[]");
  useEffect(() => {
    const read = requestAnimationFrame(() => setBeside(JSON.stringify(drawnRows())));
    return () => cancelAnimationFrame(read);
  });
  const others = JSON.parse(beside) as Rect[];
  const place = (): WaySlot[] => placeWays(m, rows.map((r) => r.spec), file === null ? undefined : (JSON.parse(file) as Rect[]), bareOf(m, props.plan), others);
  let all = place();
  // Several who come in at once, on a phone with no room for a row each: one door with their faces, and what each does then
  // in its words. Regression (a player by thumb, 2026-12-28): at the Women at the Gate two of them lay on one another and
  // on the signs of the men who stood there, and nobody's could be read.
  const comers = rows.filter((r) => r.comer !== undefined);
  if (phone === true && comers.length > 1 && comers.every((r) => r.justIn === true) && crowdedAt(m, all, others)) {
    const chip = comersChip(comers.map((r) => r.comer!));
    rows = [...rows.filter((r) => r.comer === undefined), { key: "comers", spec: comersSpec(m, store.game.content, comes, figures, chip.faces.length), chips: [chip], row: { "aria-label": `${chip.tip.title}. ${chip.tip.line}`, "data-arrival-of": comers.map((r) => r.row["data-arrival-of"]).join(" ") } }];
    all = place();
  }
  const inTheWay = (i: number): boolean =>
    phone === true && rows[i]!.key === "room" && rows[i]!.row["data-nothing"] !== undefined && all[i]!.foot - CHIP_H * u < clip.y + clip.h && all[i]!.over + all[i]!.rowW / 2 > clip.x;
  const drawn = rows.map((r, i) => ({ r, slot: all[i]! })).filter((_, i) => !inTheWay(i));
  return (
    <>
      {drawn.map(({ r, slot }) => (
        <Tail key={`tail:${r.key}`} slot={slot} u={u} of={r.key} />
      ))}
      {drawn.map(({ r, slot }) => (
        <ChipRow key={r.key} m={m} chips={r.chips} slot={slot} reduced={props.reduced} row={r.row} cursor={r.cursor} justIn={r.justIn} tail={r.stop !== undefined ? <StopLater {...r.stop} u={r.justIn === true ? u * AHEAD : u} reduced={props.reduced} /> : r.first !== undefined ? <Ahead m={m} uid={null} next={r.first} ctx={{ actor: null, you: m.pv.statuses, meter: enc.meter, steps: stepsOf(enc.beats) }} reduced={props.reduced} /> : undefined} tailKey={r.first?.action ?? ""} door={r.spec.coming} />
      ))}
    </>
  );
}
