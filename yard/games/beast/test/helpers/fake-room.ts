// A fake room for the cage's rules (types.ts `CagePort`): a few things with a nerve, the nerve each has left, a push, a
// class and a shown hit; the Beast's health, Block and draw pile; and a log of every call the rules make on the port.
// The rules unit's tests play the cage on it with no engine (synthesis 20.1, item 2: "every promise of the cage is
// proved on it first"). A thing's Fright reads as the real port reads it: its nerve less the nerve it has left, plus
// its panic in the cage's state.

import type { CardUid } from "../../../../packages/core/src/index.ts";
import { applyCardEv, emptyCage } from "../../mechanics/cage/rules.ts";
import { CAGE_TUNING } from "../../mechanics/cage/tuning.ts";
import { KINDS } from "../../mechanics/cage/cards.ts";
import type { KindKey, KindOp } from "../../mechanics/cage/cards.ts";
import type { CageEvent, CagePort, CageState, CageTuning, FoeSign, RuleCtx, ThingClass, ThingView, TrophyKey, Trophies } from "../../mechanics/types.ts";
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
  /** Starstruck (core `dealsLess`, one move), and its stacks (A3 r1: B6, they stack). */
  star: boolean;
  stars: number;
  /** Loses its next move (core `hesitate`). */
  hesitating: boolean;
};

/** One public event of the cage, as the port was given it. */
export type Emitted = { readonly ev: CageEvent; readonly n: number; readonly foe?: number };

/** The Beast's side of the room. */
export type Hero = { health: number; block: number; hand: number; pile: number; used: number };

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
  /** What the things did by their own rules (cage/foes), in order. */
  readonly signs: FoeSign[];
  /** The thing with this uid, on the board or caged. */
  readonly thing: (uid: number) => FakeThing;
  /** A thing's Fright as the port reads it. */
  readonly fright: (uid: number) => number;
  /** What a thing's next hit lands, as core would read its intent: its shown hit and the stacks it carries. */
  readonly hits: (uid: number) => number;
  /** Every event of one name. */
  readonly said: (ev: CageEvent) => Emitted[];
  /** The card being played now (`playKind` sets it), which the port names as its card. */
  readonly playing: { card: import("../../mechanics/types.ts").CardInfo | null };
  /** Whether the card being played is the turn's first (`CagePort.firstCard`): a test that plays one sets it. */
  readonly turn: { first: boolean };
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
  /** The card the port is made for (A3 r1: `CagePort.card`), or none. */
  readonly card?: import("../../mechanics/types.ts").CardInfo;
  /** Cards used up this fight already (the Giveaway's count). */
  readonly used?: number;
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
      cornered: 0, count: 0, star: false, stars: 0, hesitating: false,
    };
  });
  s.inCage.push(...(opts.inside ?? []));
  const board = [...all];
  // The card `playKind` is playing now, as the real port is made for one card (A3 r1: The Bullhorn reads whether it is aimed).
  const playing: { card: import("../../mechanics/types.ts").CardInfo | null } = { card: null };
  const turn = { first: false };
  const caged: number[][] = [];
  const atCage: Room["atCage"] = [];
  const events: Emitted[] = [];
  const signs: FoeSign[] = [];
  const hero: Hero = { health: opts.health ?? 70, block: opts.block ?? 0, hand: 0, pile: opts.pile ?? 30, used: opts.used ?? 0 };
  const strikeHim = (_by: number, n: number): void => {
    const stopped = Math.min(n, hero.block);
    hero.block -= stopped;
    hero.health -= n - stopped;
  };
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
  const view = (x: FakeThing): ThingView => {
    const blow = x.hesitating ? 0 : hits(x.uid) * x.times;
    return {
      uid: x.uid, enemy: x.enemy, nerve: x.nerve, left: x.left, push: x.push, cls: x.cls, hides: x.hides, counts: x.counts,
      hit: x.hit, times: x.times, blow: () => blow, bonus: x.cornered + x.count, star: x.star, stars: x.stars,
    };
  };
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
    // A3 r1 (B6): each Starstruck stacks.
    star: (uid: number) => {
      const x = onBoard(uid);
      x.star = true;
      x.stars += 1;
    },
    resume: (uid: number) => {
      const x = onBoard(uid);
      const lost = x.hesitating;
      x.hesitating = false;
      return lost;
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
      s.drawn += got;
      return got;
    },
    replace: () => 0,
    block: (n: number) => {
      hero.block += n;
    },
    hurt: (n: number) => {
      hero.health -= n;
    },
    heal: (n: number) => {
      hero.health += n;
      return n;
    },
    health: () => hero.health,
    row: () => opts.row ?? 0,
    came: () => 0,
    emit: (ev: CageEvent, n: number, foe?: number) => {
      events.push(foe === undefined ? { ev, n } : { ev, n, foe });
    },
    sign: (sign) => {
      signs.push(sign);
    },
    strikeFlat: strikeHim,
    lands: (_uid: number, amount: number) => amount,
    // ---- the pool's verbs (A3 r1 contract; types.ts `CagePort`) ----
    card: () => playing.card ?? opts.card ?? null,
    firstCard: () => turn.first,
    loseNerveFrom: (uid: number, n: number) => port.loseNerve(uid, n),
    setStars: (uid: number, n: number) => {
      const x = onBoard(uid);
      x.stars = Math.max(0, n);
      x.star = x.stars > 0;
    },
    counted: (uid: number) => onBoard(uid).count,
    uncount: (uid: number, n: number) => {
      const x = onBoard(uid);
      x.count = Math.max(0, x.count - Math.max(0, n));
    },
    blockNow: () => hero.block,
    loseBlock: (n: number) => {
      const took = Math.max(0, Math.min(n, hero.block));
      hero.block -= took;
      return took;
    },
    usedUp: () => hero.used,
    handSize: () => hero.hand,
    useUpCard: () => {
      if (playing.card !== null) playing.card = { ...playing.card, usedUp: true };
    },
    useUpHand: () => {
      const n = hero.hand;
      hero.used += n;
      hero.hand = 0;
      return n;
    },
    // He answers at once: as many as he may.
    askPick: (ev, n: number) => {
      if (ev !== "pickDraw") return;
      const took = Math.floor(s.hype / n);
      s.hype -= took * n;
      hero.hand += took;
    },
    askHand: (_ev, n: number) => {
      hero.hand -= Math.min(n, hero.hand);
    },
    handToBox: (box) => {
      box.push(...Array.from({ length: hero.hand }, (_, i) => (900 + i) as unknown as CardUid));
      hero.hand = 0;
    },
    fromBox: (uids, kept) => {
      hero.hand += uids.length;
      s.drawn += uids.length - kept;
    },
    showMove: () => undefined,
    showAgain: () => undefined,
    calls: (round, pool) => pool[round % pool.length]!,
    cardName: (uid) => `card ${uid}`,
    hand: () => [],
    deck: () => [],
    take: () => void (hero.hand -= 1),
    letGo: () => undefined,
    remake: () => true,
    biggestOn: () => 0,
    give: (cards) => void (hero.hand += cards.length),
    letOut: () => [],
    bringBack: () => [],
    moveOut: () => undefined,
    playedOut: () => [],
    purse: () => 0,
    pay: () => undefined,
    places: () => 8,
    bringIn: () => [],
    earn: () => undefined,
    bring: () => -1,
    fall: () => undefined,
    layEgg: () => undefined,
  };
  const hits = (uid: number): number => {
    const x = thing(uid);
    if (x.hit <= 0) return 0;
    const d = x.hit + x.cornered + x.count;
    return x.star ? Math.floor(d * 0.75) : d;
  };
  return { s, port, ctx: opts.ctx ?? ctxOf(), hero, board, caged, atCage, events, signs, thing, fright, hits, said: (ev) => events.filter((e) => e.ev === ev), playing, turn };
}

/** The rules' card-word act, or a planted copy of it. */
export type ApplyFn = typeof applyCardEv;

/**
 * Play one kind of section 4 (mechanics/cage/cards.ts `KINDS`) on the room, at a face, as the chassis plays its
 * operations in order: `aimed` first on an aimed card, its operations, its Loud last. Core's `block` is the hero's Block;
 * core's `topdeck` and the dare's `bet` are not the cage's and do nothing here.
 */
export function playKind(room: Room, k: KindKey, target: number | null = null, apply: ApplyFn = applyCardEv, tier: "base" | "upgraded" = "base"): void {
  const kind = KINDS[k] as import("../../mechanics/cage/cards.ts").Kind;
  const face = kind[tier];
  const t = kind.aimed ? target : null;
  room.playing.card = { uid: 0, kind: k, usedUp: kind.usedUp === true && face.again !== true, aimed: kind.aimed, words: (face.ops as readonly KindOp[]).flatMap((o) => ("cage" in o ? [o.cage] : [])) };
  try {
    if (kind.aimed) apply(room.s, room.port, "aimed", 0, t, room.ctx);
    for (const o of face.ops as readonly KindOp[]) {
      if ("block" in o) room.port.block(o.block);
      else if ("cage" in o) apply(room.s, room.port, o.cage, o.n, t, room.ctx);
    }
    apply(room.s, room.port, "loud", face.loud, t, room.ctx);
  } finally {
    room.playing.card = null;
  }
}

/** A face as a rules test writes it, with no card of the pack behind it: whether it is aimed, its cage words in order, its Loud. */
export type TestFace = { readonly aimed?: boolean; readonly usedUp?: boolean; readonly ops?: readonly (readonly [import("../../mechanics/types.ts").CageCardEv, number])[]; readonly loud: number };

/**
 * Play a face of a test's own on the room, as `playKind` plays a kind: `aimed` first on an aimed face, its words, its Loud
 * last, the port naming it as its card (A3 r1). A rules test that reads a rule plays its words this way, so it holds
 * while the pool's parts rewrite the pack's cards.
 */
export function playFace(room: Room, f: TestFace, target: number | null = null, apply: ApplyFn = applyCardEv): void {
  const aimed = f.aimed === true;
  const t = aimed ? target : null;
  room.playing.card = { uid: 0, kind: "test", usedUp: f.usedUp === true, aimed, words: (f.ops ?? []).map(([ev]) => ev) };
  try {
    if (aimed) apply(room.s, room.port, "aimed", 0, t, room.ctx);
    for (const [ev, n] of f.ops ?? []) apply(room.s, room.port, ev, n, t, room.ctx);
    apply(room.s, room.port, "loud", f.loud, t, room.ctx);
  } finally {
    room.playing.card = null;
  }
}
