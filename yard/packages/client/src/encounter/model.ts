// What the encounter screen draws from one snapshot (SPEC §3.4, §4.2): labels
// from the newest encounter observation, every number that animates from the
// presented View, and card faces by uid from the final piles (falling back to
// the run's deck), so nothing hidden can show.
//
// The hand keeps core order with a slot for every card, a staged one included
// (drawn as an empty slot that says it is in the clip), so staging never moves
// another card: hand order decides Pairs (rule 91), so it stays put and
// readable.

import type { AugiePose, CardUid, CardView, Content, EncounterView, EnemyUid, Facing, HandCardView, Mark, Observation, StepKey, View } from "@yard/core";
import { parseSpendPayload } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { witnessOf } from "@yard/content-noir";
import type { Snapshot } from "../shared/app/store.ts";
import { legalOf } from "../shared/app/legal.ts";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import { encounterLayout } from "../shared/layout/encounter.ts";
import { figureCounts } from "../shared/layout/figures.ts";
import type { Frame, Point, Rect } from "../shared/layout/screens.ts";
import { figureBox } from "../shared/layout/stand.ts";
import { photoOnPhone } from "../shared/ui/photo.ts";
import { artManifest, newcomer, personEntry } from "../shared/assets/resolve.ts";
import { SPEAKS_FROM } from "../assets/cast.ts";
import type { Lying } from "../stage/scene.ts";
import { arrivalsOf, leanOf, roomIntentOf, standersOf, standingOf, wokenIn } from "../stage/scene.ts";
import { stepsOf } from "./beats.ts";
import type { PairReader } from "./pairs.ts";
import { pairReaders } from "./pairs.ts";
import { payLines } from "./pays.ts";
import { ruleWords } from "./RuleSign.tsx";
import type { Serves } from "./serves.ts";
import { servesOf } from "./serves.ts";
import type { Telling } from "./telling.tsx";
import { tellerWords, tellingOf } from "./telling.tsx";

export type Presented = NonNullable<View["encounter"]>;

export type PlayOption = { readonly key: string; readonly target: EnemyUid | null };

/** `paired`: Paired, while something of yours goes by it (pairs.ts); with nothing that does, no card says it is. */
export type HandSlot = { readonly uid: CardUid; readonly paired: boolean; readonly staged: boolean };

/**
 * Someone in the picture who is not in the fight (rule 184): a bystander, or an enemy of a wave still to come where it
 * waits. Where the stage draws it, for its tooltip, for a card dropped on it to go back, and for the tell and the line.
 */
export type Extra = {
  readonly key: string;
  readonly kind: "person" | "waiting";
  /** A person id, or an enemy id. */
  readonly id: string;
  /** The figure a waiting enemy is drawn as, where that is not his kind's own (stage/scene.ts `StageWaiting.figure`). */
  readonly figure?: string;
  readonly name: string;
  /** A waiting enemy's fixed cast name (rule 146: "the beat cop"), which a line's speaker may name; null for a person. */
  readonly cast: string | null;
  readonly wave: number | null;
  /** A waiting figure whose wave's tell shows (rule 179). */
  readonly due: boolean;
  readonly feet: Point;
  readonly box: Rect;
};

/** A card of yours that lies before somebody who plays it at you, and what it does in his hands: the damage you take of it before your Block, and the Block he has of it. */
export type LaidCard = { readonly uid: CardUid; readonly hits: number; readonly covers: number };

export type EncounterModel = {
  readonly obs: Observation;
  /** Labels: names, steps, intents' words. */
  readonly enc: EncounterView;
  /** Numbers as presented. */
  readonly pv: Presented;
  readonly act: number;
  /** The screen's places, those of the enemies in the order of `pv.enemies`. */
  readonly layout: EncounterLayout;
  /** Those lying beaten who will get up, each where he stood. */
  readonly lying: readonly Lying[];
  readonly faceOf: (uid: number) => CardView | HandCardView | null;
  /** The same card as it is printed, with nothing of yours in its numbers. */
  readonly printedOf: (uid: number) => CardView | null;
  /** The hand as presented, in core order; staged cards keep their slot. */
  readonly hand: readonly HandSlot[];
  /** Whoever of yours goes by a card's being Paired. */
  readonly pairReaders: readonly PairReader[];
  /** What of it serves the open step: the cards that stand up, and the symbols it takes. */
  readonly serves: Serves;
  readonly playsOf: (uid: number) => readonly PlayOption[];
  /** Whose move comes to nothing as the turn stands, a staged spend counted (`idleOf`): there is nothing of theirs to stop. Absent while a replay runs. */
  readonly idle?: ReadonlySet<number>;
  /** The cards of yours somebody plays at you if the turn ends as it stands, a staged spend counted, in a case that lays just those out (core content CaseDef.faceUp "his"); while a replay runs, those of them still there. Absent in any other. */
  readonly laid?: readonly LaidCard[];
  /** What a run told by somebody else says before its first card (telling.tsx); null in any other fight. */
  readonly telling: Telling | null;
  readonly enemyName: (uid: number) => string;
  /** An enemy's kind (its EnemyId), a dying one's included, or null when no observation of this session named it. */
  readonly kindOf: (uid: number) => string | null;
  /** An enemy's fixed cast name (rule 146), or null. */
  readonly castOf: (uid: number) => string | null;
  /** The figure an enemy is drawn as: the person its cast name shows (art top-up 3), else its kind; null when unknown. */
  readonly drawnAs: (uid: number) => string | null;
  /** The figure the next of an enemy kind would come in as now: whoever of it waits in the picture first. */
  readonly comesAs: (enemy: string) => string;
  /** An enemy's max HP, a dying one's included. */
  readonly maxHpOf: (uid: number) => number | null;
  /** The observation is the encounter now (not a still picture after it ended). */
  readonly live: boolean;
  /** The free place on the stage a card that needs nobody is played to (the tutorial's arrow): high between Augie's reach and the intents. */
  readonly playPoint: Rect;
  /** Where Augie's hand is as he stands, for a page whose stage does not draw him. */
  readonly augieHand: Point;
  /**
   * Augie's step as presented (the fold's `augie`: the step he last put symbols on, or the first of a beat that opened
   * since), and its spot and pose from the observation's steps (encounter v2 2.6; ui-v2 D14).
   */
  readonly augie: { readonly step: StepKey; readonly at: Mark; readonly pose: AugiePose; readonly faces: Facing; /** His head where the stage draws it at rest (LineBubble.tsx), once it does: the middle of it and its top. */ readonly head?: { readonly x: number; readonly top: number } };
  /** The bystanders and the waiting figures as presented, where the stage stands them. */
  readonly extras: readonly Extra[];
};

/** The row as it is laid out: everybody standing, and those lying beaten in the places they keep (`up`: the turn each stands on). */
export function rowOf(pv: Presented): readonly { readonly uid: number; readonly up: number | null }[] {
  const row: { readonly uid: number; readonly up: number | null }[] = pv.enemies.map((e) => ({ uid: e.uid, up: null }));
  for (const d of pv.down ?? []) {
    const i = row.findIndex((e) => e.uid > d.uid);
    row.splice(i === -1 ? row.length : i, 0, d);
  }
  return row;
}

/** A layout of the whole row, as the places of those standing (which everything on the screen reads by their order) and of those lying. */
export function splitRow(whole: EncounterLayout, row: ReturnType<typeof rowOf>): { readonly layout: EncounterLayout; readonly lying: readonly Lying[] } {
  const lying = row.flatMap((e, i) => (e.up === null ? [] : [{ uid: e.uid, up: e.up, feet: whole.enemyFeet[i]!, height: whole.enemyHeights[i]!, slot: whole.enemySlots[i]!, plate: whole.enemyPlates[i]! }]));
  if (lying.length === 0) return { layout: whole, lying };
  const standing = <T>(xs: readonly T[]): T[] => xs.filter((_, i) => row[i]?.up === null);
  const { enemySlots, enemyFeet, enemyHeights, enemyDrawn, heads, enemyPlates, chips } = whole;
  return { layout: { ...whole, enemySlots: standing(enemySlots), enemyFeet: standing(enemyFeet), enemyHeights: standing(enemyHeights), enemyDrawn: standing(enemyDrawn), heads: standing(heads), enemyPlates: standing(enemyPlates), chips: standing(chips) }, lying };
}

/**
 * The cards on the clip: what he has laid, and as the turn ends what he ended it with, each until it is spent. Whoever goes first
 * for a card past the limit moves before that, and the cards lie where he put them meanwhile, not back in his hand.
 */
export function laidCards(snap: Pick<Snapshot, "staging" | "busy" | "acting" | "obs" | "encounter" | "view">): readonly CardUid[] {
  const a = snap.acting, pv = snap.view?.encounter ?? null;
  if (!snap.busy || a?.t !== "endTurn" || pv === null) return snap.staging.spend;
  // The next turn's hand is dealt in the same replay, and a card spent can be in it again.
  if (snap.obs?.screen.view === "encounter" && pv.turn >= snap.encounter!.turn) return snap.staging.spend;
  return (parseSpendPayload(a.payload)?.spend ?? []).filter((uid) => pv.hand.some((h) => h.uid === uid));
}

/** How many places for spent cards are drawn: as many as the limit has, and where it can be passed (core `pastLimit`) one more than are taken, while the hand has a card for it. */
export const slotsShown = (enc: Pick<EncounterView, "spendLimit" | "pastLimit" | "hand">, staged: number): number =>
  Math.max(enc.spendLimit, staged + (enc.pastLimit !== undefined && staged >= enc.spendLimit && staged < enc.hand.length ? 1 : 0));

/**
 * `away`: cards the effects layer is carrying out of the clip during a spend replay. `content` sizes the figures. `placing`:
 * the step Augie is putting symbols on now.
 */
export function encounterModel(snap: Snapshot, frame: Frame, content: Content, away: ReadonlySet<number> = new Set(), rowK = 1, placing: StepKey | null = null): EncounterModel | null {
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
    for (const f of src.rack ?? []) faces.set(f.card.uid, f.card);
    if (src.pending?.choice === "scryPlace") for (const c of src.pending.revealed) faces.set(c.uid, c);
  }
  const staged = new Set<number>(laidCards(snap).filter((uid) => !away.has(uid)));
  const faceOf = (uid: number) => faces.get(uid) ?? null;
  const printedOf = (uid: number) => obs.run.deck.find((c) => c.uid === uid) ?? null;
  const readers = pairReaders(content, obs.run, pv, faceOf);
  const hand = pv.hand.filter((h) => !away.has(h.uid)).map((h) => ({ uid: h.uid, paired: h.paired && readers.length > 0, staged: staged.has(h.uid) }));
  const plays = new Map<number, PlayOption[]>();
  for (const l of legalOf(obs, "play")) {
    const list = plays.get(l.action.card) ?? [];
    list.push({ key: l.key, target: l.action.target });
    plays.set(l.action.card, list);
  }
  // A plate's title is the cast or the enemy's name, numbered (by its uid) as the log numbers it. An enemy dying in a replay is gone
  // from the newest observation; the store remembers it. Regressions (2026-12-03, VERIFY-client defects 13 and 14): a
  // dying plate read "?" and its current HP over itself, and two Ragpickers' plates both read RAGPICKER while the log
  // said Ragpicker 1 and Ragpicker 2; (screen look 2, defect 11) with one Goon left the heart tag said "Goon: 7".
  const known = (uid: number) => enc.enemies.find((e) => e.uid === uid) ?? enc.down?.find((e) => e.uid === uid) ?? snap.knownEnemies.get(uid) ?? null;
  const titleOf = (uid: number): string => {
    const k = known(uid);
    return k === null ? `Enemy ${uid}` : "title" in k ? k.title : (k.cast ?? k.name);
  };
  const onBoard = [...new Set([...pv.enemies, ...(pv.down ?? []), ...enc.enemies, ...(enc.down ?? [])].map((e) => e.uid))];
  // Numbered only where another foe on the board shares the name, as the log and the controls name them (protocol
  // narrate.ts, names.ts spokenName; WORDS.md rule 7, no id): the words build's lookers (2026-12-09) read "THE RAGMAN 5"
  // and "Big Sal 2" as serial numbers.
  const shared = (uid: number) => onBoard.some((o) => o !== uid && titleOf(o) === titleOf(uid));
  const names = new Map<number, string>(onBoard.map((uid) => [uid, shared(uid) ? `${titleOf(uid)} ${uid}` : titleOf(uid)]));
  const kindOf = (uid: number): string | null => {
    const k = known(uid);
    return k === null ? null : k.enemy;
  };
  const castOf = (uid: number): string | null => {
    const k = known(uid);
    return k === null ? null : k.cast;
  };
  const drawnAs = (uid: number): string | null => snap.knownEnemies.get(uid)?.figure ?? kindOf(uid);
  const augie = augieOf(enc, pv, placing);
  const row = rowOf(pv);
  const serves = servesOf(enc, pv.beats, hand.map((h) => h.uid), faceOf);
  const room = enc.mech?.["case"] as CaseView | undefined;
  const telling = tellingOf(obs.run);
  // One of the two lies out at a time.
  // Both lie on the one slip, one after the other: there is room for the longer.
  const [rule, tells] = [room?.says === undefined ? "" : ruleWords(room, room.says.line), telling === null ? "" : tellerWords(telling.line)];
  const says = rule.length < tells.length ? tells : rule;
  const { near, tune } = (room?.now ?? {}) as { readonly near?: number; readonly tune?: string };
  const whole = encounterLayout(frame, {
    ...figureCounts(content, enc.case.id, row.map((e) => drawnAs(e.uid))),
    hand: hand.length,
    stands: hand.map((h) => serves.up.has(h.uid)),
    kept: obs.run.relics.length + (witnessOf(obs.run.tuning?.name) === null ? 0 : 1),
    spendSlots: slotsShown(enc, laidCards(snap).length),
    augie: augie.at,
    pose: augie.pose,
    rowK,
    ...(near === undefined ? {} : { near }),
    floor: Math.max(0, ...row.map((e) => snap.knownEnemies.get(e.uid)?.floor ?? 0)),
    kit: obs.run.kit !== undefined,
    purse: room?.sale?.pays === "gold",
    photo: photoOnPhone(obs.run) === "beside",
    pays: payLines(enc),
    ...(says === "" || enc.turn > 1 ? {} : { says, text: snap.settings.text }),
    ...(tune === undefined ? {} : { tune: true as const }),
    owed: live ? (enc.rack?.length ?? 0) : 0,
    inPlay: pv.habits.length,
    // The place in the room for whoever is called to speak is kept whether he is in it or not.
    by: [...(snap.stage ?? enc.stage).people.map((p) => p.at), ...(SPEAKS_FROM[enc.case.id] === undefined ? [] : [SPEAKS_FROM[enc.case.id]!])],
  });
  const { layout, lying } = splitRow(whole, row);
  // The play point (SPEC §8.4): high on the stage, in the gap between Augie's reach and the first enemy's slot, under the
  // Scene's chips and the intent lane. On a spot that leaves no such gap, behind his back.
  const pw = layout.card.w * PLAY_SCALE;
  const ph = layout.card.h * PLAY_SCALE;
  const reach = layout.augie.feet.x + layout.augie.height * 0.55;
  const right = (layout.enemySlots[0]?.x ?? layout.intentLane.x) - 8 - pw;
  const behind = layout.augieBack - 8 - pw;
  const px = right < reach && behind > layout.stage.x + 8 ? behind : Math.max(layout.stage.x + 8, Math.min(right, (reach + right) / 2));
  const extras = extrasOf(layout, snap, enc, content);
  return {
    obs,
    enc,
    pv,
    act: obs.run.act,
    telling,
    layout,
    lying,
    faceOf,
    printedOf,
    hand,
    pairReaders: readers,
    serves,
    playsOf: (uid) => plays.get(uid) ?? [],
    enemyName: (uid) => names.get(uid) ?? `Enemy ${uid}`,
    kindOf,
    castOf,
    drawnAs,
    maxHpOf: (uid) => known(uid)?.maxHp ?? null,
    live,
    playPoint: { x: px, y: layout.scene.y + layout.scene.h + 8, w: pw, h: ph },
    augieHand: { x: layout.augie.feet.x + (augie.faces === "left" ? -1 : 1) * layout.augie.height * 0.25, y: layout.augie.feet.y - layout.augie.height * 0.62 },
    augie,
    comesAs: (enemy) => {
      const waits = extras.find((e) => e.kind === "waiting" && e.id === enemy);
      return (waits !== undefined ? waits.figure : newcomer(enemy, null, [...snap.knownEnemies.values()].filter((k) => k.comes === undefined), []).figure) ?? enemy;
    },
    extras,
  };
}

/**
 * Augie's step as presented, or the one he is putting symbols on, and its spot and pose. A Rewrite keeps a step's key, spot and pose (core/src/stage.ts
 * `stepStaging`), so the presented key finds them among the newest observation's steps.
 */
export function augieOf(enc: EncounterView, pv: Presented, placing: StepKey | null = null): EncounterModel["augie"] {
  const worked = stepsOf(enc.beats).find((s) => s.key === (placing ?? pv.augie));
  return worked === undefined ? enc.stage.augie : { step: worked.key, at: worked.at, pose: worked.pose, faces: worked.faces };
}

function extrasOf(layout: EncounterLayout, snap: Snapshot, enc: EncounterView, content: Content): Extra[] {
  const st = standersOf(layout, snap.stage === null ? standingOf(enc, content) : { ...snap.stage, woken: wokenIn(enc, content), lean: leanOf(enc), room: { at: enc.scene.at, arrivals: arrivalsOf(roomIntentOf(snap, enc)) } }, content, enc.case.id, snap.knownEnemies);
  const m = artManifest();
  // A figure seen through an opening shows only inside it: its box is the part of it there.
  const boxOf = (feet: Point, height: number, art: { readonly canvas: readonly [number, number]; readonly anchor: number } | undefined, clip: readonly Point[] | null) => {
    const b = figureBox(feet, height, art?.canvas ?? null, art?.anchor ?? null);
    if (clip === null) return b;
    const x0 = Math.max(b.x, Math.min(...clip.map((p) => p.x)));
    const y0 = Math.max(b.y, Math.min(...clip.map((p) => p.y)));
    const x1 = Math.min(b.x + b.w, Math.max(...clip.map((p) => p.x)));
    const y1 = Math.min(b.y + b.h, Math.max(...clip.map((p) => p.y)));
    return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) };
  };
  return [
    ...st.people.map((p): Extra => ({ key: p.key, kind: "person", id: p.who, name: p.name, cast: null, wave: null, due: false, feet: p.feet, box: boxOf(p.feet, p.height, personEntry(p.drawn ?? p.who), p.clip) })),
    ...st.waiting.map((w): Extra => ({ key: w.key, kind: "waiting", id: w.id, ...(w.figure === undefined ? {} : { figure: w.figure }), name: w.name, cast: w.cast, wave: w.wave, due: w.due, feet: w.feet, box: boxOf(w.feet, w.height, w.drawn !== undefined ? m?.people[w.drawn] : m?.characters[w.figure ?? w.id], w.clip) })),
  ];
}

/** The play point's size, against a hand card's. */
const PLAY_SCALE = 0.75;

const drawn = new WeakMap<object, EncounterModel>();

/** Keeps the model the screen drew last, per store, for a drag that outlives the render that started it. */
export function rememberModel(store: object, m: EncounterModel): void {
  drawn.set(store, m);
}

export function currentModel(store: object): EncounterModel | null {
  return drawn.get(store) ?? null;
}
