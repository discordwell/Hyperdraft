// A fake room for the cage's rules (types.ts `CagePort`): a few things with a nerve, the nerve each has left, a push, a
// class and a shown hit; the Beast's health, Block and draw pile; and a log of every call the rules make on the port.
// The rules unit's tests play the cage on it with no engine (synthesis 20.1, item 2: "every promise of the cage is
// proved on it first"). A thing's Fright reads as the real port reads it: its nerve less the nerve it has left, plus
// its panic in the cage's state.

import { applyCardEv, emptyCage } from "../../mechanics/cage/rules.ts";
import { CAGE_TUNING } from "../../mechanics/cage/tuning.ts";
import { KINDS } from "../../mechanics/cage/cards.ts";
import type { KindKey, KindOp } from "../../mechanics/cage/cards.ts";
import type { CageEvent, CagePort, CageState, CageTuning, RuleCtx, ThingClass, ThingView, TrophyKey, Trophies } from "../../mechanics/types.ts";
import { TROPHY_KEYS, key } from "../../mechanics/types.ts";

/** A thing as a test writes it. `fright` may run past `nerve`: the rest is its panic. `hit` is its shown hit. */
export type ThingSpec = {
  readonly enemy?: string;
  readonly nerve: number;
  readonly push: number;
  readonly fright?: number;
  readonly cls?: ThingClass;
  readonly hides?: boolean;
  readonly counts?: number;
  readonly hit?: number;
  readonly times?: number;
};

/** A thing in the room: what the port reports and what the rules did to it. */
export type FakeThing = {
  readonly uid: number;
  readonly enemy: string;
  readonly nerve: number;
  left: number;
  readonly push: number;
  readonly cls: ThingClass;
  readonly hides: boolean;
  readonly counts: number;
  /** Its shown hit: a test changes it to stand for a new intent. */
  hit: number;
  readonly times: number;
  /** Cornered's stacks (core `hitBonus`), as the rules last set them. */
  cornered: number;
  /** The count's stacks (core `hitBonus` under the count's key), as the rules added them. */
  count: number;
  /** Starstruck (core `dealsLess`, one move). */
  star: boolean;
  /** Loses its next move (core `hesitate`). */
  hesitating: boolean;
};

/** One public event of the cage, as the port was given it. */
export type Emitted = { readonly ev: CageEvent; readonly n: number; readonly foe?: number };

/** The Beast's side of the room. */
export type Hero = { health: number; block: number; hand: number; pile: number };

export type Room = {
  readonly s: CageState;
  readonly port: CagePort;
  readonly ctx: RuleCtx;
  readonly hero: Hero;
  /** The things still on the board, in board order. */
  readonly board: FakeThing[];
  /** Each batch the rules caged, in order. */
  readonly caged: number[][];
  /** The cage's state as each batch was caged: the marks and cells written by then, and who was still in the cage. */
  readonly atCage: Array<{ readonly marks: number; readonly cells: number; readonly inCage: readonly number[] }>;
  readonly events: Emitted[];
  /** The thing with this uid, on the board or caged. */
  readonly thing: (uid: number) => FakeThing;
  /** A thing's Fright as the port reads it. */
  readonly fright: (uid: number) => number;
  /** What a thing's next hit lands, as core would read its intent: its shown hit and the stacks it carries. */
  readonly hits: (uid: number) => number;
  /** Every event of one name. */
  readonly said: (ev: CageEvent) => Emitted[];
};

/** The draft tuning: `CAGE_TUNING`, with a test's changes over it. */
export const tuning = (over: Partial<CageTuning> = {}): CageTuning => ({ ...CAGE_TUNING, ...over });

/** No trophy held, but those named. */
export function trophies(held: readonly TrophyKey[] = []): Trophies {
  return Object.fromEntries(TROPHY_KEYS.map((k) => [k, held.includes(k)])) as Record<TrophyKey, boolean>;
}

/** The rules' context: the draft tuning with a test's changes, and the trophies named. */
export const ctxOf = (over: Partial<CageTuning> = {}, held: readonly TrophyKey[] = []): RuleCtx => ({ t: tuning(over), r: trophies(held) });

export type RoomOpts = {
  /** The cage's state as the fight stands (default: an empty cage). */
  readonly s?: Partial<CageState>;
  /** The uids already in the cage, in the order they ran in. */
  readonly inside?: readonly number[];
  readonly ctx?: RuleCtx;
  readonly health?: number;
  readonly block?: number;
  readonly pile?: number;
  readonly row?: number;
};

/** A room of `specs`, uids from 1 in order. A thing written past its nerve starts with that panic in the cage's state. */
export function fakeRoom(specs: readonly ThingSpec[], opts: RoomOpts = {}): Room {
  const s: CageState = { ...emptyCage(specs.length, 0), ...opts.s };
  const all: FakeThing[] = specs.map((sp, i) => {
    const uid = i + 1;
    const fright = sp.fright ?? 0;
    if (fright > sp.nerve) s.panic[key(uid)] = fright - sp.nerve;
    return {
      uid, enemy: sp.enemy ?? `thing${uid}`, nerve: sp.nerve, left: sp.nerve - Math.min(fright, sp.nerve), push: sp.push,
      cls: sp.cls ?? "safe", hides: sp.hides ?? false, counts: sp.counts ?? 0, hit: sp.hit ?? 0, times: sp.times ?? 1,
      cornered: 0, count: 0, star: false, hesitating: false,
    };
  });
  s.inCage.push(...(opts.inside ?? []));
  const board = [...all];
  const caged: number[][] = [];
  const atCage: Room["atCage"] = [];
  const events: Emitted[] = [];
  const hero: Hero = { health: opts.health ?? 70, block: opts.block ?? 0, hand: 0, pile: opts.pile ?? 30 };
  const thing = (uid: number): FakeThing => {
    const x = all.find((t) => t.uid === uid);
    if (x === undefined) throw new Error(`no thing ${uid}`);
    return x;
  };
  const onBoard = (uid: number): FakeThing => {
    const x = board.find((t) => t.uid === uid);
    if (x === undefined) throw new Error(`thing ${uid} is not on the board`);
    return x;
  };
  const fright = (uid: number): number => {
    const x = thing(uid);
    return x.nerve - x.left + (s.panic[key(uid)] ?? 0);
  };
  const view = (x: FakeThing): ThingView => ({
    uid: x.uid, enemy: x.enemy, nerve: x.nerve, left: x.left, push: x.push, cls: x.cls, hides: x.hides, counts: x.counts,
    hit: x.hit, times: x.times, star: x.star,
  });
  const port: CagePort = {
    things: () => board.map(view),
    loseNerve: (uid: number, n: number) => {
      const x = onBoard(uid);
      const took = Math.max(0, Math.min(n, x.left));
      x.left -= took;
      return took;
    },
    restoreNerve: (uid: number, left: number) => {
      const x = onBoard(uid);
      x.left = Math.min(x.nerve, left);
    },
    cage: (uids: readonly number[]) => {
      atCage.push({ marks: s.marks.length, cells: s.cells.length, inCage: [...s.inCage] });
      for (const u of uids) board.splice(board.indexOf(onBoard(u)), 1);
      caged.push([...uids]);
    },
    corner: (uid: number, stacks: number) => {
      onBoard(uid).cornered = stacks;
    },
    count: (uid: number, n: number) => {
      onBoard(uid).count += n;
    },
    star: (uid: number) => {
      onBoard(uid).star = true;
    },
    hesitate: (uid: number) => {
      const x = onBoard(uid);
      if (x.hesitating) return false;
      x.hesitating = true;
      return true;
    },
    draw: (n: number) => {
      const got = Math.max(0, Math.min(n, hero.pile));
      hero.pile -= got;
      hero.hand += got;
      return got;
    },
    block: (n: number) => {
      hero.block += n;
    },
    hurt: (n: number) => {
      hero.health -= n;
    },
    health: () => hero.health,
    row: () => opts.row ?? 0,
    emit: (ev: CageEvent, n: number, foe?: number) => {
      events.push(foe === undefined ? { ev, n } : { ev, n, foe });
    },
  };
  const hits = (uid: number): number => {
    const x = thing(uid);
    if (x.hit <= 0) return 0;
    const d = x.hit + x.cornered + x.count;
    return x.star ? Math.floor(d * 0.75) : d;
  };
  return { s, port, ctx: opts.ctx ?? ctxOf(), hero, board, caged, atCage, events, thing, fright, hits, said: (ev) => events.filter((e) => e.ev === ev) };
}

/** The rules' card-word act, or a planted copy of it. */
export type ApplyFn = typeof applyCardEv;

/**
 * Play one kind of section 4 (mechanics/cage/cards.ts `KINDS`) on the room, at a face, as the chassis plays its
 * operations in order: `aimed` first on an aimed card, its operations, its Loud last. Core's `block` is the hero's Block;
 * core's `topdeck` and the dare's `bet` are not the cage's and do nothing here.
 */
export function playKind(room: Room, k: KindKey, target: number | null = null, apply: ApplyFn = applyCardEv, tier: "base" | "upgraded" = "base"): void {
  const kind = KINDS[k];
  const face = kind[tier];
  const t = kind.aimed ? target : null;
  if (kind.aimed) apply(room.s, room.port, "aimed", 0, t, room.ctx);
  for (const o of face.ops as readonly KindOp[]) {
    if ("block" in o) room.port.block(o.block);
    else if ("cage" in o) apply(room.s, room.port, o.cage, o.n, t, room.ctx);
  }
  apply(room.s, room.port, "loud", face.loud, t, room.ctx);
}
