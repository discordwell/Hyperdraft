// What the encounter screen draws from one snapshot (SPEC §3.4, §4.2): labels
// from the newest encounter observation, every number that animates from the
// presented View, and card faces by uid from the final piles (falling back to
// the run's deck), so nothing hidden can show.

import type { CardUid, CardView, EncounterView, EnemyUid, HandCardView, Observation, View } from "@yard/core";
import type { Snapshot } from "../shared/app/store.ts";
import { legalOf } from "../shared/app/legal.ts";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import { encounterLayout } from "../shared/layout/encounter.ts";
import type { Frame } from "../shared/layout/screens.ts";

export type Presented = NonNullable<View["encounter"]>;

export type PlayOption = { readonly key: string; readonly target: EnemyUid | null };

export type EncounterModel = {
  readonly obs: Observation;
  /** Labels: names, steps, intents' words. */
  readonly enc: EncounterView;
  /** Numbers as presented. */
  readonly pv: Presented;
  readonly act: number;
  readonly layout: EncounterLayout;
  readonly faceOf: (uid: number) => CardView | HandCardView | null;
  /** The hand as presented, minus staged cards. */
  readonly hand: readonly { readonly uid: CardUid; readonly paired: boolean }[];
  readonly playsOf: (uid: number) => readonly PlayOption[];
  readonly enemyName: (uid: number) => string;
  /** The observation is the encounter now (not a still picture after it ended). */
  readonly live: boolean;
};

export function encounterModel(snap: Snapshot, frame: Frame): EncounterModel | null {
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
  const hand = pv.hand.filter((h) => !staged.has(h.uid));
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
  };
}
