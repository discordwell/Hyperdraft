// The Volume family (synthesis 5.5, 9.9, 12.2; A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-5-p-volume.md): the
// pool's `volume` words (types.ts `POOL_WORDS.volume`), each with its act, its words, its worth and what it grows with.
// Make Some Noise!'s and Louder!'s copies (B2, B3) and Party Popper (B8) are the probe's words, P-rules' in rules.ts.
//
// - `mosh n` (Shake It Off): the cage is calmed, and every loose thing takes n percent of the panic taken off as Fright. What
//   that Fright runs in comes in after it, as it is. A converter: it spends what it reads, the panic loud cards put on
//   the cage.
// - `aimByNoise n` (Stage Dive, aimed): frighten its thing n for each Loud this turn (`CageState.noise`).
// - `stack n` (Speaker Stack, a power): for the rest of the fight, every card of Loud 3 or more puts up n percent
//   of its Loud, as it landed, as bars. Copies add their percent (the fixer's F4).
// - `loudUp n` (Turn It Up): every card played after it this turn is Loud n more, quiet cards too. Its own Loud is not lifted: the lift is armed by its word and starts once its card's Loud step is done.
// - `loudAsTop n` (Encore's better face, 2026-12-22): the card is n times as loud as the highest Loud number printed on a card he has
//   played this turn (`CageState.loudest`), and at least its own printed one. As printed, so one Encore never reads what
//   another read.
// - `calmAfter` (Mic Drop): the card's Fright and its noise land, the cage's too (promise 2), what they
//   frighten runs in, and then the cage is calmed, so the cage the card leaves holds no panic.
// - `wall n` (Wall of Sound, 2026-12-24): for the rest of this turn nothing in the cage hears the noise of his cards
//   (this-turn.ts `hearsCards`) and none of that noise goes past a nerve, so no push has any of it, and each card's noise
//   puts up n bars for each Loud on it. Copies add their bars.
//
// The family keeps no count on a fight's screen: the turn's Loud and the panic its readers read are the cage's own counts
// (counts.ts). Its state is plain JSON (`VolumeState`).

import type { CountDef, EncSim } from "../../../../../packages/core/src/index.ts";
import { faceOf } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, RuleCtx, ScalesCount } from "../../types.ts";
import { CAGE, POOL_WORDS } from "../../types.ts";
import { CAGE_TUNING } from "../tuning.ts";
import { BAR, FOE_HP } from "../value.ts";
import type { CardFight } from "../value.ts";
import { panicIn } from "../rules.ts";
import type { Said, Who } from "../words.ts";
import type { Family, Points, Quantity, WordAct, WordNow } from "./family.ts";
import { famOf } from "./index.ts";

/** The family's fight state (`CageState.fam.volume`). */
export type VolumeState = {
  /** Speaker Stack's percent down for the fight, every copy's added (F4); 0 with none down. */
  stack: number;
  /** Turn It Up's Loud more on every card played this turn from here; 0 at each turn's start. */
  loudUp: number;
  /** Turn It Up's Loud armed by the card being played, which lifts the cards after it once that card's Loud step is done. */
  armed: number;
  /** `calmAfter`'s calms waiting for their card's Loud step to end. */
  calm: number;
  /** The bars each Loud puts up this turn, every Wall of Sound's added; absent with none played. */
  wall?: number;
};

const fresh = (): VolumeState => ({ stack: 0, loudUp: 0, armed: 0, calm: 0 });

/** The family's state, made where the fight has none: for an act that writes it. */
const vol = (s: CageState): VolumeState => famOf(s, "volume");
/**
 * The family's state where the fight has one, written nowhere: for a point that only reads it. A fold or a dry play
 * that made the state would change a copy of the cage that nothing else changed (index.ts `spentForNothing`).
 */
const peek = (s: CageState): VolumeState | undefined => s.fam?.volume;

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

/** A share in percent as a person says it before a noun: "the panic in the cage", "1½ times that many". */
function timesOf(n: number, noun: string): string {
  switch (n) {
    case 50:
      return `half ${noun}`;
    case 100:
      return noun;
    case 150:
      return `1½ times ${noun}`;
    case 200:
      return `twice ${noun}`;
    default:
      return `${n}% of ${noun}`;
  }
}

// ---- the acts --------------------------------------------------------------------------------------------------------

function apply(ev: PoolCardEv, w: WordAct): void {
  switch (ev) {
    case "mosh":
      if (w.s.inCage.length === 0) return w.kit.idle("emptyCage");
      w.kit.frightenLoose(pct(w.kit.calm(), w.n));
      return;
    case "aimByNoise":
      if (w.aim === undefined) return;
      // A reader that reads nothing says so (T5 r8, looker-first-timer F3).
      if (w.s.noise === 0) w.port.emit("volume:noNoise", 0);
      w.kit.frighten(w.aim.uid, w.n * w.s.noise);
      return;
    case "stack":
      vol(w.s).stack += w.n;
      w.port.emit("power", w.n);
      return;
    case "loudUp":
      vol(w.s).armed += w.n;
      w.port.emit("volume:loudUp", w.n);
      return;
    case "calmAfter":
      vol(w.s).calm += 1;
      return;
    case "wall":
      vol(w.s).wall = (vol(w.s).wall ?? 0) + w.n;
      w.port.emit("volume:wall", vol(w.s).wall!);
      return;
    case "loudAsTop":
      w.s.loudAs = Math.max(w.s.loudAs ?? 0, w.n * (w.s.loudest ?? 0));
      return;
    default:
      throw new Error(`the Volume has no word ${String(ev)}`);
  }
}

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  if (fight === null) return null;
  return ev === "aimByNoise" ? n * fight.s.noise : ev === "mosh" ? pct(panicIn(fight.s), n) : null;
}

// ---- the points --------------------------------------------------------------------------------------------------------

const at: Points = {
  turnStart: ({ s }) => {
    const v = peek(s);
    if (v === undefined) return;
    v.loudUp = 0;
    v.armed = 0;
    v.calm = 0;
    delete v.wall;
  },
  // Turn It Up's lift names itself where it changes a card's Loud (T5 r7, looker-screen S3), before the noise lands.
  // Regression (2026-12-24): it did so for a card Quiet on Set! kept quiet.
  lifted: ({ s, port }) => {
    const up = peek(s)?.loudUp ?? 0;
    if (up > 0) port.emit("volume:lifted", up);
  },
  loud: ({ s, n }) => n + (peek(s)?.loudUp ?? 0),
  // What a card's own Fright breaks runs in with that Fright's panic, and none of the card's noise.
  noisePanic: ({ s, rough }) => ((peek(s)?.wall ?? 0) > 0 ? 0 : rough),
  afterNoise: ({ s, port, kit, loud, landed, big }) => {
    const { stack = 0, wall = 0 } = peek(s) ?? {};
    if (wall > 0) {
      port.emit("volume:walled", wall * loud);
      kit.addBars(wall * loud);
    }
    if (!big || stack <= 0) return;
    const bars = pct(landed, stack);
    if (bars <= 0) return;
    port.emit("volume:stack", bars);
    kit.addBars(bars);
  },
  played: ({ s, kit }) => {
    const v = peek(s);
    if (v === undefined) return;
    if (v.armed > 0) {
      v.loudUp += v.armed;
      v.armed = 0;
    }
    if (v.calm > 0) {
      v.calm = 0;
      kit.calm();
    }
  },
};

// ---- the words -----------------------------------------------------------------------------------------------------

function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  switch (ev) {
    case "mosh":
      return `calm the cage. Frighten every loose thing by ${timesOf(k, "the push calmed")}`;
    case "aimByNoise":
      return `frighten ${who} ${num} for each Loud this turn`;
    case "stack":
      return `this fight, each Loud of ${said.bigLoud} or more puts up ${k === 150 ? "1½ times the" : timesOf(k, "as many")} bars`;
    case "loudUp":
      // Exact wording asked for, 2026-12-24.
      return `this turn, every card after this one gets Loud +${num}, quiet ones too`;
    case "wall":
      return `this turn, your noise stays out of the cage and puts up ${k === 1 ? "a bar" : q((m) => (m === 1 ? "bar" : "bars"))} for each Loud`;
    case "calmAfter":
      // No "everything in it falls back to its nerve" here: what the card pays follows, and `panic`'s tip says it.
      return "after its noise, calm the cage";
    // The face's last sentence, its Loud's (words.ts `clausesOf`).
    case "loudAsTop":
      return `Loud ${num}, or as loud as your loudest card this turn`;
    default:
      return ev;
  }
}

function line(ev: string, n: number): string | null {
  switch (ev) {
    case "volume:noNoise":
      return "You have made no noise this turn yet.";
    case "volume:loudUp":
      return `This turn, every card after this one gets Loud +${n}, quiet ones too.`;
    case "volume:lifted":
      return `Turn It Up: this card is Loud ${n} more.`;
    case "volume:wall":
      return `This turn, your noise stays out of the cage and puts up ${n === 1 ? "a bar" : `${n} bars`} for each Loud.`;
    case "volume:walled":
      return "Wall of Sound turns the noise into bars.";
    case "volume:stack":
      return "Speaker Stack turns the noise into bars.";
    default:
      return null;
  }
}

// ---- the worth -------------------------------------------------------------------------------------------------------

/**
 * The fight a card meets, as value.ts's `A_FIGHT` sizes it (its numbers repeated here, the file not exporting them):
 * things loose when a card lands, and the cards of a hand of five played after one card, half of the other four.
 */
const LOOSE = 1.5;
const CARDS_AFTER = 2;
/** The Loud Encore's better face finds over its own. */
const LOUDER_BY = 1.5;
/**
 * The Loud of the big cards a fight lands once Speaker Stack is down, in a deck built for loud cards: two at the
 * big line. A deck with none gets nothing from it (`value`), as Make Some Noise! is priced.
 */
const BIG_LOUD_A_FIGHT = 2 * CAGE_TUNING.bigLoud;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  switch (ev) {
    // The panic the card takes off, at a bar a point for the calm, and as Fright on what is loose.
    case "mosh":
      return BAR * k.panic + fright((k.panic * n) / 100) * LOOSE;
    case "aimByNoise":
      return fright(n * k.noise);
    case "stack":
      return (BAR * BIG_LOUD_A_FIGHT * n) / 100;
    // n more Loud on each card after it, on what is loose, less the panic it puts on the cage (value.ts prices `loud` so).
    case "loudUp":
      return CARDS_AFTER * n * (FOE_HP * LOOSE - BAR * k.caged);
    // The Loud of the cards after it, as bars, and off the cage.
    case "wall":
      return BAR * (Math.min(n * k.loudAfter, 2 * k.push) + k.loudAfter * k.caged);
    // The panic in the cage as it lands, and what its own noise and Fright put there (value.ts `panicMet`), taken off.
    case "calmAfter":
      return BAR * k.panic;
    // A deck built for loud cards plays a big one first in half its hands, a Scream in the Dark as often as a smaller
    // one: about a point and a half of Loud over its own.
    case "loudAsTop":
      return n * LOUDER_BY * (FOE_HP * LOOSE - BAR * k.caged);
    default:
      return 0;
  }
}

/** Whether a card of the fight's deck still to play is big as printed, or lifts the cards after it (Turn It Up). */
function deckMakesBig(es: EncSim, bigLoud: number): boolean {
  const p = es.enc.piles;
  return [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard].some((uid) =>
    (faceOf(es.game, es.run, uid)?.effect ?? []).some((o) => o.op === "mech" && o.id === CAGE && ((o.ev === "loud" && typeof o.n === "number" && o.n >= bigLoud) || o.ev === "loudUp")),
  );
}

/** Speaker Stack down, while anything is loose and the deck still makes a big card; Turn It Up's lift dies with the turn. */
function value(es: EncSim, s: CageState, ctx: RuleCtx): number {
  const stack = peek(s)?.stack ?? 0;
  if (stack <= 0) return 0;
  if (!es.enc.enemies.some((e) => !s.inCage.includes(e.uid))) return 0;
  return deckMakesBig(es, ctx.t.bigLoud) ? (BAR * BIG_LOUD_A_FIGHT * stack) / 100 : 0;
}

const grows: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  mosh: "panic in the cage",
  aimByNoise: "this turn's Loud",
  stack: "loud cards of 3 or more",
  wall: "this turn's Loud",
  loudAsTop: "the loudest card this turn",
};

export const volume: Family = {
  id: "volume",
  part: "P-volume",
  words: POOL_WORDS.volume,
  fresh,
  apply,
  text,
  worth,
  now,
  grows,
  // Shake It Off's calm, and then its floor of Fright with what the calm adds to it.
  joins: (ev, k, _q, last) => (ev === "mosh" && last.ev === "scareLoose" ? `calm the cage. ${last.text.charAt(0).toUpperCase()}${last.text.slice(1)}, plus ${timesOf(k, "the push calmed")}` : null),
  line,
  counts: (): readonly CountDef[] => [],
  value,
  at,
  trophies: {},
  shown: (s, _ctx, say) => {
    const v = s.fam?.volume;
    return { fight: v !== undefined && v.stack > 0 ? [say("stack", v.stack)] : [], turn: [...(v !== undefined && v.loudUp > 0 ? [say("loudUp", v.loudUp)] : []), ...(v?.wall === undefined ? [] : [say("wall", v.wall)])] };
  },
};
