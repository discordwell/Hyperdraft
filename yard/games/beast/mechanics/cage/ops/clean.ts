// The clean break (2026-12-22, the Beast's cards round, Part 2b): a thing brought exactly to its nerve runs in with no
// panic. The owner: a clean break is "a state worth steering for". The pool's `clean` words (types.ts `POOL_WORDS.clean`)
// bring a room in clean, make a noise a full cage can stand, and pay for a cage with no panic in it.
//
// What a card says of the whole of its play (`stopAtNerve`, `passOver`, `softNoise`) is read from its face
// (`CardInfo.words`) and not set as its word is reached: Star Power's and Jittery's Fright land with the card's aim, before
// any word of its own, and Everybody Back In's after its last. So each holds for every road Fright takes in that card.
//
// This file imports the registry, which loads it: it calls what it imports only inside a function (ops/family.ts).

import type { CountDef } from "../../../../../packages/core/src/index.ts";
import type { CardInfo, CageState, PoolCardEv, ScalesCount, ThingView } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { BAR, FOE_HP } from "../value.ts";
import type { CardFight } from "../value.ts";
import type { Said } from "../words.ts";
import type { Family, FrightKind, PointCtx, Points, Quantity, WordAct, WordNow } from "./family.ts";
import { famOf } from "./index.ts";

/** The family's fight state (`CageState.fam.clean`), plain JSON. */
export type CleanState = {
  /** The things that push half as hard this turn, each once however many cards say so. */
  halved: number[];
  /** Those who push half as hard as long as they are in the cage (Group Photo's better face, 2026-12-24). Absent: nobody. */
  soft?: number[];
  /** Cliffhanger down this turn: the bars each thing that stops puts up, every copy's added, and the things that have stopped. */
  edge?: { bars: number; stopped: number[] };
  /** The things the card being played comes back for if one runs in calm, and the cards it then draws first. */
  nose?: { on: number[]; draw: number };
  /** The card just done that goes back to his hand, by uid. */
  back?: number;
};

const fresh = (): CleanState => ({ halved: [] });

/** The family's state, made where the fight has none: for an act that writes it. */
const mine = (s: CageState): CleanState => famOf(s, "clean");
/** The family's state where the fight has one, written nowhere: for a point that only reads it. */
const peek = (s: CageState): CleanState | undefined => s.fam?.clean;

const says = (card: CardInfo | null, ev: PoolCardEv): boolean => card?.words?.includes(ev) === true;

/** Whether a thing pushes half as hard as long as it is in the cage. */
export const softNow = (s: CageState, uid: number): boolean => peek(s)?.soft?.includes(uid) === true;
/** Whether a thing pushes half as hard now, this turn or as long as it is in there. */
export const halvedNow = (s: CageState, uid: number): boolean => softNow(s, uid) || peek(s)?.halved.includes(uid) === true;
/** Things in the cage push half as hard as long as they are in there. */
export const soften = (s: CageState, uids: readonly number[]): void => void (uids.length > 0 && (mine(s).soft = [...(peek(s)?.soft ?? []), ...uids]));
/** Whether the card just done goes back to his hand: its thing ran in calm (`backIfCalm`). */
export const comesBack = (s: CageState, card: number): boolean => peek(s)?.back === card;
/** Whether a thing stands 1 short of its nerve under Cliffhanger, its next move lost. */
export const stoppedNow = (s: CageState, uid: number): boolean => peek(s)?.edge?.stopped.includes(uid) === true;

// ---- the acts --------------------------------------------------------------------------------------------------------

/** The things in the cage with no panic, and how many they are to a card that counts them: each by its heads, as every count of the cage has it. */
const calmOnes = (s: CageState): readonly number[] => s.inCage.filter((uid) => (s.panic[key(uid)] ?? 0) === 0);
function calmHeads({ s, kit }: Pick<PointCtx, "s" | "kit">): number {
  const calm = calmOnes(s);
  return kit.inside().reduce((n, th) => n + (calm.includes(th.uid) ? kit.headsOf(th) : 0), 0);
}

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
    case "softNoise":
      return;
    case "barsByClean":
      if (s.inCage.length === 0) kit.idle("emptyCage");
      kit.addBars(n * calmHeads(w));
      return;
    case "blockByCalm":
      kit.payByCalm(ev, n);
      return;
    case "soothe":
      return soothe(w, false);
    case "sootheRoom":
      return soothe(w, true);
    // What it asks is known once its thing has run in (`calledBack`).
    case "backIfCalm":
      if (w.aim !== undefined) mine(s).nose = { on: [...(mine(s).nose?.on ?? []), w.aim.uid], draw: n };
      return;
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
  if (ev === "barsByClean") return n * calmHeads(fight);
  return ev === "blockByCalm" ? n * (fight.s.calming?.taken ?? 0) : null;
}

// ---- the points ------------------------------------------------------------------------------------------------------

/** Fright past a loose thing's nerve lands on the loose thing furthest from its nerve (`frighten` sends it on again from there); with none that can take any, it is gone, and that is told. */
function passOn({ port, kit, th, over }: PointCtx & { readonly th: ThingView; readonly over: number }, as: FrightKind = {}): void {
  // 2026-12-28: one that only asks takes nobody's nerve away, so there spare Fright went back and forth thousands of times.
  if (port.answered?.() === true) return;
  let to: ThingView | undefined;
  const lands = (x: ThingView): number => kit.takes(x, over, as.stray !== true);
  for (const x of kit.loose()) if (x.uid !== th.uid && lands(x) > 0 && (to === undefined || x.left > to.left)) to = x;
  if (to === undefined) return port.emit("clean:spare", over, th.uid);
  port.emit("clean:over", lands(to), to.uid);
  kit.frighten(to.uid, over, as);
}

/** Cliffhanger: a thing Fright leaves 1 short of its nerve loses its next move, and puts up the bars the card says, once a turn. */
function stop({ s, port, kit, th }: PointCtx & { readonly th: ThingView }): void {
  const edge = peek(s)?.edge;
  if (edge === undefined || edge.stopped.includes(th.uid)) return;
  if (kit.loose().find((x) => x.uid === th.uid)?.left !== 1) return;
  edge.stopped.push(th.uid);
  kit.stop(th.uid);
  port.emit("clean:stopped", 0, th.uid);
  kit.addBars(edge.bars);
}

/** Got Your Nose!: a card whose thing ran in with no panic draws what it says and goes back to his hand, but one that is used up as it is played (deals.ts, Same Again Porridge). */
function calledBack({ s, port, kit }: PointCtx): void {
  const st = peek(s);
  if (st === undefined) return;
  const { nose } = st;
  delete st.nose;
  delete st.back;
  const card = port.card();
  const calm = nose?.on.find((uid) => calmOnes(s).includes(uid));
  if (nose === undefined || calm === undefined || card === null) return;
  if (nose.draw > 0) kit.draw(nose.draw);
  if (card.usedUp) return;
  st.back = card.uid;
  port.emit("clean:back", 0, calm);
}

const at: Points = {
  ranIn: calledBack,
  out: ({ s, th }) => {
    const st = peek(s);
    if (st?.soft !== undefined) st.soft = st.soft.filter((uid) => uid !== th.uid);
  },
  turnStart: ({ s }) => {
    const st = peek(s);
    if (st === undefined) return;
    st.halved = [];
    delete st.edge;
  },
  room: ({ s, ctx, card, th, room, noise }) => {
    if (peek(s)?.edge !== undefined) return Math.min(room, th.left - 1);
    // 2026-12-24: a card that sends its spare Fright on still makes its noise, which lands on the thing it frightens too.
    return ctx.r.newton || says(card, "stopAtNerve") || (noise !== true && says(card, "passOver")) ? Math.min(room, th.left) : room;
  },
  frightened: (p) => {
    // A thing that sends such Fright on by a rule of its own (the Researcher) does it first, and nothing is left for the card.
    const own = p.noise !== true && says(p.port.card(), "passOver");
    if (p.over > 0 && (own || p.ctx.r.newton) && !p.kit.sendsOn(p.th.uid, p.over, p.by ?? [])) {
      if (!own) p.port.emit("trophies:newton", p.over, p.th.uid);
      // Under Newton's Cradle it stays what it was: a noise's, or no word of the card's own.
      passOn(p, own ? {} : { stray: p.stray === true || p.creeped === true, noise: p.noise === true });
    }
    stop(p);
  },
  noisePanic: ({ card, rough }) => (says(card, "softNoise") ? 0 : rough),
  // The one place a push is halved, so once at most: There, There's half, or a thing's in there with it (cage/foes `halves`).
  push: ({ s, th, halved, push }) => (halved || halvedNow(s, th.uid) ? Math.floor(push / 2) : push),
};

// ---- the words -------------------------------------------------------------------------------------------------------

const barsNoun = (k: number): string => (k === 1 ? "bar" : "bars");

/** A word's clause on a card, lower case. `stopAtNerve` is said with the Fright before it (words.ts `cageCardText`). */
function text(ev: PoolCardEv, k: number, q: Quantity, said: Said): string {
  switch (ev) {
    case "stopAtNerve":
      return "it is never more than a thing needs";
    case "passOver":
      return "spare Fright hits another thing";
    case "softNoise":
      return "its noise is never more than a thing needs";
    case "barsByClean":
      return `put up ${q(barsNoun)} for each calm thing in the cage`;
    case "blockByCalm":
      return `gain ${q(() => "")} ${said.block} for each push calmed`;
    case "soothe":
      return "calm what pushes hardest. If it was calm, it pushes half as hard this turn";
    case "sootheRoom":
      return "calm what pushes hardest. Each calm thing in the cage pushes half as hard this turn";
    // As asked, 2026-12-24, in these words.
    case "backIfCalm":
      return `if it runs in calm, ${k > 0 ? `draw ${k === 1 ? "a card" : `${q(() => "")} cards`}, and ` : ""}this comes back to your hand`;
    case "edge":
      // The bars go up as each thing stops, not as the card is played.
      return `this turn, whatever would break stops 1 short${k > 0 ? `, loses its move, puts up ${q(barsNoun)}` : " and loses its move"}`;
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
      return `${it} takes ${n} Fright that another thing had no need of.`;
    case "clean:spare":
      return `${it} had no need of ${n} Fright, and nothing else loose could take ${n === 1 ? "it" : "them"}.`;
    case "clean:back":
      return `${it} ran in calm, so the card comes back to your hand.`;
    case "clean:edge":
      return "For the rest of this turn, Fright on a loose thing stops 1 short of breaking.";
    case "clean:stopped":
      return `${it} stops 1 short of breaking.`;
    default:
      return null;
  }
}

// ---- worth -----------------------------------------------------------------------------------------------------------

/**
 * The fight a word's worth is sized on (value.ts `A_FIGHT`'s): things loose when a card lands, a thing's hit, the Fright a
 * card lands past a nerve on average, the share of things a whole-room card runs in or leaves at the edge, and the share
 * of the things in a cage that stand in it with no panic. `backs`: the share of one small scare that ends exactly at a
 * nerve; `card`: a card drawn, in Fright (value.ts `A_FIGHT.card`).
 */
const FIGHT = { loose: 1.5, hit: 5, past: 2, runs: 0.5, clean: 0.6, backs: 0.35, card: 5 } as const;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const f = FIGHT;
  const bars = (x: number): number => BAR * Math.min(x, 2 * k.push);
  switch (ev) {
    // The panic a card's overshoot would have put in the cage, a bar a point; or that Fright on another thing.
    case "stopAtNerve":
      return BAR * f.past;
    case "passOver":
      return FOE_HP * f.past;
    // The panic a loud card puts on a thing in the cage.
    case "softNoise":
      return BAR * k.nerve * k.caged * 0.5;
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
    // The share of its throws that bring a thing in at its nerve: itself again, and the cards it draws.
    case "backIfCalm":
      return f.backs * (1 + n) * f.card * FOE_HP;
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
      turn: st?.edge === undefined ? [] : [`Fright on a loose thing stops 1 short of breaking, and each thing that stops there loses its next move${bars > 0 ? ` and puts up ${bars} bars` : ""}`],
    };
  },
};
