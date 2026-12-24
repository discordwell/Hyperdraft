// Where a thing in his hand can go now, and what would be true with it there. One list of places is read by all: the
// marks (AimLayer, CaseBand, AnswerSlot, SpendClip), what a card let go does (drag.ts), and the numbers the page shows
// while it hangs over one of them. So a place that is marked takes it, and one that would refuse it wears no mark. What
// a place takes is the engine's word: a legal play, a legal answer, a spend whose plan puts symbols on that step.
//
// The owner, 2026-12-24, of every game where something is carried: "we should show highlights of the acceptable
// positions".

import { useSyncExternalStore } from "react";
import type { CardUid, EncounterView, EndTurnPlan, EnemyUid, Observation, SentTo, StepKey } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Store } from "../shared/app/store.ts";
import type { Session } from "../shared/session/session.ts";
import { eventsOf } from "../shared/preview/preview.ts";
import { answerKey, answerTakes, answersHim, bribeTakes } from "./answer.ts";
import { askedFirst, askedOf } from "./asked.ts";
import { stepsOf } from "./beats.ts";
import { dragOf } from "./drag.ts";
import { hunchWith } from "./hunch.ts";
import type { HunchWith } from "./hunch.ts";
import type { EncounterModel } from "./model.ts";
import { optionalTakes, stepTakes } from "./optional.ts";

/** What a card let go there does: it is put on the case, or given to a man, at once because an open choice asks for it (`now`), played, pitched into a slot, there with the optional step first, or given to the man whose move it stops, the one he makes this turn or (`ahead`) the one he shows for the next. */
export type Zone = "play" | "spend" | "optional" | "answer" | "ahead" | "now";

/** The answer that puts a card on the case at once, on this step or, with none, where the rules put it, or gives it to this man, whom it stops. */
export const nowKey = (uid: number, step: string | null, man: number | null = null): string => `chooseCard:${uid}${man !== null ? `>@e${man}` : step === null ? "" : `>${step}`}`;

/** Whether a card let go there stops somebody. */
export const stopsHim = (zone: Zone | null | undefined): zone is "answer" | "ahead" => zone === "answer" || zone === "ahead";

export type Goes = { readonly zone: Zone; readonly target: number | null; readonly step?: StepKey };
export const NOWHERE = { zone: null, target: null } as const;

/** A place that takes it. `strong`: it does more than another there: it fells the man, stops a blow, fills the step or closes the case. */
export type Spot = { readonly goes: Goes; readonly strong: boolean };
export type Places = ReadonlyMap<string, Spot>;

export const ROOM = "room";
export const SLOT = "slot";
export const OPTIONAL = "optional";
export const manAt = (uid: number): string => `man:${uid}`;
export const boxAt = (uid: number, ahead: boolean): string => `box:${uid}${ahead ? ":ahead" : ""}`;
/** The box beside his own that takes any card (answer.ts `bribeFor`). */
export const bribeAt = (uid: number): string => `box:${uid}:bribe`;
export const stepAt = (key: string): string => `step:${key}`;

/** The staged spend as END TURN sends it. */
type Staged = { readonly spend: readonly CardUid[]; readonly optionalFirst: boolean; readonly sent: SentTo };

/** The staged spend without this card. */
function without(st: Staged, uid: CardUid): Staged {
  const { [uid]: _, ...sent } = st.sent;
  return { ...st, spend: st.spend.filter((u) => u !== uid), sent };
}

const planOf = (s: Session, st: Staged): EndTurnPlan | null => s.plan(st.spend, st.optionalFirst, st.sent);

/** The staged spend with this card in it, on the step it is put on where that is his to say (store.ts `stage`): of one step open, or one that opens as the others fill, the rules place it. */
function having(s: Session, st: Staged, uid: CardUid, step: StepKey | null, optionalFirst: boolean): Staged {
  const spend = st.spend.includes(uid) ? st.spend : [...st.spend, uid];
  const said = { spend, optionalFirst, sent: step === null ? st.sent : { ...st.sent, [uid]: step } };
  return step === null || planOf(s, said) !== null ? said : { ...said, sent: st.sent };
}

const lands = (p: EndTurnPlan, step: string, optional: boolean): number => p.landing.steps.reduce((n, x) => n + (x.step === step && x.optional === optional ? x.adds : 0), 0);
const fills = (p: EndTurnPlan, step: string): boolean => p.landing.filled.some((x) => x.step === step);

const NONE: Places = new Map();
const kept = new WeakMap<EncounterModel, { readonly staged: unknown; readonly uid: number; readonly places: Places }>();

/** The places one after another, each found by a question or two to the rules. */
function* found(store: Store, m: EncounterModel, uid: CardUid): Generator<readonly [string, Spot]> {
  if (m.enc.pending !== null) return yield* now(store, m, uid);
  yield* plays(store, m, uid);
  yield* answers(store, m, uid);
  yield* spends(store, m, uid);
}

/** Every place that takes the card `uid` as the turn stands. */
export function placesOf(store: Store, m: EncounterModel, uid: CardUid): Places {
  const { staging } = store.getSnapshot();
  const was = kept.get(m);
  if (was !== undefined && was.uid === uid && was.staged === staging) return was.places;
  const places = !m.live ? NONE : new Map(found(store, m, uid));
  kept.set(m, { staged: staging, uid, places });
  return places;
}

/** What he has in hand, in the air or raised, and the places that take it; none with his hand empty. */
export function useInHand(m: EncounterModel): { readonly uid: CardUid; readonly held: Held | null; readonly places: Places } | null {
  const store = useStore();
  const { selected } = useSnap();
  const drag = dragOf(store);
  const carried = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const over = useSyncExternalStore(drag.subscribe, drag.getOver, drag.getOver);
  const uid = carried?.uid ?? ((selected ?? askedFirst(m)) as CardUid | null);
  return uid === null ? null : { uid, held: carried ?? (over?.uid === uid ? over : null), places: placesOf(store, m, uid) };
}

/** Where a card an open choice asks for goes at once: a slot over the limit, each step that takes it, the optional one too, and each man it stops. */
function* now(store: Store, m: EncounterModel, uid: CardUid): Generator<readonly [string, Spot]> {
  const asked = askedOf(m).find((c) => c.card === uid);
  if (asked === undefined) return;
  const s = store.currentSession();
  const fillsOn = (step: StepKey | null): boolean => [...eventsOf(s?.previewPlay(nowKey(uid, step))?.events ?? [])].some(({ e }) => e.e === "stepFilled" && (step === null || e.step === step));
  yield [SLOT, { goes: { zone: "now", target: null }, strong: fillsOn(null) }];
  // One it only pays off (answer.ts `bribeFor`) has it in that box of his.
  const paid = (man: number): boolean => m.enc.enemies.find((e) => e.uid === man)?.bribe?.cards.includes(uid) === true;
  for (const man of asked.to ?? []) for (const at of [paid(man) ? bribeAt(man) : boxAt(man, false), manAt(man)]) yield [at, { goes: { zone: "now", target: man }, strong: false }];
  for (const step of asked.on) yield [step === m.enc.optional?.key ? OPTIONAL : stepAt(step), { goes: { zone: "now", target: null, step }, strong: fillsOn(step) }];
}

/** The men it is played on, or the room where it names nobody. */
function* plays(store: Store, m: EncounterModel, uid: CardUid): Generator<readonly [string, Spot]> {
  for (const o of m.playsOf(uid)) {
    const down = new Set<number>();
    for (const { e } of eventsOf(store.currentSession()?.previewPlay(o.key)?.events ?? [])) if (e.e === "defeated") down.add(e.enemy);
    yield o.target === null ? [ROOM, { goes: { zone: "play", target: null }, strong: down.size > 0 }] : [manAt(o.target), { goes: { zone: "play", target: o.target }, strong: down.has(o.target) }];
  }
}

/** Whose move it stops: his box, and he himself where the card is aimed at nobody. */
function* answers(store: Store, m: EncounterModel, uid: CardUid): Generator<readonly [string, Spot]> {
  for (const e of m.enc.enemies) {
    // This turn's move after the next one's, so that he himself takes it for the nearer of the two.
    for (const ahead of [true, false]) {
      if (!answerTakes(m, e.uid, uid, ahead) || store.currentSession()?.isLegal(answerKey(e.uid, uid, ahead)) !== true) continue;
      const move = ahead && e.justIn !== true ? e.next : e.intent;
      const spot: Spot = { goes: { zone: ahead ? "ahead" : "answer", target: e.uid }, strong: move?.parts.some((p) => p.part === "hit") === true };
      yield [boxAt(e.uid, ahead), spot];
      if (answersHim(m, e.uid, uid, ahead)) yield [manAt(e.uid), spot];
    }
    // Any card would do, so he himself never takes one for it: let go on him it plays, as it does with nobody to pay.
    if (bribeTakes(m, e.uid, uid) && store.currentSession()?.isLegal(answerKey(e.uid, uid)) === true) yield [bribeAt(e.uid), { goes: { zone: "answer", target: e.uid }, strong: e.intent?.parts.some((p) => p.part === "hit") === true }];
  }
}

/** The next slot, and each step of the case its symbols would go on from there. */
function* spends(store: Store, m: EncounterModel, uid: CardUid): Generator<readonly [string, Spot]> {
  const s = store.currentSession();
  const { staging } = store.getSnapshot();
  const inSlot = staging.spend.includes(uid);
  if (s === null || (!inSlot && (!store.spendable().has(uid) || staging.spend.length >= m.enc.spendLimit))) return;
  const rest = without(staging, uid);
  const before = planOf(s, rest);
  const spent = planOf(s, having(s, rest, uid, null, rest.optionalFirst));
  if (before === null || spent === null) return;
  const closes = (p: EndTurnPlan): boolean => p.closes && !before.closes;
  yield [SLOT, { goes: { zone: "spend", target: null }, strong: !inSlot && (closes(spent) || spent.landing.filled.some((x) => !fills(before, x.step))) }];
  // A card with no symbol of its own gives a wild, which goes on any step.
  const face = m.faceOf(uid);
  const blank = face !== null && face.symbols.length === 0 && (face.struck ?? []).length === 0;
  for (const { key } of stepsOf(m.enc.beats)) {
    if (!blank && !stepTakes(m, key, uid)) continue;
    const p = planOf(s, having(s, rest, uid, key, rest.optionalFirst));
    if (p === null || lands(p, key, false) <= lands(before, key, false)) continue;
    yield [stepAt(key), { goes: { zone: "spend", target: null, step: key }, strong: closes(p) || (fills(p, key) && !fills(before, key)) }];
  }
  const { optional } = m.enc;
  if (optional === null || !(blank || optionalTakes(m, uid))) return;
  const p = planOf(s, having(s, rest, uid, null, true));
  // What of the staged spend goes there once it is first is no doing of this card's.
  const others = planOf(s, { ...rest, optionalFirst: true });
  if (p === null || lands(p, optional.key, true) <= (others === null ? 0 : lands(others, optional.key, true))) return;
  yield [OPTIONAL, { goes: { zone: "optional", target: null }, strong: fills(p, optional.key) && !(others !== null && fills(others, optional.key)) }];
}

/** The thing he has in hand and where it would go now: a card in the air, a raised one under the mouse, one being aimed. */
export type Held = { readonly uid: CardUid; readonly zone: Zone | null; readonly target: number | null; readonly step?: StepKey | null };

/**
 * What would be true if it were let go now: the spend as it would lie in the slots, and how the turn would end then.
 * `plan`: null where nothing can be said of it (what it draws or finds decides); `over`: the fight ends with it.
 */
export type Then = Staged & { readonly plan: EndTurnPlan | null; readonly over: boolean };

export function thenOf(store: Store, m: EncounterModel, h: Held): Then | null {
  const s = store.currentSession();
  if (s === null) return null;
  const { staging } = store.getSnapshot();
  const rest = without(staging, h.uid);
  const spent = (st: Staged): Then => ({ ...st, plan: planOf(s, st), over: false });
  // Out of its slot and over nothing, it goes back to the hand.
  if (h.zone === null) return spent(rest);
  if (h.zone === "spend") return spent(having(s, staging.spend.includes(h.uid) ? staging : rest, h.uid, h.step ?? null, rest.optionalFirst));
  if (h.zone === "optional") return spent(having(s, rest, h.uid, null, true));
  const key = h.zone === "now" ? nowKey(h.uid, h.step ?? null, h.target) : h.zone === "play" ? m.playsOf(h.uid).find((o) => o.target === h.target)?.key : answerKey(h.target as EnemyUid, h.uid, h.zone === "ahead");
  if (key === undefined) return spent(rest);
  const after = s.planAfter(key, rest.spend, rest.optionalFirst, rest.sent);
  return { ...rest, plan: after === "over" || after === null ? null : h.zone === "now" ? landsNow(m, s.previewPlay(key)?.obs ?? null, after) : after, over: after === "over" };
}

/** All that taking the card `uid` up and carrying it over each of its places asks of the rules, a question or two at a time (foresee.ts). */
export function* asks(store: Store, m: EncounterModel, uid: CardUid): Generator<void> {
  if (!m.live) return;
  const to: Goes[] = [];
  for (const [, spot] of found(store, m, uid)) yield void to.push(spot.goes);
  for (const h of [NOWHERE, ...to]) {
    const then = thenOf(store, m, { uid, ...h });
    yield;
    if (then !== null) yield void saidOf(store, m, then.spend, then.plan);
  }
}

/** What the slots say of a spend beside its plan: the card of the hand that would make a Hunch of it, and those of its cards that come to nothing. */
export function saidOf(store: Store, m: EncounterModel, spent: readonly CardUid[], plan: EndTurnPlan | null): { readonly near: HunchWith | null; readonly wasted: readonly CardUid[] } {
  const s = store.currentSession();
  if (s === null || plan === null || spent.length === 0) return { near: null, wasted: [] };
  const { optionalFirst, sent } = store.getSnapshot().staging;
  return { near: hunchWith(m, s, spent, store.spendable()), wasted: s.wasted(spent, optionalFirst, sent) };
}

/** What a card put on the case at once does to the steps, said as what the end of the turn puts there is: in their boxes, beforehand. */
function landsNow(m: EncounterModel, then: Observation | null, plan: EndTurnPlan): EndTurnPlan {
  if (then?.screen.view !== "encounter") return plan;
  const all = (e: EncounterView): readonly { readonly key: StepKey; readonly placed: number; readonly filled: boolean; readonly optional: boolean }[] => [...stepsOf(e.beats).map((x) => ({ ...x, optional: false })), ...(e.optional === null ? [] : [{ ...e.optional, optional: true }])];
  const was = all(m.enc);
  const steps = [...plan.landing.steps];
  const filled = [...plan.landing.filled];
  for (const x of all(then.screen)) {
    const before = was.find((b) => b.key === x.key);
    if (before === undefined || x.placed <= before.placed) continue;
    if (!steps.some((l) => l.step === x.key)) steps.push({ step: x.key, optional: x.optional, adds: x.placed - before.placed, after: x.placed });
    if (x.filled && !before.filled) filled.push({ step: x.key, optional: x.optional });
  }
  return { ...plan, landing: { ...plan.landing, steps, filled } };
}

/** Whether it is aimed at somebody when it is played: beside his box the same card is a blow. */
export const aimedIn = (places: Places): boolean => [...places.values()].some((x) => x.goes.zone === "play" && x.goes.target !== null);

