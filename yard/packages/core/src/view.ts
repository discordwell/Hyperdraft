// The presented view and the event fold (tech-core rec 4; bible part 3 Tier 0
// "events add up to the new state"). Tier 0 checks foldEvents(projectView(old),
// events) equals projectView(new). projectView keeps the unseen pile in its
// hidden order; a client keeps engine/public-sample.ts `playerView` instead and
// folds `playerEvents` into it. Unit: protocol (U7).

import type { CardUid, EnemyUid, StepKey } from "./ids.ts";
import type { StatusTable, Statuses } from "./statuses.ts";
import { CLASSIC_STATUSES, noStatuses } from "./statuses.ts";
import { onHimself } from "./query.ts";
import type { EventBlock, GameEvent, LogEntry, TrackBeat, TrackStep, Zone } from "./events.ts";
import type { StepDef } from "./content.ts";
import type { Sym } from "./symbols.ts";
import { deckOnScreen } from "./engine/lookup.ts";
import type { CaseProgress, GameState } from "./state.ts";

export type View = {
  readonly hp: number;
  readonly gold: number;
  readonly deck: readonly CardUid[];
  readonly encounter: {
    readonly turn: number;
    readonly energy: number;
    readonly block: number;
    readonly drunk: number;
    readonly statuses: Statuses;
    /** Rules 166-168: `miss` and `dead` are this turn's marks, present only when set. */
    readonly hand: readonly { readonly uid: CardUid; readonly paired: boolean; readonly miss?: true; readonly dead?: true }[];
    readonly window: readonly CardUid[];
    readonly unseen: readonly CardUid[];
    readonly discard: readonly CardUid[];
    readonly exhausted: readonly CardUid[];
    readonly habits: readonly CardUid[];
    readonly enemies: readonly { readonly uid: EnemyUid; readonly hp: number; readonly block: number; readonly statuses: Statuses }[];
    /** Rule 183: the case's steps in their beats. */
    readonly beats: readonly TrackBeat[];
    readonly meter: number | null;
    /** Encounter v2 2.6: the step whose spot and pose Augie holds. */
    readonly augie: StepKey;
    /** Rule 28: the symbols held for later steps. */
    readonly held: { readonly symbols: readonly Sym[]; readonly wilds: number };
    /** The enemies a module caged this fight (ask T3-caged), in the order caged; absent while none is. */
    readonly caged?: readonly EnemyUid[];
    /** Those lying beaten who will get up, and the turn each stands on by himself (engine/down.ts `DownState.up`; who is here can have him up sooner, which the observation says); absent while none is. */
    readonly down?: readonly { readonly uid: EnemyUid; readonly up: number }[];
  } | null;
};

/** The symbol goal's count, or null for a step without one. */
export function stepSize(def: StepDef): number | null {
  for (const goal of def.goals) if (goal.goal === "symbols") return goal.count;
  return null;
}

/** The track as a screen follows it event by event. What a man's own step asks is his health, which no event of the track tells: a screen counts it off what it shows of him (query.ts `symbolsOfHealth`). */
export function trackBeats(progress: CaseProgress): TrackBeat[] {
  return progress.beats.map((b) => ({ steps: b.steps.map((s): TrackStep => ({ key: s.key, placed: s.placed, size: onHimself(s.def) === null ? stepSize(s.def) : null, filled: s.filled, ...(s.lost === true ? { lost: true as const } : {}), ...(s.over === true ? { over: true as const } : {}) })) }));
}

export function meterView(progress: CaseProgress): number | null {
  return progress.meter === null ? null : progress.meter.filled;
}

export function projectView(state: GameState): View {
  const run = state.run;
  const deck = deckOnScreen(state).map((c) => c.uid);
  if (state.screen.screen !== "encounter") return { hp: run.hp, gold: run.gold, deck, encounter: null };
  const enc = state.screen.enc;
  const p = enc.piles;
  return {
    hp: run.hp,
    gold: run.gold,
    deck,
    encounter: {
      turn: enc.turn,
      energy: enc.player.energy,
      block: enc.player.block,
      drunk: enc.player.drunk,
      statuses: { ...enc.player.statuses },
      hand: p.hand.map((h) => ({ uid: h.uid, paired: h.paired, ...(h.miss === true ? { miss: true as const } : {}), ...(h.dead === true ? { dead: true as const } : {}) })),
      window: [...p.window],
      unseen: [...p.unseen],
      discard: [...p.discard],
      exhausted: [...p.exhausted],
      habits: [...p.habits],
      enemies: enc.enemies.map((e) => ({ uid: e.uid, hp: e.hp, block: e.block, statuses: { ...e.statuses } })),
      beats: trackBeats(enc.progress),
      meter: meterView(enc.progress),
      augie: enc.stage.augie,
      held: { symbols: [...enc.progress.held.symbols], wilds: enc.progress.held.wilds },
      ...(enc.down === undefined || enc.down.length === 0 ? {} : { down: enc.down.map((d) => ({ uid: d.enemy.uid, up: d.up })) }),
      ...((caged) => (caged.length === 0 ? {} : { caged }))(enc.defeated.flatMap((d) => (d.caged === undefined ? [] : [d.caged]))),
    },
  };
}

// ---------------------------------------------------------------------------
// The fold works on a mutable copy.

type MEnemy = { uid: EnemyUid; hp: number; block: number; statuses: Statuses };
type MStep = { key: StepKey; placed: number; size: number | null; filled: boolean; lost?: true; over?: true };
type MEnc = {
  turn: number;
  energy: number;
  block: number;
  drunk: number;
  statuses: Statuses;
  hand: { uid: CardUid; paired: boolean; miss?: true; dead?: true }[];
  window: CardUid[];
  unseen: CardUid[];
  discard: CardUid[];
  exhausted: CardUid[];
  habits: CardUid[];
  enemies: MEnemy[];
  beats: { steps: MStep[] }[];
  meter: number | null;
  augie: StepKey;
  held: { symbols: Sym[]; wilds: number };
  caged?: EnemyUid[];
  down?: { uid: EnemyUid; up: number }[];
};
type MView = { hp: number; gold: number; deck: CardUid[]; encounter: MEnc | null };

function thaw(v: View): MView {
  const e = v.encounter;
  return {
    hp: v.hp,
    gold: v.gold,
    deck: [...v.deck],
    encounter:
      e === null
        ? null
        : {
            turn: e.turn,
            energy: e.energy,
            block: e.block,
            drunk: e.drunk,
            statuses: { ...e.statuses },
            hand: e.hand.map((h) => ({ ...h })),
            window: [...e.window],
            unseen: [...e.unseen],
            discard: [...e.discard],
            exhausted: [...e.exhausted],
            habits: [...e.habits],
            enemies: e.enemies.map((x) => ({ ...x, statuses: { ...x.statuses } })),
            beats: e.beats.map((b) => ({ steps: b.steps.map((s) => ({ ...s })) })),
            meter: e.meter,
            augie: e.augie,
            held: { symbols: [...e.held.symbols], wilds: e.held.wilds },
            ...(e.caged === undefined ? {} : { caged: [...e.caged] }),
            ...(e.down === undefined ? {} : { down: e.down.map((d) => ({ ...d })) }),
          },
  };
}

/** The card zones the view tracks. `resolving`, `revealed`, `deck` and `gone` are not shown. */
type ListZone = "window" | "unseen" | "discard" | "exhausted" | "habits";

function isListZone(z: Zone): z is ListZone {
  return z === "window" || z === "unseen" || z === "discard" || z === "exhausted" || z === "habits";
}

/** Takes the card out of every shown zone, so a move is right whichever zone the event names as `from`. */
function lift(enc: MEnc, uid: CardUid): void {
  enc.hand = enc.hand.filter((h) => h.uid !== uid);
  enc.window = enc.window.filter((u) => u !== uid);
  enc.unseen = enc.unseen.filter((u) => u !== uid);
  enc.discard = enc.discard.filter((u) => u !== uid);
  enc.exhausted = enc.exhausted.filter((u) => u !== uid);
  enc.habits = enc.habits.filter((u) => u !== uid);
}

function insertAt<T>(list: T[], index: number, item: T): void {
  const at = index < 0 ? 0 : index > list.length ? list.length : index;
  list.splice(at, 0, item);
}

function put(enc: MEnc, uid: CardUid, to: Zone, index: number): void {
  lift(enc, uid);
  if (to === "hand") insertAt(enc.hand, index, { uid, paired: false });
  else if (isListZone(to)) insertAt(enc[to], index, uid);
}

function insertSorted(list: CardUid[], uid: CardUid): void {
  if (list.includes(uid)) return;
  let i = 0;
  while (i < list.length && list[i]! < uid) i++;
  list.splice(i, 0, uid);
}

/** Off the floor: he stands, or he is gone. */
function liftDown(enc: MEnc, uid: EnemyUid): void {
  const left = enc.down?.filter((d) => d.uid !== uid) ?? [];
  if (left.length > 0) enc.down = left;
  else delete enc.down;
}

function stepOf(enc: MEnc, key: StepKey): MStep | undefined {
  for (const b of enc.beats) for (const s of b.steps) if (s.key === key) return s;
  return undefined;
}

function unitStatuses(v: MView, unit: { readonly unit: "player" } | { readonly unit: "enemy"; readonly uid: EnemyUid }): Statuses | null {
  const enc = v.encounter;
  if (enc === null) return null;
  if (unit.unit === "player") return enc.statuses;
  return enc.enemies.find((e) => e.uid === unit.uid)?.statuses ?? null;
}

function apply(v: MView, ev: GameEvent, table: StatusTable): void {
  const enc = v.encounter;
  switch (ev.e) {
    case "cardMoved":
      if (enc !== null) put(enc, ev.card, ev.to, ev.index);
      return;
    case "shuffled":
      // Rule 19: the shuffled cards form the draw pile, top first, below anything still in it.
      if (enc !== null) {
        for (const uid of ev.order) lift(enc, uid);
        enc.unseen.push(...ev.order);
      }
      return;
    case "paired":
      if (enc !== null) for (const h of enc.hand) if (ev.cards.includes(h.uid)) h.paired = true;
      return;
    case "marked": {
      const h = enc?.hand.find((x) => x.uid === ev.card);
      if (h === undefined) return;
      if (ev.miss) h.miss = true;
      else delete h.miss;
      if (ev.dead) h.dead = true;
      else delete h.dead;
      return;
    }
    case "cardGained":
      insertSorted(v.deck, ev.card);
      return;
    case "cardRemoved":
      v.deck = v.deck.filter((u) => u !== ev.card);
      if (enc !== null) lift(enc, ev.card);
      return;
    case "hp":
      if (ev.unit.unit === "player") v.hp = ev.after;
      else {
        const uid = ev.unit.uid;
        const e = enc?.enemies.find((x) => x.uid === uid);
        if (e !== undefined) e.hp = ev.after;
      }
      return;
    case "block":
      if (enc === null) return;
      if (ev.unit.unit === "player") enc.block = ev.after;
      else {
        const uid = ev.unit.uid;
        const e = enc.enemies.find((x) => x.uid === uid);
        if (e !== undefined) e.block = ev.after;
      }
      return;
    case "status": {
      const s = unitStatuses(v, ev.unit);
      if (s !== null) s[ev.status] = ev.after;
      return;
    }
    case "energy":
      if (enc !== null) enc.energy = ev.after;
      return;
    case "drunk":
      if (enc !== null) enc.drunk = ev.after;
      return;
    case "arrived":
      // Rule 54: the right end of the row.
      if (enc !== null) {
        enc.enemies.splice(ev.at ?? enc.enemies.length, 0, { uid: ev.enemy, hp: ev.hp, block: 0, statuses: noStatuses(table) });
        if (ev.was !== undefined) {
          const caged = (enc.caged ?? []).filter((uid) => uid !== ev.was);
          if (caged.length === 0) delete enc.caged;
          else enc.caged = caged;
        }
      }
      return;
    case "defeated":
      if (enc !== null) {
        enc.enemies = enc.enemies.filter((e) => e.uid !== ev.enemy);
        if (ev.caged === true) (enc.caged ??= []).push(ev.enemy);
        if (ev.up !== undefined) (enc.down ??= []).push({ uid: ev.enemy, up: ev.own ?? ev.up });
        else liftDown(enc, ev.enemy);
      }
      return;
    case "keptOut":
      return;
    case "stoodUp":
      if (enc !== null) {
        liftDown(enc, ev.enemy);
        const at = enc.enemies.findIndex((e) => e.uid > ev.enemy);
        enc.enemies.splice(at === -1 ? enc.enemies.length : at, 0, { uid: ev.enemy, hp: ev.hp, block: 0, statuses: noStatuses(table) });
      }
      return;
    case "moved":
      if (enc !== null) {
        const from = enc.enemies.findIndex((e) => e.uid === ev.enemy);
        if (from !== -1) enc.enemies.splice(ev.at, 0, ...enc.enemies.splice(from, 1));
      }
      return;
    case "placed":
      if (enc !== null && !ev.optional) {
        const s = stepOf(enc, ev.step);
        if (s !== undefined) s.placed = ev.after;
      }
      return;
    case "unplaced":
      if (enc !== null) {
        const s = stepOf(enc, ev.step);
        if (s !== undefined) s.placed = ev.after;
      }
      return;
    case "stepFilled":
      if (enc !== null && !ev.optional) {
        const s = stepOf(enc, ev.step);
        if (s !== undefined) s.filled = true;
        if (s !== undefined && ev.lost === true) s.lost = true;
        for (const key of ev.over ?? []) {
          const other = stepOf(enc, key);
          if (other !== undefined) other.filled = other.over = true;
        }
      }
      return;
    case "rewritten":
      if (enc !== null) {
        const s = stepOf(enc, ev.step);
        if (s !== undefined) {
          s.size = stepSize(ev.to);
          s.placed = ev.placed;
        }
      }
      return;
    case "meter":
      if (enc !== null) enc.meter = ev.after;
      return;
    case "encounterStarted":
      v.encounter = {
        turn: 0,
        energy: ev.energy ?? 0,
        block: 0,
        drunk: ev.drunk ?? 0,
        statuses: noStatuses(table),
        hand: [],
        window: [],
        unseen: [],
        discard: [],
        exhausted: [],
        habits: [],
        enemies: [],
        beats: ev.beats.map((b) => ({ steps: b.steps.map((s) => ({ ...s })) })),
        meter: ev.meter,
        augie: ev.augie,
        held: { symbols: [], wilds: 0 },
      };
      return;
    case "stepWorked":
      if (enc !== null) enc.augie = ev.step;
      return;
    case "beatOpened":
      if (enc === null) return;
      enc.augie = ev.augie;
      for (const key of ev.over ?? []) {
        const left = stepOf(enc, key);
        if (left !== undefined) left.filled = left.over = true;
      }
      return;
    case "held":
      if (enc !== null) enc.held = { symbols: [...ev.symbols], wilds: ev.wilds };
      return;
    case "turnStarted":
      if (enc !== null) enc.turn = ev.turn;
      return;
    case "encounterEnded":
      v.encounter = null;
      return;
    case "gold":
      v.gold = ev.after;
      return;
    case "handFull":
    case "mech":
    case "waveIn":
    case "cardUpgraded":
    case "hit":
    case "spendLimit":
    case "intent":
    case "triggered":
    case "spent":
    case "hunch":
    case "floor":
    case "matched":
    case "late":
    case "symbolsLost":
    case "meterFull":
    case "flag":
    case "relic":
    case "piece":
    case "pieceRefused":
    case "day":
    case "leadArrived":
    case "leadGone":
    case "runEnded":
      return;
  }
}

/** Blocks and events in depth-first order, each block before its children. */
function flatten(entries: readonly LogEntry[], out: (GameEvent | EventBlock)[]): void {
  for (const entry of entries) {
    if ("block" in entry) {
      out.push(entry);
      flatten(entry.children, out);
    } else out.push(entry);
  }
}

/**
 * Applies every event, depth first, to a copy of the view. `table` is the game's statuses (`statusTableOf(game)`): a
 * fight's start and a foe coming in hold every status of it at 0, as the engine gives them.
 */
export function foldEvents(view: View, events: readonly EventBlock[], table: StatusTable = CLASSIC_STATUSES): View {
  const v = thaw(view);
  const flat: (GameEvent | EventBlock)[] = [];
  flatten(events, flat);
  for (const entry of flat) if (!("block" in entry)) apply(v, entry, table);
  return v;
}

/**
 * `foldEvents` for a view a player holds (engine/public-sample.ts `playerView`): its draw pile stays in uid order, since
 * its order is hidden, wherever an event puts a card in it. Regression (2026-12-21): a card put on the bottom of the
 * pile, or a spent pile shuffled under the cards left in it, was folded in at its true place, so the page's view of the
 * pile parted from the engine's until the next step.
 */
export function foldPlayerEvents(view: View, events: readonly EventBlock[], table: StatusTable = CLASSIC_STATUSES): View {
  const v = foldEvents(view, events, table);
  return v.encounter === null ? v : { ...v, encounter: { ...v.encounter, unseen: [...v.encounter.unseen].sort((a, b) => a - b) } };
}

/**
 * Folds the events that come before the last block of kind `stop`, depth
 * first; with no such block, folds them all. The example runner reads the
 * moment after an enemy turn this way (examples/types.ts `afterEnemyTurn`).
 */
export function foldEventsUntilLast(view: View, events: readonly EventBlock[], stop: EventBlock["block"], table: StatusTable = CLASSIC_STATUSES): View {
  const flat: (GameEvent | EventBlock)[] = [];
  flatten(events, flat);
  let end = flat.length;
  for (let i = flat.length - 1; i >= 0; i--) {
    const entry = flat[i]!;
    if ("block" in entry && entry.block === stop) {
      end = i;
      break;
    }
  }
  const v = thaw(view);
  for (let i = 0; i < end; i++) {
    const entry = flat[i]!;
    if (!("block" in entry)) apply(v, entry, table);
  }
  return v;
}
