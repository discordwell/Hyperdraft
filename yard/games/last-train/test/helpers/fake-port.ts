// A fight with no engine behind it (the T4 architect, 2026-12-13): a `TrainPort` over plain arrays, and a `TrainCtx` on
// it, so the run, the whistle, the acts and the foes' rules are tested as pure functions (types.ts `TrainPort`). Every
// write is recorded in `log`, in order. It plays no foe's turn and no draw order beyond `draws`, and it settles nothing:
// a foe at 0 health is taken off the board as a hit takes it there. A Flagged foe's stacks are counted and change no hit.

import type { AshTuning, CardData, FoeData, FoeRole, FoeView, HandCard, TrainCtx, TrainPort, TrainState, TrainTuning, Trouble } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { ASH_TUNING } from "../../mechanics/ash/tuning.ts";
import { freshRun, freshTurn } from "../../mechanics/train/run.ts";
import { TRAIN_TUNING } from "../../mechanics/train/tuning.ts";
import { KINDS, cardDefOf } from "../../mechanics/train/cards.ts";
import type { CardKey } from "../../content/keys.ts";
import { CARD_KEYS } from "../../content/keys.ts";

export type FakeFoe = { uid: number; key: string; hp: number; maxHp: number; at: Trouble; role: FoeRole | null; inWay: boolean; names: number[]; strength: number; flagged: number };

/** What the fake port did, in order. */
export type FakeEntry =
  | { readonly e: "hit"; readonly foe: number; readonly n: number; readonly by: number; readonly took: number }
  | { readonly e: "block"; readonly n: number }
  | { readonly e: "draw"; readonly n: number; readonly drew: number }
  | { readonly e: "energy"; readonly n: number }
  | { readonly e: "hp"; readonly n: number; readonly by: number | null }
  | { readonly e: "foeHit"; readonly foe: number; readonly n: number; readonly flags: readonly string[]; readonly lost: number }
  | { readonly e: "move"; readonly card: number; readonly to: "coupled" | "hand" | "discard" | "burned" }
  | { readonly e: "strength"; readonly foe: number; readonly n: number }
  | { readonly e: "flag"; readonly foe: number; readonly n: number }
  | { readonly e: "addFoe"; readonly key: string; readonly hp: number; readonly uid: number }
  | { readonly e: "sendOff"; readonly foes: readonly number[] }
  | { readonly e: "pay"; readonly foe: number; readonly n: number }
  | { readonly e: "mech"; readonly ev: string; readonly n: number; readonly about?: { readonly card?: number; readonly flatcar?: number; readonly foe?: number } };

export type FakeFight = {
  foes: FakeFoe[];
  hand: number[];
  /** The cards a draw takes, in order: uids of `cards`. */
  draws: number[];
  discard: number[];
  coupled: number[];
  burned: number[];
  cards: Map<number, { key: string; tier: number; cinder: boolean }>;
  energy: number;
  block: number;
  hp: number;
  fittings: Set<string>;
  log: FakeEntry[];
};

/** A fresh train state on `flatcars` flatcars. */
export function freshState(flatcars: number): TrainState {
  return {
    flatcars,
    cars: {},
    holds: {},
    heat: 0,
    drag: 0,
    boarders: {},
    hook: [],
    aim: null,
    alight: {},
    cows: {},
    cab: 0,
    next: { draw: 0, energy: 0 },
    built: 0,
    run: freshRun(),
    turn: freshTurn(),
    lastRun: {},
    berthsDone: true,
  };
}

/** Every card kind's train data, by key, as the pack's definitions carry it. */
export const DATA: ReadonlyMap<string, CardData> = new Map(CARD_KEYS.map((k) => [k, cardDefOf(k).mech![TRAIN] as unknown as CardData]));

/** A fake fight: foes, and cards by uid. Card uids are given by the caller; `card(uid, key)` adds one. */
export function fakeFight(foes: readonly { readonly key: string; readonly hp: number; readonly at: Trouble; readonly role?: FoeRole; readonly inWay?: boolean }[] = [{ key: "dummy", hp: 100, at: "ahead" }]): FakeFight {
  return {
    foes: foes.map((f, i) => ({ uid: 100 + i, key: f.key, hp: f.hp, maxHp: f.hp, at: f.at, role: f.role ?? null, inWay: f.inWay ?? false, names: [], strength: 0, flagged: 0 })),
    hand: [],
    draws: [],
    discard: [],
    coupled: [],
    burned: [],
    cards: new Map(),
    energy: 3,
    block: 0,
    hp: 80,
    fittings: new Set(),
    log: [],
  };
}

/** Adds a card of a kind (or a Cinder) at a tier to the fight's cards, and returns its uid. */
export function addCard(f: FakeFight, uid: number, key: CardKey | "cinder", tier = 0): number {
  f.cards.set(uid, { key, tier, cinder: key === "cinder" });
  return uid;
}

/** The port on a fake fight. */
export function fakePort(f: FakeFight): TrainPort {
  const view = (x: FakeFoe): FoeView => ({ uid: x.uid, key: x.key, hp: x.hp, maxHp: x.maxHp, at: x.at, role: x.role, inWay: x.inWay, names: [...x.names] });
  const takeOut = (uid: number) => {
    f.hand = f.hand.filter((u) => u !== uid);
    f.discard = f.discard.filter((u) => u !== uid);
    f.coupled = f.coupled.filter((u) => u !== uid);
  };
  return {
    foes: () => f.foes.filter((x) => x.hp > 0).map(view),
    hand: () =>
      f.hand.map((uid): HandCard => {
        const c = f.cards.get(uid)!;
        return { uid, key: c.key, cinder: c.cinder, cost: c.cinder ? 1 : KINDS[c.key as CardKey].cost[c.tier > 0 ? 1 : 0] };
      }),
    energy: () => f.energy,
    block: () => f.block,
    card: (uid) => {
      const c = f.cards.get(uid);
      if (c === undefined) throw new Error(`fake port: no card ${uid}`);
      return c;
    },
    fittings: () => f.fittings,
    over: () => f.hp <= 0 || f.foes.every((x) => x.hp <= 0),
    hit: (foe, n, by) => {
      const x = f.foes.find((y) => y.uid === foe && y.hp > 0);
      const took = x === undefined ? 0 : Math.min(x.hp, Math.max(0, n));
      if (x !== undefined) x.hp -= took;
      f.log.push({ e: "hit", foe, n, by, took });
      return took;
    },
    gainBlock: (n) => {
      f.block += n;
      f.log.push({ e: "block", n });
    },
    loseBlock: (n) => {
      f.block = Math.max(0, f.block - n);
      f.log.push({ e: "block", n: -n });
    },
    draw: (n) => {
      const drew = Math.min(n, f.draws.length);
      f.hand.push(...f.draws.splice(0, drew));
      f.log.push({ e: "draw", n, drew });
      return drew;
    },
    gainEnergy: (n) => {
      f.energy += n;
      f.log.push({ e: "energy", n });
    },
    spendEnergy: (n) => {
      f.energy -= n;
      f.log.push({ e: "energy", n: -n });
    },
    loseHp: (n, by) => {
      f.hp -= n;
      f.log.push({ e: "hp", n, by });
    },
    couple: (uid) => {
      takeOut(uid);
      f.coupled.push(uid);
      f.log.push({ e: "move", card: uid, to: "coupled" });
    },
    toHand: (uid) => {
      takeOut(uid);
      f.hand.push(uid);
      f.log.push({ e: "move", card: uid, to: "hand" });
    },
    toDiscard: (uid) => {
      takeOut(uid);
      f.discard.push(uid);
      f.log.push({ e: "move", card: uid, to: "discard" });
    },
    burn: (uid) => {
      takeOut(uid);
      f.burned.push(uid);
      f.log.push({ e: "move", card: uid, to: "burned" });
    },
    strength: (foe, n) => {
      const x = f.foes.find((y) => y.uid === foe);
      if (x !== undefined) x.strength += n;
      f.log.push({ e: "strength", foe, n });
    },
    flag: (foe, n) => {
      const x = f.foes.find((y) => y.uid === foe);
      if (x !== undefined) x.flagged += n;
      f.log.push({ e: "flag", foe, n });
    },
    pay: (foe, n) => {
      const x = f.foes.find((y) => y.uid === foe);
      if (x !== undefined) x.hp = Math.max(0, x.hp - n);
      f.log.push({ e: "pay", foe, n });
    },
    addFoe: (key, hp) => {
      const uid = 100 + f.foes.length;
      f.foes.push({ uid, key, hp, maxHp: hp, at: "alongside", role: "model", inWay: false, names: [], strength: 0, flagged: 0 });
      f.log.push({ e: "addFoe", key, hp, uid });
      return uid;
    },
    sendOff: (foes) => {
      for (const uid of foes) {
        const x = f.foes.find((y) => y.uid === uid);
        if (x !== undefined) x.hp = 0;
      }
      f.log.push({ e: "sendOff", foes: [...foes] });
    },
    emit: (ev, n, about) => void f.log.push(about === undefined ? { e: "mech", ev, n } : { e: "mech", ev, n, about }),
    // A foe's hit on Daisy: Block, then health. It meets no car (the module's `beforeBlock` is not the fake's): a test
    // of a hit on a car gives its own `foeHit` through `carHit` (foes.test.ts `ctxOn`).
    foeHit: (foe, n, flags) => {
      const met = Math.min(f.block, Math.max(0, n));
      f.block -= met;
      const lost = Math.min(f.hp, Math.max(0, n) - met);
      f.hp -= lost;
      f.log.push({ e: "foeHit", foe, n, flags: [...flags], lost });
      return lost;
    },
  };
}

/** A train context on a fake fight: a fresh state of `flatcars` (or the one given), the probe's tuning with `tuning` over it, and the foes' train data by key (`foes`; none by default). */
export function fakeCtx(f: FakeFight, opts: { readonly flatcars?: number; readonly s?: TrainState; readonly tuning?: Partial<TrainTuning>; readonly ash?: Partial<AshTuning>; readonly foes?: Readonly<Record<string, FoeData>> } = {}): TrainCtx {
  return {
    s: opts.s ?? freshState(opts.flatcars ?? 4),
    port: fakePort(f),
    t: { ...TRAIN_TUNING, ...(opts.tuning ?? {}) },
    ash: { ...ASH_TUNING, ...(opts.ash ?? {}) },
    data: (key) => DATA.get(key) ?? null,
    foe: (key) => opts.foes?.[key] ?? null,
  };
}

/** Couples a card straight onto a flatcar in the state and the fake fight, as if it had coupled at an earlier whistle. */
export function onFlatcar(ctx: TrainCtx, f: FakeFight, flatcar: number, uid: number): void {
  ctx.s.cars[String(flatcar)] = uid;
  f.coupled.push(uid);
}

/** A foe's train data, for a fake foe's tests that need it. */
export type { FoeData };
