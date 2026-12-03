// The presented view and the event fold (tech-core rec 4; bible part 3 Tier 0
// "events add up to the new state"). A client keeps a View and advances it
// event by event; Tier 0 checks foldEvents(projectView(old), events) equals
// projectView(new). Unit: protocol (U7).

import type { CardUid, EnemyUid, StepKey } from "./ids.ts";
import type { Statuses } from "./statuses.ts";
import { noStatuses } from "./statuses.ts";
import type { EventBlock, GameEvent, LogEntry, Zone } from "./events.ts";
import type { StepDef } from "./content.ts";
import type { GameState } from "./state.ts";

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
    readonly hand: readonly { readonly uid: CardUid; readonly paired: boolean }[];
    readonly window: readonly CardUid[];
    readonly unseen: readonly CardUid[];
    readonly discard: readonly CardUid[];
    readonly exhausted: readonly CardUid[];
    readonly habits: readonly CardUid[];
    readonly enemies: readonly { readonly uid: EnemyUid; readonly hp: number; readonly block: number; readonly statuses: Statuses }[];
    /** `size` is the symbol goal's count, or null; a Rewrite changes it. */
    readonly steps: readonly { readonly key: StepKey; readonly placed: number; readonly size: number | null; readonly survived: number; readonly filled: boolean }[];
    readonly meter: number | null;
  } | null;
};

/** The symbol goal's count, or null for a step without one. */
export function stepSize(def: StepDef): number | null {
  for (const goal of def.goals) if (goal.goal === "symbols") return goal.count;
  return null;
}

export function projectView(state: GameState): View {
  const run = state.run;
  const deck = Object.values(run.deck).map((c) => c.uid);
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
      hand: p.hand.map((h) => ({ uid: h.uid, paired: h.paired })),
      window: [...p.window],
      unseen: [...p.unseen],
      discard: [...p.discard],
      exhausted: [...p.exhausted],
      habits: [...p.habits],
      enemies: enc.enemies.map((e) => ({ uid: e.uid, hp: e.hp, block: e.block, statuses: { ...e.statuses } })),
      steps: enc.progress.steps.map((s) => ({ key: s.key, placed: s.placed, size: stepSize(s.def), survived: s.survived, filled: s.filled })),
      meter: enc.progress.meter === null ? null : enc.progress.meter.filled,
    },
  };
}

// ---------------------------------------------------------------------------
// The fold works on a mutable copy.

type MEnemy = { uid: EnemyUid; hp: number; block: number; statuses: Statuses };
type MStep = { key: StepKey; placed: number; size: number | null; survived: number; filled: boolean };
type MEnc = {
  turn: number;
  energy: number;
  block: number;
  drunk: number;
  statuses: Statuses;
  hand: { uid: CardUid; paired: boolean }[];
  window: CardUid[];
  unseen: CardUid[];
  discard: CardUid[];
  exhausted: CardUid[];
  habits: CardUid[];
  enemies: MEnemy[];
  steps: MStep[];
  meter: number | null;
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
            steps: e.steps.map((s) => ({ ...s })),
            meter: e.meter,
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

function unitStatuses(v: MView, unit: { readonly unit: "player" } | { readonly unit: "enemy"; readonly uid: EnemyUid }): Statuses | null {
  const enc = v.encounter;
  if (enc === null) return null;
  if (unit.unit === "player") return enc.statuses;
  return enc.enemies.find((e) => e.uid === unit.uid)?.statuses ?? null;
}

function apply(v: MView, ev: GameEvent): void {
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
    case "cardGained":
      insertSorted(v.deck, ev.card);
      // Rule 144: to the hand's right end or the discard pile; rule 89: a card put on top of the draw pile joins the front of the window.
      if (enc !== null) {
        if (ev.to === "hand") put(enc, ev.card, "hand", enc.hand.length);
        else if (ev.to === "window" || ev.to === "unseen") put(enc, ev.card, ev.to, 0);
        else if (isListZone(ev.to)) put(enc, ev.card, ev.to, enc[ev.to].length);
      }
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
      if (enc !== null) enc.enemies.push({ uid: ev.enemy, hp: ev.hp, block: 0, statuses: noStatuses() });
      return;
    case "defeated":
      if (enc !== null) enc.enemies = enc.enemies.filter((e) => e.uid !== ev.enemy);
      return;
    case "placed":
      if (enc !== null && !ev.optional) {
        const s = enc.steps.find((x) => x.key === ev.step);
        if (s !== undefined) s.placed = ev.after;
      }
      return;
    case "survived":
      if (enc !== null) {
        const s = enc.steps.find((x) => x.key === ev.step);
        if (s !== undefined) s.survived = ev.after;
      }
      return;
    case "stepFilled":
      if (enc !== null && !ev.optional) {
        const s = enc.steps.find((x) => x.key === ev.step);
        if (s !== undefined) s.filled = true;
      }
      return;
    case "rewritten":
      if (enc !== null) {
        const s = enc.steps.find((x) => x.key === ev.step);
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
      // The event names no steps or meter, so the case track starts empty here (reported to the integrator).
      v.encounter = {
        turn: 0,
        energy: 0,
        block: 0,
        drunk: 0,
        statuses: noStatuses(),
        hand: [],
        window: [],
        unseen: [],
        discard: [],
        exhausted: [],
        habits: [],
        enemies: [],
        steps: [],
        meter: null,
      };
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
    case "cardUpgraded":
    case "hit":
    case "spendLimit":
    case "intent":
    case "spent":
    case "hunch":
    case "floor":
    case "symbolsLost":
    case "meterFull":
    case "heat":
    case "flag":
    case "relic":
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

/** Applies every event, depth first, to a copy of the view. */
export function foldEvents(view: View, events: readonly EventBlock[]): View {
  const v = thaw(view);
  const flat: (GameEvent | EventBlock)[] = [];
  flatten(events, flat);
  for (const entry of flat) if (!("block" in entry)) apply(v, entry);
  return v;
}

/**
 * Folds the events that come before the last block of kind `stop`, depth
 * first; with no such block, folds them all. The example runner reads the
 * moment after an enemy turn this way (examples/types.ts `afterEnemyTurn`).
 */
export function foldEventsUntilLast(view: View, events: readonly EventBlock[], stop: EventBlock["block"]): View {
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
    if (!("block" in entry)) apply(v, entry);
  }
  return v;
}
