// What the encounter screen draws from one snapshot (SPEC §3.4, §4.2): labels
// from the newest encounter observation, every number that animates from the
// presented View, and card faces by uid from the final piles (falling back to
// the run's deck), so nothing hidden can show.
//
// The hand keeps core order with a slot for every card, a staged one included
// (drawn as an empty slot that says it is in the clip), so staging never moves
// another card: hand order decides Pairs (rule 91), so it stays put and
// readable.

import type { CardUid, CardView, EncounterView, EnemyUid, HandCardView, Observation, View } from "@yard/core";
import type { Snapshot } from "../shared/app/store.ts";
import { legalOf } from "../shared/app/legal.ts";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import { encounterLayout } from "../shared/layout/encounter.ts";
import type { Frame, Rect } from "../shared/layout/screens.ts";

export type Presented = NonNullable<View["encounter"]>;

export type PlayOption = { readonly key: string; readonly target: EnemyUid | null };

export type HandSlot = { readonly uid: CardUid; readonly paired: boolean; readonly staged: boolean };

export type EncounterModel = {
  readonly obs: Observation;
  /** Labels: names, steps, intents' words. */
  readonly enc: EncounterView;
  /** Numbers as presented. */
  readonly pv: Presented;
  readonly act: number;
  readonly layout: EncounterLayout;
  readonly faceOf: (uid: number) => CardView | HandCardView | null;
  /** The hand as presented, in core order; staged cards keep their slot. */
  readonly hand: readonly HandSlot[];
  readonly playsOf: (uid: number) => readonly PlayOption[];
  readonly enemyName: (uid: number) => string;
  /** The observation is the encounter now (not a still picture after it ended). */
  readonly live: boolean;
  /** Where a played card hangs while it resolves: between Augie and the enemy row, at hand size. */
  readonly playPoint: Rect;
};

/** `away`: cards the effects layer is carrying out of the clip during a spend replay. */
export function encounterModel(snap: Snapshot, frame: Frame, away: ReadonlySet<number> = new Set()): EncounterModel | null {
  const obs = snap.obs;
  const enc = snap.encounter;
  const pv = snap.view?.encounter ?? snap.stillEncounter;
  if (obs === null || enc === null || pv === null) return null;
  const live = obs.screen.view === "encounter";
  const faces = new Map<number, CardView | HandCardView>();
  for (const c of obs.run.deck) faces.set(c.uid, c);
  for (const src of [enc, live ? (obs.screen as EncounterView) : null]) {
    if (src === null) continue;
    for (const c of [...src.discard, ...src.exhausted, ...src.habits, ...src.window, ...src.bothSpends, ...src.hand]) faces.set(c.uid, c);
    if (src.pending?.choice === "scryPlace") faces.set(src.pending.card.uid, src.pending.card);
  }
  const staged = new Set<number>(snap.staging.spend);
  const hand = pv.hand.filter((h) => !away.has(h.uid)).map((h) => ({ uid: h.uid, paired: h.paired, staged: staged.has(h.uid) }));
  const plays = new Map<number, PlayOption[]>();
  for (const l of legalOf(obs, "play")) {
    const list = plays.get(l.action.card) ?? [];
    list.push({ key: l.key, target: l.action.target });
    plays.set(l.action.card, list);
  }
  const names = new Map<number, string>();
  for (const e of enc.enemies) names.set(e.uid, e.cast ?? e.name);
  const layout = encounterLayout(frame, {
    enemies: pv.enemies.length,
    steps: pv.steps.length,
    hand: hand.length,
    side: enc.optional !== null || enc.meter !== null,
    nextTurn: enc.nextTurn.length,
    stalling: enc.stalling !== null,
    spendSlots: Math.max(enc.spendLimit, snap.staging.spend.length),
  });
  const card = layout.card;
  const cx = (layout.augie.feet.x + layout.intentLane.x) / 2;
  const cy = layout.stage.y + layout.stage.h * 0.42;
  return {
    obs,
    enc,
    pv,
    act: obs.run.act,
    layout,
    faceOf: (uid) => faces.get(uid) ?? null,
    hand,
    playsOf: (uid) => plays.get(uid) ?? [],
    enemyName: (uid) => names.get(uid) ?? `Enemy ${uid}`,
    live,
    playPoint: { x: cx - card.w / 2, y: cy - card.h / 2, w: card.w, h: card.h },
  };
}

const drawn = new WeakMap<object, EncounterModel>();

/** Keeps the model the screen drew last, per store, for a drag that outlives the render that started it. */
export function rememberModel(store: object, m: EncounterModel): void {
  drawn.set(store, m);
}

export function currentModel(store: object): EncounterModel | null {
  return drawn.get(store) ?? null;
}
