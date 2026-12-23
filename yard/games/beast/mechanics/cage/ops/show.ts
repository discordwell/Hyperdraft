// The Show family (synthesis 5.4, 7, 8.3, 12.2; A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-4-p-show.md): the
// pool's `show` words (types.ts `POOL_WORDS.show`), each with its act, its words, its worth and what it grows with, On
// Camera's count, and Running Commentary's rule. Megaphone's, Go Viral's and The Crowd Goes Wild's rules (B1, B4) are the
// probe's words, P-rules' in rules.ts.
//
// - On Camera (`onCamera n` on its thing, `onCameraLoose n` on every loose thing; the fixer's F1): each adds n On Camera
//   to a thing. The first time a card's Fright or Loud reaches a thing On Camera, that card gives him 1 Hype for each On
//   Camera on it, at once, so a reader later in the same card reads it. Once a card: a card that reaches it twice pays
//   once, and each hit of a card that hits more than once is a card aimed at it (`again`). Only a card's Fright pays (a port made for a card); a door that shuts on the thing ends it.
// - `stream n` (Live Stream, a power): at each turn's start, n Hype for each On Camera on a loose thing. `hypeTurn n`, its
//   better face's, a power: at each turn's start, n Hype, whatever is On Camera.
// - `hypeByNoise n` (Going Live): Hype equal to n percent of the big noise this turn, rounded down.
// - `hypeByLoose n` (Hype Man), `hypeByCamera n` (Like and Subscribe's better face) and `hypeByPush n` (Double Dare's): n
//   Hype for each loose thing, n for each On Camera on the board, 1 for every n of the push in the cage (2026-12-22).
// - `hypeBlock n` (The Front Row, a power; B10): each time he gains Hype, whatever gives it, he gains as much Block, and n
//   more once a card. Copies add. 2026-12-22 (the cards round): it spent all his Hype into Block at each turn's start, so
//   the Show's guard took the Show's count.
// - `hypeLoud n` (Superfan, a power): each card that gives Hype is Loud n more for each Hype it gives. The Hype a card
//   gives is what its own operations raised his Hype by when its Loud step begins (his Hype then, less his Hype as it
//   began), so the Loud is fixed before the noise lands. `hypeMore n`, its better face's, a power: a card that gives Hype
//   gives n more, with the first Hype it gives.
// - `premiere n` (Premiere Night, aimed; the fixer's F1: not used up): all his Hype is spent, n Fright on its thing for
//   each Hype spent.
// - `blockByHype n` (Thumbnail Face; A3 r2 referee G3): n Block for each Hype, as a card reads it, the Hype kept. Thumbnail
//   Face read Hype as Fright after the revise, and so held The Unboxing's whole act (a floor of Fright and more for each
//   Hype); it reads Hype as Block, a shape no Show card holds (Cool Down spends it), so its deck still reads the Hype On
//   Camera makes (content.counts-explained: Hype is shown only in a deck that reads it, words.ts `HYPE_EVS`).
// - Running Commentary (boss trophy): a card that gave Hype and frightened a thing draws him a card after it; its price,
//   each card that gives Hype is Loud 2 more.
//
// Every power adds per copy (the fixer's F4): a second copy adds its n. Every number is a draft number.
//
// The family's state is plain JSON (`ShowState`). A card's own bookkeeping (what it paid for, whether it frightened, his
// Hype as it began) is set back at its end (`played`) and at each turn's start, so a card that does nothing leaves the
// state as it found it (index.ts `spentForNothing` compares the cage before and after a dry play).

import type { CountDef, EncSim, Game } from "../../../../../packages/core/src/index.ts";
import type { CagePort, CageState, PoolCardEv, RuleCtx, ScalesCount } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { makersOf } from "../../../content/statuses.ts";
import { SHOW_KINDS } from "../pool/show.ts";
import { BAR, BLOCK, FOE_HP } from "../value.ts";
import { plainSaid } from "../plain.ts";
import type { CardFight } from "../value.ts";
import { wouldSpend } from "../now.ts";
import type { Said, Who } from "../words.ts";
import type { Family, Points, Quantity, TrophyRule, WordAct, WordNow } from "./family.ts";
import { famOf } from "./index.ts";

/** The family's fight state (`CageState.fam.show`). */
export type ShowState = {
  /** On Camera on each thing, by uid as text: what every card that reaches it pays in Hype. */
  cam: Record<string, number>;
  /** The things On Camera that have paid for the card being played: each pays once a card. */
  paid: number[];
  /** Whether the card being played has frightened a thing (Running Commentary). */
  hit: boolean;
  /** The same as its Loud step began, before its noise. */
  hitBefore?: boolean;
  /** His Hype as the card being played began. */
  before: number;
  /** What Superfan and Running Commentary's price add to the card's Loud, set as its Loud step begins. */
  liftFan: number;
  liftPrice: number;
  /** Live Stream's Hype a turn for each On Camera on a loose thing, every copy's n added. */
  stream: number;
  /** The Front Rows down. */
  front: number;
  /** Superfan's Loud for each Hype a card gives, every copy's n added. */
  fan: number;
  // The better faces' (2026-12-22), each absent where there is none, as in a fight saved before them.
  /** The card being played has given Hype: what a power adds to a card's Hype comes with the first of it. */
  gave?: true;
  /** Live Stream's Hype a turn whatever is On Camera, The Front Row's Block more once a card, Superfan's Hype more a card. */
  turn?: number;
  frontMore?: number;
  more?: number;
};

const fresh = (): ShowState => ({ cam: {}, paid: [], hit: false, before: 0, liftFan: 0, liftPrice: 0, stream: 0, front: 0, fan: 0 });

/** The family's state, made where the fight has none: for a word that writes it. */
const stateOf = (s: CageState): ShowState => famOf(s, "show");
/** The family's state where the fight has one, made nowhere: for a point every card meets. */
const peek = (s: CageState): ShowState | undefined => s.fam?.show;

/** Running Commentary's numbers, which its rule reads and its words say: a card drawn, and its price in Loud. */
export const COMMENTARY = { name: "Running Commentary", draw: 1, loud: 2 } as const;

/** On Camera's rule, as a card and the thing's chip say it. */
export const ON_CAMERA_RULE = "each card whose Fright or Loud reaches it gives you 1 Hype for each On Camera on it";
/** What n On Camera do on one thing, for its own chip's hover. */
export const onCameraNow = (n: number): string => `Each card whose Fright or Loud reaches it gives you ${n} Hype.`;

/** A thing's On Camera, for the page's chip (0: none). */
export const onCameraOf = (s: CageState, uid: number): number => peek(s)?.cam[key(uid)] ?? 0;

/** n percent of x, rounded down; a third is exactly a third. */
const share = (x: number, n: number): number => (n === 33 || n === 34 ? Math.floor(x / 3) : Math.floor((x * n) / 100));

/** A share in percent before a noun, as a person says it: "half the big noise this turn". */
function shareOf(n: number, noun: string): string {
  switch (n) {
    case 25:
      return `a quarter of ${noun}`;
    case 33:
    case 34:
      return `a third of ${noun}`;
    case 50:
      return `half ${noun}`;
    case 75:
      return `three quarters of ${noun}`;
    case 100:
      return noun;
    case 150:
      return `one and a half times ${noun}`;
    case 200:
      return `twice ${noun}`;
    default:
      return `${n}% of ${noun}`;
  }
}

/** The On Camera on the things not in the cage, added. */
function looseCamera(s: CageState, st: ShowState, uids: readonly number[]): number {
  return uids.filter((u) => !s.inCage.includes(u)).reduce((n, u) => n + (st.cam[key(u)] ?? 0), 0);
}

/** What Superfan and Running Commentary add to the Loud of a card that gave the Hype he has now past what he had before it. */
function liftsOf(st: ShowState, s: CageState, ctx: RuleCtx): Pick<ShowState, "liftFan" | "liftPrice"> {
  const gave = Math.max(0, s.hype - st.before);
  return { liftFan: st.fan * gave, liftPrice: ctx.r.commentary && gave > 0 ? COMMENTARY.loud : 0 };
}

/** The cage as a card's Loud is about to land on it, for the Loud it would have (now.ts): nothing is changed. */
export function beforeItsLoud(s: CageState, ctx: RuleCtx): CageState {
  const st = peek(s);
  return st === undefined ? s : { ...s, fam: { ...s.fam, show: { ...st, ...liftsOf(st, s, ctx) } } };
}

/** A card's own bookkeeping, set back: nothing paid, nothing frightened, his Hype now as the next card's start. */
function nextCard(st: ShowState, s: CageState): void {
  st.paid = [];
  st.hit = false;
  st.before = s.hype;
  st.liftFan = 0;
  st.liftPrice = 0;
  delete st.hitBefore;
  delete st.gave;
}

/** The On Camera on every thing not shut in, in the cage or out of it. */
const boardCamera = (s: CageState, port: CagePort): number => port.things().reduce((n, th) => n + onCameraOf(s, th.uid), 0);

// ---- the acts --------------------------------------------------------------------------------------------------------

/** Adds a better face's n to what its copies before it have down. */
function add(st: ShowState, k: "turn" | "frontMore" | "more", n: number): void {
  if (n > 0) st[k] = (st[k] ?? 0) + n;
}

function putOn(w: WordAct, uids: readonly number[]): void {
  if (w.n <= 0) return;
  const st = stateOf(w.s);
  for (const uid of uids) {
    const now = (st.cam[key(uid)] ?? 0) + w.n;
    st.cam[key(uid)] = now;
    w.port.emit("show:on", now, uid);
  }
}

function apply(ev: PoolCardEv, w: WordAct): void {
  switch (ev) {
    case "onCamera":
      if (w.aim !== undefined) putOn(w, [w.aim.uid]);
      return;
    case "onCameraLoose":
      putOn(w, w.kit.reached().map((th) => th.uid));
      return;
    case "stream":
      stateOf(w.s).stream += w.n;
      w.port.emit("power", w.n);
      return;
    case "hypeTurn":
      add(stateOf(w.s), "turn", w.n);
      w.port.emit("power", w.n);
      return;
    case "hypeByNoise":
      w.kit.addHype(share(w.s.noise, w.n));
      return;
    case "hypeByLoose":
      w.kit.addHype(w.n * w.kit.loose().length);
      return;
    case "hypeByCamera":
      w.kit.addHype(w.n * boardCamera(w.s, w.port));
      return;
    case "hypeByPush":
      w.kit.addHype(Math.floor(w.kit.cagePush() / w.n));
      return;
    case "hypeBlock": {
      const st = stateOf(w.s);
      st.front += 1;
      add(st, "frontMore", w.n);
      w.port.emit("power", w.n);
      return;
    }
    case "hypeLoud":
      stateOf(w.s).fan += w.n;
      w.port.emit("power", w.n);
      return;
    case "hypeMore":
      add(stateOf(w.s), "more", w.n);
      w.port.emit("power", w.n);
      return;
    case "premiere": {
      if (w.aim === undefined) return;
      const spent = w.kit.spendHype();
      w.kit.frighten(w.aim.uid, w.n * spent);
      return;
    }
    case "blockByHype": {
      const hype = w.kit.hype();
      if (hype === 0) w.kit.idle("noHype");
      if (w.n * hype > 0) w.port.block(w.n * hype);
      return;
    }
    default:
      throw new Error(`the Show builds no word ${ev}`);
  }
}

// ---- the words -------------------------------------------------------------------------------------------------------

function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  const times = k === 1 ? "" : k === 2 ? " twice" : ` ${num} times`;
  switch (ev) {
    case "onCamera":
      return `put ${who} On Camera${times}`;
    case "onCameraLoose":
      return `put every loose thing On Camera${times}`;
    case "stream":
      return `this fight, gain ${num} Hype each turn for each On Camera on a loose thing`;
    // A3 r2 (judge-bold B18): all of it at 100, so the words say the count as the plan's scales words read it.
    case "hypeByNoise":
      return `gain Hype equal to ${k === 100 ? "all the big noise" : shareOf(k, "the big noise")}`;
    case "hypeTurn":
      return `this fight, gain ${num} Hype each turn`;
    case "hypeByLoose":
      return `gain ${num} Hype for each loose thing`;
    case "hypeByCamera":
      return `gain ${num} Hype for each On Camera out there`;
    case "hypeByPush":
      return `gain 1 Hype for every ${num} the cage pushes`;
    case "hypeBlock":
      return `this fight, each time you gain Hype, gain as much ${said.block}${k > 0 ? `, and ${num} more once a card` : ""}`;
    case "hypeLoud":
      return `this fight, each card that gives Hype is Loud ${num} more for each Hype it gives`;
    case "hypeMore":
      return `this fight, each card that gives Hype gives ${num} more`;
    case "premiere":
      return `${said.held.has("confetti") ? "spend half your Hype" : "spend all your Hype"}: frighten ${who} ${num} for each Hype spent`;
    case "blockByHype":
      return `gain ${num} ${said.block} for each Hype`;
    default:
      return ev;
  }
}

function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "It";
  switch (ev) {
    case "show:on":
      return `${it} is On Camera${n > 1 ? ` ${n}` : ""}.`;
    case "show:camera":
      return `${it} is On Camera: you gain ${n} Hype.`;
    case "show:stream":
      return `${SHOW_KINDS.live_stream.name}: you gain ${n} Hype.`;
    case "show:front":
      return `${SHOW_KINDS.front_row.name}: you gain ${n} Block.`;
    case "show:fan":
      return `${SHOW_KINDS.superfan.name}: this card is Loud ${n} more.`;
    case "show:more":
      return `${SHOW_KINDS.superfan.name}: this card gives ${n} more Hype.`;
    case "show:price":
      return `${COMMENTARY.name}: this card is Loud ${n} more.`;
    case "show:drew":
      return `${COMMENTARY.name}: you draw ${n === 1 ? "a card" : `${n} cards`}.`;
    default:
      return null;
  }
}

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  switch (ev) {
    case "blockByHype":
      return n * fight.kit.hype();
    case "hypeByNoise":
      return share(fight.s.noise, n);
    case "hypeByLoose":
      return n * fight.kit.loose().length;
    case "hypeByCamera":
      return n * boardCamera(fight.s, fight.port);
    case "hypeByPush":
      return Math.floor(fight.kit.cagePush() / n);
    case "premiere":
      return n * wouldSpend(fight);
    default:
      return null;
  }
}

// ---- the worth -------------------------------------------------------------------------------------------------------

/**
 * The fight a word is priced on, as value.ts `A_FIGHT` sizes the probe's (its own numbers, never a win rate's): a point of
 * Hype at the best reader's Fright (The Unboxing's 3) in the half of hands that draw it and the half of decks that hold
 * one; the cards of a hand after this one that carry a Loud (the starter's six of ten, four cards after it); the loose
 * things a card meets and the things in the cage; a fight's turns and those left after a power goes down; the hits a turn
 * brings; a card drawn (the starter's Surprise!); the Hype a Show card gives, and the cards a turn that give it.
 */
const F = { perHype: 3, drawn: 0.5, reader: 0.5, reach: 2.4, loose: 1.5, caged: 0.5, turns: 3, turnsAfter: 2, hits: 7.5, card: 5, given: 3, givers: 1.5 } as const;

/** n Hype, in health. */
const hype = (n: number): number => n * F.perHype * FOE_HP * F.drawn * F.reader;

/** One play of a word, in health, on the fight a card meets (value.ts `opWorth`). */
function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  switch (ev) {
    // Hype from the cards that reach it after this one, this turn.
    case "onCamera":
      return hype(n * F.reach);
    case "onCameraLoose":
      return hype(n * F.reach) * F.loose;
    // A stack on a loose thing, paid at each turn's start left.
    case "stream":
      return hype(n * F.turnsAfter);
    case "hypeTurn":
      return hype(n * F.turnsAfter);
    case "hypeByNoise":
      return hype((k.noise * n) / 100);
    case "hypeByLoose":
      return hype(n * F.loose);
    // Its own card put one on every loose thing.
    case "hypeByCamera":
      return hype(n * F.loose);
    case "hypeByPush":
      return n > 0 ? hype(k.push / n) * k.caged : 0;
    // The Hype a turn's Show cards give, as Block each turn left, and the better face's n more a card, up to a turn's hits.
    case "hypeBlock":
      return BLOCK * Math.min(F.givers * (F.given + n), F.hits) * F.turnsAfter;
    case "hypeMore":
      return hype(n * F.givers * F.turnsAfter);
    // The Hype cards' Loud on what is loose, less the panic it puts on the cage.
    case "hypeLoud":
      return n * F.given * F.givers * F.turnsAfter * (FOE_HP * F.loose - BAR * k.caged);
    case "premiere":
      return FOE_HP * Math.min(n * k.hype, k.nerve);
    // The Hype a reader meets, as Block, up to a turn's hits.
    case "blockByHype":
      return BLOCK * Math.min(n * k.hype, F.hits);
    default:
      return 0;
  }
}

/** The family's state at a search's leaf, in health: what its stacks and powers pay from the next turn on. */
function value(es: EncSim, s: CageState, _ctx: RuleCtx): number {
  const st = peek(s);
  if (st === undefined) return 0;
  const uids = es.enc.enemies.map((e) => e.uid as number);
  if (uids.every((u) => s.inCage.includes(u))) return 0;
  const cam = looseCamera(s, st, uids);
  return (
    // Every On Camera on a loose thing pays the next hand's cards that reach it, and Live Stream at the next turn's start.
    hype(cam * (F.reach + st.stream) + (st.turn ?? 0)) +
    // The Front Row's Block on the next turn's Hype.
    BLOCK * Math.min(st.front * (F.givers * F.given + (st.turn ?? 0) + st.stream * cam) + (st.frontMore ?? 0) * F.givers, F.hits) +
    // Superfan's Loud on the next turn's Hype cards, and the Hype it adds to them.
    st.fan * F.given * F.givers * (FOE_HP * F.loose - BAR * F.caged) +
    hype((st.more ?? 0) * F.givers)
  );
}

// ---- the points ------------------------------------------------------------------------------------------------------

const at: Points = {
  init: ({ s }) => {
    stateOf(s).before = s.hype;
  },
  turnStart: ({ s, port, kit }) => {
    const st = peek(s);
    if (st === undefined) return;
    kit.addHype((st.turn ?? 0) + st.stream * looseCamera(s, st, port.things().map((th) => th.uid)), "show:stream");
    nextCard(st, s);
  },
  // Superfan's better face: what a card gives, and once a card the more of it.
  hypeGiven: ({ s, card, n }) => {
    const st = peek(s);
    return st === undefined || card === null || st.gave ? n : n + (st.more ?? 0);
  },
  // The Front Row, on every Hype gained; a turn's start and end are no card's, so they add no more.
  hyped: ({ s, port, n }) => {
    const st = peek(s);
    if (st === undefined) return;
    const first = !st.gave && port.card() !== null;
    if (first) {
      st.gave = true;
      if (st.more !== undefined) port.emit("show:more", st.more);
    }
    const block = st.front * n + (first ? (st.frontMore ?? 0) : 0);
    if (block <= 0) return;
    port.emit("show:front", block);
    port.block(block);
  },
  // What the card gave before its Loud lands sets Superfan's and Running Commentary's Loud, said before the noise.
  beforeLoud: ({ s, port, ctx }) => {
    const st = peek(s);
    if (st === undefined) return;
    Object.assign(st, liftsOf(st, s, ctx));
    if (st.liftPrice > 0) st.hitBefore = st.hit;
    if (st.liftFan > 0) port.emit("show:fan", st.liftFan);
    if (st.liftPrice > 0) port.emit("show:price", st.liftPrice);
  },
  loud: ({ s, n }) => {
    const st = peek(s);
    return st === undefined ? n : n + st.liftFan + st.liftPrice;
  },
  // 2026-12-22: a card that makes a noise only by the Loud Running Commentary adds has frightened nothing by it. That Loud
  // is the trophy's price, and it drew the cards it was the price of (Wait For It, Quiet, drew one every time).
  afterNoise: ({ s, ctx, loud }) => {
    const st = peek(s);
    if (st === undefined || st.liftPrice === 0) return;
    const own = loud - st.liftPrice;
    if (own <= 0 || (own === 1 && ctx.r.indoor)) st.hit = st.hitBefore === true;
  },
  // Each hit of a card that hits more than once counts as a card aimed at its thing, so On Camera pays for each.
  again: ({ s, th }) => {
    const st = peek(s);
    if (st !== undefined) st.paid = st.paid.filter((u) => u !== th.uid);
  },
  frightened: ({ s, port, ctx, kit, th, n }) => {
    if (n <= 0) return;
    const st = peek(s);
    if (st === undefined) return;
    const cam = st.paid.includes(th.uid) ? 0 : (st.cam[key(th.uid)] ?? 0);
    // Only On Camera pays here, and only Running Commentary reads whether the card frightened: the port's card is read
    // where one of them needs it.
    if (cam <= 0 && (!ctx.r.commentary || st.hit)) return;
    if (port.card() === null) return;
    st.hit = true;
    if (cam <= 0) return;
    st.paid.push(th.uid);
    kit.addHype(cam, "show:camera", th.uid);
  },
  played: ({ s, port, ctx, kit }) => {
    const st = peek(s);
    if (st === undefined) return;
    if (ctx.r.commentary && st.hit && s.hype > st.before) {
      port.emit("show:drew", COMMENTARY.draw);
      kit.draw(COMMENTARY.draw);
    }
    nextCard(st, s);
  },
  // A thing a door shut in is out of the fight, and its On Camera with it.
  door: ({ s, port }) => {
    const st = peek(s);
    if (st === undefined) return;
    const on = new Set(port.things().map((th) => key(th.uid)));
    for (const k of Object.keys(st.cam)) if (!on.has(k)) delete st.cam[k];
  },
};

// ---- the count on the screen (LN172, LN174, LN229; the fixer's F1) ----------------------------------------------------

const whole = (n: number): number => Math.max(0, Math.round(n));

function counts(): readonly CountDef[] {
  return [
    {
      id: "onCamera",
      name: "On Camera",
      on: "foe",
      // Every thing on the board, 0 where it has none, as Special Guest reads: the sim sets and compares a count on each
      // foe only on the foes its read names (sim counts.ts `withCount`, share.ts `riseOf`), so read where it stood above
      // 0 alone, no probe could raise it, and content.counts-explained found no card that makes it (A3 r1's integrator).
      read: (es, s) => {
        const st = peek(s as unknown as CageState);
        const out: Record<number, number> = {};
        for (const e of es.enc.enemies) out[e.uid] = st?.cam[key(e.uid)] ?? 0;
        return out;
      },
      set: (es, s, n, foe) => {
        const st = stateOf(s as unknown as CageState);
        for (const e of es.enc.enemies) {
          if (foe !== undefined && e.uid !== foe) continue;
          if (whole(n) > 0) st.cam[key(e.uid)] = whole(n);
          else delete st.cam[key(e.uid)];
        }
      },
      // The fixer's F1 sentence.
      // A3 r2 (TT-7): its makers named from the pack.
      says: `${makersOf(["onCamera", "onCameraLoose"], { one: "puts", many: "put" })} it On Camera. Every card that reaches it gives me Hype, one for each, and my cards that read Hype turn it into Fright or Block.`,
      // Raised by Thumbnail Face and Like and Subscribe; it goes only with the thing, into a cell. Taken away, the cards
      // that reach it give no Hype (Hype, another count, moves). A3 r1 fixer: it claimed a foe's health as well, through
      // the reader played after, and taken away on 284 steps it never did; what it does is Hype's. A3 r2: Thumbnail Face
      // reads Hype now, so a deck of On Camera's makers lands its Hype as Fright, and play shows it (7 fights of 55,
      // its move most seen past the Hype itself): it claims that again. The referee's G3: Thumbnail Face reads Hype as
      // Block (as Fright it held The Unboxing's act), so its deck still shows the Hype, and the move play shows most past
      // the Hype is Block (content.counts-explained in the lane: 46 fights of 55, Block in 13, a foe's health in none).
      // A4 r2 (content.counts-explained, LN172): read on both players' runs (24, the first-time player's beside the
      // greedy's), the move play shows most past the Hype is a foe's health (49 steps in 13 fights; Block 32 in 28), as
      // the sentence's "into Fright" says: it claims both, as the sentence says both.
      claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "count", when: "card" }, { move: "hurts", when: "card" }, { move: "guards", when: "card" }] },
      mechanic: "the show",
    },
  ];
}

// ---- Running Commentary ----------------------------------------------------------------------------------------------

/** Of the pool's cards that give Hype, those that frighten by themselves: 12 of 16, all but the Quiet ones. */
const FRIGHTENS = 0.75;

/**
 * Its words from its numbers (TT-0.3), and its worth a fight: a card drawn for each card a fight that gives Hype and
 * frightens by itself (a Show deck's Hype cards a turn, in the half of decks that hold them, over a fight's three turns),
 * and each Hype card's 2 more Loud on what is loose, less the panic it puts on the cage.
 */
const commentary: TrophyRule = {
  text: () =>
    `${plainSaid("commentary")} Each card that gives Hype and frightens a thing draws you ${COMMENTARY.draw === 1 ? "a card" : `${COMMENTARY.draw} cards`}. Price: cards that give Hype are Loud ${COMMENTARY.loud} more.`,
  worth: (_game: Game) => {
    const cards = F.givers * F.turns * F.reader;
    return cards * (COMMENTARY.draw * FRIGHTENS * F.card * FOE_HP + COMMENTARY.loud * (FOE_HP * F.loose - BAR * F.caged));
  },
};

// ---- the family ------------------------------------------------------------------------------------------------------

const GROWS: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  stream: "On Camera things",
  hypeByNoise: "the big noise this turn",
  hypeByLoose: "loose things",
  hypeByCamera: "On Camera things",
  hypeByPush: "the push in the cage",
  hypeBlock: "Hype you gain",
  hypeLoud: "Hype a card gives",
  premiere: "your Hype",
  blockByHype: "your Hype",
};

export const show: Family = {
  id: "show",
  part: "P-show",
  words: POOL_WORDS.show,
  fresh,
  apply,
  text,
  worth,
  now,
  grows: GROWS,
  line,
  counts,
  value,
  at,
  trophies: { commentary },
  shown: (s, _ctx, say) => {
    const st = peek(s);
    if (st === undefined) return { fight: [], turn: [] };
    const down = (ev: PoolCardEv, n = 0): string[] => (n > 0 ? [say(ev, n)] : []);
    // Each Front Row down is its own line: as much Block, and the more of its better faces.
    const front = Array.from({ length: st.front }, (_, i) => say("hypeBlock", i === 0 ? (st.frontMore ?? 0) : 0));
    return { fight: [...down("hypeTurn", st.turn), ...down("stream", st.stream), ...front, ...down("hypeMore", st.more), ...down("hypeLoud", st.fan)], turn: [] };
  },
  // What a point of Hype is worth to a word that reads it (value.ts `hypeRate`): Premiere Night's Fright on one thing,
  // Thumbnail Face's Block.
  hypeWorth: (ev, n) => (ev === "premiere" ? n * FOE_HP : ev === "blockByHype" ? n * BLOCK : 0),
  // On Camera, for Never Seen This Before's and Prop Box's list (TT-0.4).
  marks: { names: ["On Camera"], on: (s, th) => (onCameraOf(s, th.uid) > 0 ? ["On Camera"] : []) },
};
