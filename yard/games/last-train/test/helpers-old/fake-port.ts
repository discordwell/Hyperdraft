// A fight with no engine behind it (the T4 architect, 2026-12-13): a `TrainPort` over plain arrays, and a `TrainCtx` on
// it, so the run, the whistle, the acts and the foes' rules are tested as pure functions (types.ts `TrainPort`). Every
// write is recorded in `log`, in order. It plays no foe's turn and no draw order beyond `draws`, and it settles nothing:
// a foe at 0 health is taken off the board as a hit takes it there. A Flagged or a Rattled foe's stacks are counted and
// change no hit. A card a test needs that the game does not have is written in the test (`ownCard`).

import type { Act, AshTuning, Bolted, By, ByTier, CardData, FoeData, FoeRole, FoeView, HandCard, Rule, StandingName, TrainCtx, TrainPort, TrainState, TrainTuning, Trouble } from "../../mechanics/types.ts";
import { TRAIN, countOf } from "../../mechanics/types.ts";
import { ASH_TUNING } from "../../mechanics/ash/tuning.ts";
import { boltedHolds } from "../../mechanics/train/bolted.ts";
import { freshTrain } from "../../mechanics/train/turn.ts";
import { TRAIN_TUNING } from "../../mechanics/train/tuning.ts";
import { KINDS, cardDefOf } from "../../mechanics/train/cards.ts";
import type { FittingRow } from "../../content/fittings.ts";
import { FITTINGS } from "../../content/fittings.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { CARD_KEYS, HIRED } from "../../content/keys.ts";

export type FakeFoe = { uid: number; key: string; hp: number; maxHp: number; at: Trouble; role: FoeRole | null; inWay: boolean; names: number[]; shown?: number; strength: number; flagged: number; rattled: number; blow?: number; move?: string };

/** What the fake port did, in order. */
export type FakeEntry =
  | { readonly e: "hit"; readonly foe: number; readonly n: number; readonly by: By; readonly took: number }
  | { readonly e: "block"; readonly n: number }
  | { readonly e: "draw"; readonly n: number; readonly drew: number }
  | { readonly e: "shuffle" }
  | { readonly e: "given"; readonly cards: readonly number[] }
  | { readonly e: "energy" | "drop"; readonly n: number }
  | { readonly e: "hp"; readonly n: number; readonly by: By | null }
  | { readonly e: "money"; readonly n: number }
  | { readonly e: "foeHit"; readonly foe: number; readonly n: number; readonly flags: readonly string[]; readonly lost: number }
  | { readonly e: "move"; readonly card: number; readonly to: "coupled" | "hand" | "discard" | "burned" }
  | { readonly e: "strength" | "guard"; readonly foe: number; readonly n: number }
  | { readonly e: "flag" | "rattle"; readonly foe: number; readonly n: number }
  | { readonly e: "addFoe"; readonly key: string; readonly hp: number; readonly uid: number }
  | { readonly e: "sendOff"; readonly foes: readonly number[] }
  | { readonly e: "pay" | "mend"; readonly foe: number; readonly n: number }
  | { readonly e: "showsNext"; readonly foe: number; readonly moves: readonly string[]; readonly turns: number }
  | { readonly e: "movesNow" | "bares"; readonly foe: number }
  | { readonly e: "mech"; readonly ev: string; readonly n: number; readonly about?: { readonly card?: number; readonly flatcar?: number; readonly foe?: number } };

export type FakeFight = {
  foes: FakeFoe[];
  hand: number[];
  /** The cards a draw takes, in order: uids of `cards`. */
  draws: number[];
  discard: number[];
  coupled: number[];
  burned: number[];
  /** The Cinders in the ash pan. */
  pan: number;
  cards: Map<number, { key: string; tier: number; cinder: boolean }>;
  /** The kinds a test wrote for itself (`ownCard`), by key. */
  kinds: Map<string, CardData>;
  energy: number;
  block: number;
  hp: number;
  maxHp: number;
  money: number;
  turn: number;
  /** The damage each carriage hits for the next time it works, by its card: what a foe who goes for the hardest hitter goes by. */
  hits: Record<string, number>;
  /** The game's fittings bolted on, by key, and any rules besides (a rider's, a test's own fitting). */
  fittings: Set<FittingKey>;
  bolted: Bolted[];
  log: FakeEntry[];
};

/** A fresh train state on `flatcars` flatcars, past its first turn's Berths. */
export const freshState = (flatcars: number): TrainState => ({ ...freshTrain(flatcars), berthsDone: true });

/** Every card kind's train data, by key, as the pack's definitions carry it. */
export const DATA: ReadonlyMap<string, CardData> = new Map(CARD_KEYS.map((k) => [k, cardDefOf(k).mech![TRAIN] as unknown as CardData]));

/** A fake fight: foes, and cards by uid. Card uids are given by the caller; `card(uid, key)` adds one. */
export function fakeFight(foes: readonly { readonly key: string; readonly hp: number; readonly at: Trouble; readonly role?: FoeRole; readonly inWay?: boolean }[] = [{ key: "dummy", hp: 100, at: "ahead" }]): FakeFight {
  return {
    foes: foes.map((f, i) => ({ uid: 100 + i, key: f.key, hp: f.hp, maxHp: f.hp, at: f.at, role: f.role ?? null, inWay: f.inWay ?? false, names: [], strength: 0, flagged: 0, rattled: 0 })),
    hand: [],
    draws: [],
    discard: [],
    hits: {},
    coupled: [],
    burned: [],
    pan: 0,
    cards: new Map(),
    kinds: new Map(),
    energy: 3,
    block: 0,
    hp: 80,
    maxHp: 80,
    money: 20,
    turn: 2,
    fittings: new Set(),
    bolted: [],
    log: [],
  };
}

/** Adds a card of a kind (or a Cinder) at a tier to the fight's cards, and returns its uid. */
export function addCard(f: FakeFight, uid: number, key: CardKey | "cinder", tier = 0): number {
  f.cards.set(uid, { key, tier, cinder: key === "cinder" });
  return uid;
}

/** Adds a card written in the test: its two sides, at both tiers alike unless each is given its own. Returns its uid. */
export function ownCard(f: FakeFight, uid: number, sides: { readonly played?: readonly Act[] | ByTier<readonly Act[]>; readonly coupled?: readonly Act[] | ByTier<readonly Act[]>; readonly paint?: CardData["paint"] }, tier = 0): number {
  const key = `own_${uid}`;
  const tiers = (side: readonly Act[] | ByTier<readonly Act[]> | undefined): ByTier<readonly Act[]> => (side !== undefined && side.length === 2 && side.every((x) => Array.isArray(x)) ? (side as ByTier<readonly Act[]>) : [(side ?? []) as readonly Act[], (side ?? []) as readonly Act[]]);
  f.kinds.set(key, { key, paint: sides.paint ?? "bone", played: tiers(sides.played), coupled: tiers(sides.coupled) });
  f.cards.set(uid, { key, tier, cinder: false });
  return uid;
}

/** Bolts a test's own rules on. */
export const boltOn = (f: FakeFight, ...rules: readonly Rule[]): void => void f.bolted.push({ key: `bolt_${f.bolted.length + 1}`, rules });

/** The times a carriage has activated again this turn. */
export const repeats = (ctx: TrainCtx): number => countOf(ctx.s.turn, "repeat");

/** These fittings of the game as a run carries them. */
export const bolted = (...keys: readonly FittingKey[]): Bolted[] => keys.map((key) => ({ key, rules: (FITTINGS[key] as FittingRow).rules }));

/** The number a fitting's rule holds. */
export const fittingHolds = (key: FittingKey, what: StandingName): number => boltedHolds(bolted(key), what, NaN);

/** The port on a fake fight. */
export function fakePort(f: FakeFight): TrainPort {
  const view = (x: FakeFoe): FoeView => ({ uid: x.uid, key: x.key, hp: x.hp, maxHp: x.maxHp, at: x.at, role: x.role, inWay: x.inWay, flagged: x.flagged > 0 });
  const takeOut = (uid: number) => {
    f.draws = f.draws.filter((u) => u !== uid);
    f.hand = f.hand.filter((u) => u !== uid);
    f.discard = f.discard.filter((u) => u !== uid);
    f.coupled = f.coupled.filter((u) => u !== uid);
  };
  let made = 9000;
  /** New Cinders, in no pile. */
  const cinders = (n: number): number[] =>
    Array.from({ length: n }, () => {
      f.cards.set(++made, { key: "cinder", tier: 0, cinder: true });
      return made;
    });
  /** A new card of a kind in the hand. */
  const give = (key: string, tier: number, cinder: boolean, n: number): void => {
    const uids = Array.from({ length: n }, () => ++made);
    for (const uid of uids) f.cards.set(uid, { key, tier, cinder });
    f.hand.push(...uids);
    f.log.push({ e: "given", cards: uids });
  };
  return {
    foes: () => f.foes.filter((x) => x.hp > 0).map(view),
    names: (foe) => f.foes.find((x) => x.uid === foe && x.hp > 0)?.names ?? [],
    shown: (foe) => f.foes.find((x) => x.uid === foe && x.hp > 0)?.shown ?? null,
    next: () => null,
    hits: () => f.hits,
    hand: () =>
      f.hand.map((uid): HandCard => {
        const c = f.cards.get(uid)!;
        return { uid, key: c.key, cinder: c.cinder };
      }),
    room: () => 10 - f.hand.length,
    energy: () => f.energy,
    block: () => f.block,
    health: () => f.hp,
    maxHealth: () => f.maxHp,
    money: () => f.money,
    turn: () => f.turn,
    card: (uid) => {
      const c = f.cards.get(uid);
      if (c === undefined) throw new Error(`fake port: no card ${uid}`);
      return c;
    },
    // A card the test wrote costs 1.
    cost: (uid) => {
      const c = f.cards.get(uid)!;
      return c.cinder ? 0 : (KINDS[c.key as CardKey]?.cost[c.tier > 0 ? 1 : 0] ?? 1);
    },
    drawPile: () => f.draws,
    discarded: () => f.discard,
    inDrawPile: (uid) => f.draws.includes(uid),
    bolted: () => [...bolted(...f.fittings), ...f.bolted],
    uses: () => true,
    over: () => f.hp <= 0 || f.foes.every((x) => x.hp <= 0),
    hit: (foe, n, by, _attack, most = Infinity) => {
      const x = f.foes.find((y) => y.uid === foe && y.hp > 0);
      const took = x === undefined ? 0 : Math.min(x.hp, most, Math.max(0, n));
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
      const took = f.draws.splice(0, Math.min(n, f.draws.length));
      f.hand.push(...took);
      f.log.push({ e: "draw", n, drew: took.length });
      return { n: took.length, cinders: took.filter((uid) => f.cards.get(uid)?.cinder === true).length };
    },
    shuffle: () => {
      if (f.discard.length === 0) return;
      f.draws.push(...f.discard.splice(0), ...cinders(f.pan));
      f.pan = 0;
      f.log.push({ e: "shuffle" });
    },
    shuffles: () => f.log.filter((x) => x.e === "shuffle").length,
    cinders: (n) => give("cinder", 0, true, n),
    copies: (uid, n) => {
      const c = f.cards.get(uid)!;
      give(c.key, c.tier, c.cinder, n);
    },
    better: (uid) => void f.cards.set(uid, { ...f.cards.get(uid)!, tier: 1 }),
    hers: (uid) => f.cards.get(uid)?.cinder === false,
    newCard: (key) => {
      give(key, 0, false, 1);
      return made;
    },
    gainEnergy: (n) => {
      f.energy += n;
      f.log.push({ e: "energy", n });
    },
    spendEnergy: (n) => {
      f.energy -= n;
      f.log.push({ e: "energy", n: -n });
    },
    heal: (n) => {
      const healed = Math.min(n, f.maxHp - f.hp);
      f.hp += healed;
      f.log.push({ e: "hp", n: -healed, by: null });
    },
    loseHp: (n, by) => {
      f.hp -= n;
      f.log.push({ e: "hp", n, by });
    },
    gainMoney: (n) => {
      f.money = Math.max(0, f.money + n);
      f.log.push({ e: "money", n });
    },
    couple: (uid) => {
      takeOut(uid);
      f.coupled.push(uid);
      f.log.push({ e: "move", card: uid, to: "coupled" });
    },
    toHand: (uid, place) => {
      takeOut(uid);
      f.hand.splice(place ?? f.hand.length, 0, uid);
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
    pan: () => f.pan,
    drop: (n) => {
      f.pan += n;
      f.log.push({ e: "drop", n });
    },
    takeCinder: () => {
      f.pan -= 1;
      return cinders(1)[0]!;
    },
    emptyPan: () => void (f.pan = 0),
    strength: (foe, n) => {
      const x = f.foes.find((y) => y.uid === foe);
      if (x !== undefined) x.strength += n;
      f.log.push({ e: "strength", foe, n });
    },
    strengthOf: (foe) => f.foes.find((y) => y.uid === foe)?.strength ?? 0,
    flag: (foe, n) => {
      const x = f.foes.find((y) => y.uid === foe);
      if (x !== undefined) x.flagged += n;
      f.log.push({ e: "flag", foe, n });
    },
    rattle: (foe, n) => {
      const x = f.foes.find((y) => y.uid === foe);
      if (x !== undefined) x.rattled += n;
      f.log.push({ e: "rattle", foe, n });
    },
    guard: (foe, n) => void f.log.push({ e: "guard", foe, n }),
    pay: (foe, n) => {
      const x = f.foes.find((y) => y.uid === foe);
      if (x !== undefined) x.hp = Math.max(0, x.hp - n);
      f.log.push({ e: "pay", foe, n });
    },
    addFoe: (key, hp) => {
      const uid = 100 + f.foes.length;
      f.foes.push({ uid, key, hp, maxHp: hp, at: "alongside", role: "model", inWay: false, names: [], strength: 0, flagged: 0, rattled: 0 });
      f.log.push({ e: "addFoe", key, hp, uid });
      return uid;
    },
    mend: (foe, to) => {
      const x = f.foes.find((y) => y.uid === foe);
      const n = x === undefined || x.hp <= 0 ? 0 : (to ?? x.maxHp) - x.hp;
      if (n > 0) x!.hp += n;
      f.log.push({ e: "mend", foe, n });
      return n;
    },
    goesOnFrom: (foe, place) => {
      const x = f.foes.find((y) => y.uid === foe);
      if (x !== undefined) x.shown = place;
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
    newCinder: () => cinders(1)[0]!,
    hire: () => {
      f.cards.set(++made, { key: HIRED, tier: 0, cinder: false });
      return made;
    },
    blow: (foe) => f.foes.find((x) => x.uid === foe && x.hp > 0)?.blow ?? 0,
    move: (foe) => f.foes.find((x) => x.uid === foe && x.hp > 0)?.move ?? null,
    showsNext: (foe, moves, turns) => void f.log.push({ e: "showsNext", foe, moves: [...moves], turns }),
    movesNow: (foe) => void f.log.push({ e: "movesNow", foe }),
    fells: (foe, n) => f.foes.some((x) => x.uid === foe && x.hp > 0 && n >= x.hp),
    bares: (foe) => void f.log.push({ e: "bares", foe }),
  };
}

/** A train context on a fake fight: a fresh state of `flatcars` (or the one given), the probe's tuning with `tuning` over it, and the foes' train data by key (`foes`; none by default). */
export function fakeCtx(f: FakeFight, opts: { readonly flatcars?: number; readonly s?: TrainState; readonly tuning?: Partial<TrainTuning>; readonly ash?: Partial<AshTuning>; readonly foes?: Readonly<Record<string, FoeData>> } = {}): TrainCtx {
  return {
    s: opts.s ?? freshState(opts.flatcars ?? 4),
    port: fakePort(f),
    t: { ...TRAIN_TUNING, ...(opts.tuning ?? {}) },
    ash: { ...ASH_TUNING, ...(opts.ash ?? {}) },
    data: (key) => f.kinds.get(key) ?? DATA.get(key) ?? null,
    foe: (key) => opts.foes?.[key] ?? null,
  };
}

/** Couples a card straight onto a flatcar in the state and the fake fight, as if it had coupled at an earlier whistle. */
export function onFlatcar(ctx: TrainCtx, f: FakeFight, flatcar: number, uid: number): void {
  ctx.s.cars[String(flatcar)] = uid;
  ctx.s.order.push(uid);
  f.coupled.push(uid);
}

/** A foe's train data, for a fake foe's tests that need it. */
export type { FoeData };
