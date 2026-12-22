// The clean break (2026-12-22, the Beast's cards round, Part 2b): a thing brought exactly to its nerve runs in with no
// panic. The owner: a clean break is "a state worth steering for". The pool's `clean` words (types.ts `POOL_WORDS.clean`)
// bring a room in clean, make a noise a full cage can stand, and pay for a cage with no panic in it.
//
// What a card says of the whole of its play (`stopAtNerve`, `passOver`, `softNoise`) is read from its face
// (`CardInfo.words`) and not set as its word is reached: Megaphone's and Jittery's Fright land with the card's aim, before
// any word of its own, and Everybody Back In's after its last. So each holds for every road Fright takes in that card.
//
// This file imports the registry, which loads it: it calls what it imports only inside a function (ops/family.ts).

import type { CountDef } from "../../../../../packages/core/src/index.ts";
import type { CardInfo, CageState, PoolCardEv, ScalesCount, ThingView } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { BAR, FOE_HP } from "../value.ts";
import { partLeft } from "../parts.ts";
import type { CardFight } from "../value.ts";
import type { Said } from "../words.ts";
import type { Family, PointCtx, Points, Quantity, WordAct, WordNow } from "./family.ts";
import { famOf } from "./index.ts";

/** The family's fight state (`CageState.fam.clean`), plain JSON. */
export type CleanState = {
  /** The Make Some Noise! down this fight whose extra makes no panic. */
  soft: number;
  /** The things that push half as hard this turn, each once however many cards say so. */
  halved: number[];
  /** Cut to Black down this turn: the bars each thing that stops puts up, every copy's added, and the things that have stopped. */
  edge?: { bars: number; stopped: number[] };
  /** The bars each thing the card being played runs in puts up (Bump in the Night). */
  byRun?: number;
};

const fresh = (): CleanState => ({ soft: 0, halved: [] });

/** The family's state, made where the fight has none: for an act that writes it. */
const mine = (s: CageState): CleanState => famOf(s, "clean");
/** The family's state where the fight has one, written nowhere: for a point that only reads it. */
const peek = (s: CageState): CleanState | undefined => s.fam?.clean;

const says = (card: CardInfo | null, ev: PoolCardEv): boolean => card?.words?.includes(ev) === true;

/** Whether a thing pushes half as hard this turn. */
export const halvedNow = (s: CageState, uid: number): boolean => peek(s)?.halved.includes(uid) === true;
/** Whether a thing stands 1 short of its nerve under Cut to Black, its next move lost. */
export const stoppedNow = (s: CageState, uid: number): boolean => peek(s)?.edge?.stopped.includes(uid) === true;

// ---- the acts --------------------------------------------------------------------------------------------------------

/** The things in the cage with no panic, and how many they are. */
const calmOnes = (s: CageState): readonly number[] => s.inCage.filter((uid) => (s.panic[key(uid)] ?? 0) === 0);
export const calmIn = (s: CageState): number => calmOnes(s).length;

/**
 * There, There: the thing in the cage that pushes hardest is calmed. What had no panic pushes half as hard this turn: that
 * one alone, or (`room`) everything in the cage with none once it is calm.
 */
function soothe({ s, port, kit }: WordAct, room: boolean): void {
  const it = kit.calmHardest();
  if (it === null) return kit.idle("emptyCage");
  const clean = room ? calmOnes(s) : it.taken > 0 ? [] : [it.uid];
  const whole = clean.filter((uid) => !halvedNow(s, uid));
  if (whole.length === 0 && clean.length > 0) return port.emit("clean:already", 0, it.uid);
  for (const uid of whole) {
    mine(s).halved.push(uid);
    port.emit("clean:halved", 0, uid);
  }
}

function apply(ev: PoolCardEv, w: WordAct): void {
  const { s, port, n, kit } = w;
  switch (ev) {
    case "stopAtNerve":
    case "passOver":
      return;
    case "softNoise":
      if (says(port.card(), "amp" as PoolCardEv)) mine(s).soft += 1;
      return;
    case "barsByRun":
      mine(s).byRun = n;
      return;
    case "barsByClean":
      if (s.inCage.length === 0) kit.idle("emptyCage");
      kit.addBars(n * calmIn(s));
      return;
    case "blockByCalm":
      kit.payByCalm(ev, n);
      return;
    case "soothe":
      return soothe(w, false);
    case "sootheRoom":
      return soothe(w, true);
    case "edge": {
      const st = mine(s);
      st.edge = { bars: (st.edge?.bars ?? 0) + n, stopped: st.edge?.stopped ?? [] };
      port.emit("clean:edge", n);
      return;
    }
    default:
      throw new Error(`the clean break has no word ${ev}`);
  }
}

/**
 * What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`): Duck's
 * calm stands before its pay on the face, so what it took off is known. What a card runs in or stops is known as it lands.
 */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  if (ev === "barsByClean") return n * calmIn(fight.s);
  return ev === "blockByCalm" ? n * (fight.s.calming?.taken ?? 0) : null;
}

// ---- the points ------------------------------------------------------------------------------------------------------

/** Fright past a loose thing's nerve lands on the loose thing furthest from its nerve (`frighten` sends it on again from there); with none that can take any, it is gone. */
function passOn({ s, port, kit, th, over }: PointCtx & { readonly th: ThingView; readonly over: number }): void {
  let to: ThingView | undefined;
  const lands = (x: ThingView): number => Math.min(kit.takes(x, over, true), partLeft(s, x));
  for (const x of kit.loose()) if (x.uid !== th.uid && lands(x) > 0 && (to === undefined || x.left > to.left)) to = x;
  if (to === undefined) return;
  port.emit("clean:over", lands(to), to.uid);
  kit.frighten(to.uid, over);
}

/** Cut to Black: a thing Fright leaves 1 short of its nerve loses its next move, and puts up the bars the card says, once a turn. */
function stop({ s, port, kit, th }: PointCtx & { readonly th: ThingView }): void {
  const edge = peek(s)?.edge;
  if (edge === undefined || edge.stopped.includes(th.uid)) return;
  if (kit.loose().find((x) => x.uid === th.uid)?.left !== 1) return;
  edge.stopped.push(th.uid);
  port.hesitate(th.uid);
  port.emit("clean:stopped", 0, th.uid);
  kit.addBars(edge.bars);
}

const at: Points = {
  turnStart: ({ s }) => {
    const st = peek(s);
    if (st === undefined) return;
    st.halved = [];
    delete st.edge;
    delete st.byRun;
  },
  room: ({ s, card, th, room }) => {
    if (peek(s)?.edge !== undefined) return Math.min(room, th.left - 1);
    return says(card, "stopAtNerve") || says(card, "passOver") ? Math.min(room, th.left) : room;
  },
  frightened: (p) => {
    // A thing that sends such Fright on by a rule of its own (the Office Chair) does it first, and nothing is left for the card.
    if (p.over > 0 && says(p.port.card(), "passOver") && !p.kit.sendsOn(p.th.uid, p.over, p.by ?? [])) passOn(p);
    stop(p);
  },
  noisePanic: ({ s, card, big, rough }) => {
    const soft = peek(s)?.soft ?? 0;
    if (says(card, "softNoise") && !says(card, "amp" as PoolCardEv)) return 0;
    // Louder!'s counts are beside Make Some Noise!'s (rules.ts `noise`), and are as rough as the card's own.
    const times = 1 + s.powers.amp + s.louder;
    return big && soft > 0 ? (rough * (times - soft)) / times : rough;
  },
  ran: ({ s, kit }) => kit.addBars(peek(s)?.byRun ?? 0),
  played: ({ s }) => {
    const st = peek(s);
    if (st !== undefined) delete st.byRun;
  },
  // The one place a push is halved, so once at most: There, There's half, or a thing's in there with it (cage/foes `halves`).
  push: ({ s, th, halved, push }) => (halved || halvedNow(s, th.uid) ? Math.floor(push / 2) : push),
};

// ---- the words -------------------------------------------------------------------------------------------------------

const barsNoun = (k: number): string => (k === 1 ? "bar" : "bars");

/** A word's clause on a card, lower case. `stopAtNerve` is said with the Fright before it, and `softNoise` with Make Some Noise!'s rule (words.ts `cageCardText`). */
function text(ev: PoolCardEv, k: number, q: Quantity, said: Said): string {
  switch (ev) {
    case "stopAtNerve":
      return "none of its Fright goes past a thing's nerve";
    case "passOver":
      return "what is past its nerve lands on the loose thing furthest from its nerve";
    case "softNoise":
      return "its noise makes no panic";
    case "barsByRun":
      return `put up ${q(barsNoun)} for each that runs in`;
    case "barsByClean":
      return `put up ${q(barsNoun)} for each thing in the cage with no panic`;
    case "blockByCalm":
      return `gain ${q(() => "")} ${said.block} for each panic calmed`;
    case "soothe":
      return "calm the thing in the cage that pushes hardest. If it had no panic, it pushes half as hard this turn";
    case "sootheRoom":
      return "calm the thing in the cage that pushes hardest. Each thing in the cage with no panic pushes half as hard this turn";
    case "edge":
      return `for the rest of this turn, Fright on a loose thing stops 1 short of its nerve. Each thing that stops there loses its next move${k > 0 ? `. Put up ${q(barsNoun)} for each` : ""}`;
    default:
      return ev;
  }
}

function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "A thing";
  switch (ev) {
    case "clean:halved":
      return `${it} pushes half as hard this turn.`;
    case "clean:already":
      return `${it} already pushes half as hard this turn.`;
    case "clean:over":
      return `${it} takes ${n} Fright that went past another thing's nerve.`;
    case "clean:edge":
      return "For the rest of this turn, Fright on a loose thing stops 1 short of its nerve.";
    case "clean:stopped":
      return `${it} stops 1 short of its nerve.`;
    default:
      return null;
  }
}

// ---- worth -----------------------------------------------------------------------------------------------------------

/**
 * The fight a word's worth is sized on (value.ts `A_FIGHT`'s): things loose when a card lands, a thing's hit, the Fright a
 * card lands past a nerve on average, the share of things a whole-room card runs in or leaves at the edge, and the share
 * of the things in a cage that stand in it with no panic.
 */
const FIGHT = { loose: 1.5, hit: 5, past: 2, runs: 0.5, clean: 0.6 } as const;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const f = FIGHT;
  const bars = (x: number): number => BAR * Math.min(x, 2 * k.push);
  switch (ev) {
    // The panic a card's overshoot would have put in the cage, a bar a point; or that Fright on another thing.
    case "stopAtNerve":
      return BAR * f.past;
    case "passOver":
      return FOE_HP * f.past;
    // The panic a big noise puts on a thing in the cage.
    case "softNoise":
      return BAR * k.nerve * k.caged * 0.5;
    case "barsByRun":
      return bars(n * f.loose * f.runs);
    case "barsByClean":
      return bars(n * k.caged * f.clean);
    // Block is a point of health up to the hits a turn brings (value.ts `opWorth`); Duck takes half the panic.
    case "blockByCalm":
      return Math.min((n * k.panic) / 2, f.hit * f.loose);
    // The hardest pusher's panic, and half its push where it has none; or half of everything's there that has none now.
    case "soothe":
      return k.caged * BAR * (k.panic + f.clean * (k.push / 2));
    case "sootheRoom":
      return k.caged * BAR * (k.panic + (1 + f.clean / 2) * (k.push / 2));
    // Each thing it leaves at the edge makes no move, and is in with the next card.
    case "edge":
      return f.loose * f.runs * (f.hit + bars(n));
    default:
      return 0;
  }
}

export const clean: Family = {
  id: "clean",
  part: "P-clean",
  words: POOL_WORDS.clean,
  fresh,
  apply,
  text: (ev, k, q, _who, said) => text(ev, k, q, said),
  now,
  worth,
  grows: { barsByClean: "things in the cage with no panic", blockByCalm: "panic in the cage" } satisfies Partial<Record<PoolCardEv, ScalesCount>>,
  line,
  counts: (): readonly CountDef[] => [],
  // The turn's state is gone at a leaf, and Make Some Noise! is priced with the cage's own powers (value.ts `cageValue`).
  value: () => 0,
  at,
  trophies: {},
  // A card that says which thing it takes cannot be played while no thing fits (promise 18), as A Hundred Days.
  refuse: (ev, { s }) => ((ev === "soothe" || ev === "sootheRoom") && s.inCage.length === 0 ? "the cage is empty: there is nothing in it to calm" : null),
  shown: (s) => {
    const st = peek(s);
    const bars = st?.edge?.bars ?? 0;
    return {
      fight: [],
      turn: st?.edge === undefined ? [] : [`Fright on a loose thing stops 1 short of its nerve, and each thing that stops there loses its next move${bars > 0 ? ` and puts up ${bars} bars` : ""}`],
    };
  },
};
