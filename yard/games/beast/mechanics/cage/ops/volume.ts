// The Volume family (synthesis 5.5, 9.9, 12.2; A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-5-p-volume.md): the
// pool's `volume` words (types.ts `POOL_WORDS.volume`), each with its act, its words, its worth and what it grows with.
// Make Some Noise!'s and Louder!'s copies (B2, B3) and Party Popper (B8) are the probe's words, P-rules' in rules.ts.
//
// - `mosh n` (Shake It Off): the cage is calmed, and every loose thing takes n percent of the panic taken off as Fright. What
//   that Fright runs in comes in after it, as it is. A converter: it spends what it reads, the panic loud cards put on
//   the cage.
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
// - `saves n` (Hold It In, 2026-12-24): while he holds its card every other card he plays is quiet, and it saves up the Loud
//   each would have had, every lift in it. Its own Loud is what it has saved. A copy counts for itself. n 1 (its better face): the cage
//   does not hear it when it comes out.
//   On a turn he plays one, no other keeps anything quiet or saves, so what comes out is never saved up again.
//
// - `catcher n` (Stage Dive, 2026-12-24): with nobody in the cage as the card is played he loses n health, which Block does not
//   stop. Whoever sleeps in there or never leaves catches him too. Refused where it would cost the last of his health.
//
// The family keeps no count on a fight's screen: the turn's Loud and the panic its readers read are the cage's own counts
// (counts.ts). Its state is plain JSON (`VolumeState`).

import type { CountDef, EncSim } from "../../../../../packages/core/src/index.ts";
import { faceOf } from "../../../../../packages/core/src/index.ts";
import type { CageState, PoolCardEv, RuleCtx, ScalesCount } from "../../types.ts";
import { CAGE, POOL_WORDS, key } from "../../types.ts";
import { asleepIn } from "../deals.ts";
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
  /** The Loud each Hold It In in his hand has saved up, by uid; one that is not here has saved none. */
  saved?: Record<string, number>;
  /** Those of them the card being played has brought to his hand: they do not hush it, for its horn said its Loud as he lifted it. */
  came?: number[];
  /** He has played a Hold It In this turn. Until his next turn the others in his hand hush nothing and save nothing. */
  out?: true;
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

/**
 * The cards in his hand that hush this one and save up its Loud: every Hold It In, but one this card brought. None hushes
 * another, nor any card on the turn one was played. As asked, 2026-12-24: what comes out makes no noise that is saved a
 * second time (two copies doubled it, and Encore's better face said it again for the other to save).
 */
function hushers(s: CageState, ctx: RuleCtx, card: number): readonly number[] {
  const saving = ctx.saving ?? [];
  if (peek(s)?.out === true || saving.includes(card)) return [];
  return saving.filter((uid) => peek(s)?.came?.includes(uid) !== true);
}

/** Whether a Hold It In in his hand would save up this card's Loud. */
export const isSavedUp = (s: CageState, ctx: RuleCtx, card: { readonly uid: number } | null): boolean => card !== null && hushers(s, ctx, card.uid).length > 0;

/** What each Hold It In in his hand has saved up. */
const savedBy = (s: CageState, card: number): number => peek(s)?.saved?.[key(card)] ?? 0;

/**
 * A card has come to his hand, by the card being played (`by`) or with none. A Hold It In starts at none each time: what it had
 * saved never lands twice by a card that brings it back.
 */
export function cameToHand(s: CageState, ctx: RuleCtx, card: number, by: number | null): void {
  if (ctx.saving?.includes(card) !== true) return;
  const v = vol(s);
  delete v.saved?.[key(card)];
  if (by !== null) v.came = [...(v.came ?? []), card];
}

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

/** Wall of Sound's bars. Regression (2026-12-27): "a bar for each Loud" could count the loud cards. */
const asItsLoud = (n: number): string => `${n === 1 ? "" : n === 2 ? "twice " : `${n} times `}as many bars as its Loud`;

/** How many are in the cage to catch him: whoever ran in, whoever stays in there, and those asleep (deals.ts). */
const caughtBy = (s: CageState): number => s.inCage.length + asleepIn(s);

// ---- the acts --------------------------------------------------------------------------------------------------------

function apply(ev: PoolCardEv, w: WordAct): void {
  switch (ev) {
    case "mosh":
      if (w.s.inCage.length === 0) return w.kit.idle("emptyCage");
      w.kit.frightenLoose(pct(w.kit.calm(), w.n));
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
    case "saves": {
      const card = w.port.card();
      if (card === null) return;
      w.s.loudMore = (w.s.loudMore ?? 0) + savedBy(w.s, card.uid);
      delete peek(w.s)?.saved?.[key(card.uid)];
      vol(w.s).out = true;
      if (w.n > 0) w.s.unheard = true;
      return;
    }
    case "catcher":
      if (caughtBy(w.s) > 0) return;
      w.port.emit("volume:dropped", w.n);
      w.port.hurt(w.n);
      return;
    default:
      throw new Error(`the Volume has no word ${String(ev)}`);
  }
}

/** What each of its words that counts something would give now, as `apply` reads it (ops/family.ts `Family.now`). */
function now(ev: PoolCardEv, n: number, { fight }: WordNow): number | null {
  return fight !== null && ev === "mosh" ? pct(panicIn(fight.s), n) : null;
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
    delete v.came;
    delete v.out;
  },
  // Turn It Up's lift names itself where it changes a card's Loud (T5 r7, looker-screen S3), before the noise lands.
  // Regression (2026-12-24): it did so for a card Quiet on Set! kept quiet.
  lifted: ({ s, port }) => {
    const up = peek(s)?.loudUp ?? 0;
    if (up > 0) port.emit("volume:lifted", up);
  },
  loud: ({ s, n }) => n + (peek(s)?.loudUp ?? 0),
  hush: ({ s, ctx, card, n }) => (card !== null && hushers(s, ctx, card.uid).length > 0 ? 0 : n),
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
  played: ({ s, port, ctx, kit, card, hushed }) => {
    for (const uid of card === null || hushed <= 0 ? [] : hushers(s, ctx, card.uid)) {
      (vol(s).saved ??= {})[key(uid)] = savedBy(s, uid) + hushed;
      port.emit("volume:saved", hushed);
    }
    const v = peek(s);
    if (v === undefined) return;
    delete v.came;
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
    case "stack":
      return `this fight, each Loud of ${said.bigLoud} or more puts up ${k === 150 ? "1½ times the" : timesOf(k, "as many")} bars`;
    case "loudUp":
      // Exact wording asked for, 2026-12-24.
      return `this turn, every card after this one gets Loud +${num}, quiet ones too`;
    case "wall":
      // Regression (a player, 2026-12-28): "your noise" was read as all of the turn's, and after Loud 7 it put up no bars.
      return `this turn, your noise after this card stays out of the cage and puts up ${asItsLoud(k)}`;
    case "calmAfter":
      // No "everything in it falls back to its nerve" here: what the card pays follows, and `panic`'s tip says it.
      return "after its noise, calm the cage";
    // The face's last sentence, its Loud's (words.ts `clausesOf`).
    case "loudAsTop":
      // 2026-12-24: "as loud as your loudest card this turn" promised what Hold It In lets out, which is printed on no card.
      return `Loud ${num}, or the highest Loud printed on a card you played this turn`;
    case "catcher":
      return `with nobody in the cage to catch you, lose ${num} health`;
    // What it has saved is its Loud, its last sentence (words.ts `clausesOf`).
    case "saves":
      // Exact wording asked for, 2026-12-24, both faces.
      return `while held, other cards are quiet and it saves up their Loud${k > 0 ? ". The cage doesn't hear it" : ""}`;
    default:
      return ev;
  }
}

function line(ev: string, n: number): string | null {
  switch (ev) {
    case "volume:loudUp":
      return `This turn, every card after this one gets Loud +${n}, quiet ones too.`;
    case "volume:lifted":
      return `Turn It Up: this card is Loud ${n} more.`;
    case "volume:wall":
      return `This turn, your noise from here on stays out of the cage and puts up ${asItsLoud(n)}.`;
    case "volume:walled":
      return "Wall of Sound turns the noise into bars.";
    case "volume:stack":
      return "Speaker Stack turns the noise into bars.";
    case "volume:dropped":
      return "Nobody is in the cage to catch you.";
    case "volume:saved":
      return `Hold It In saves up Loud ${n}.`;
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
/** The Loud a Hold It In saves up while it is held: the starter's deck has 6 in all, one built for noise two or three times that. */
const SAVES = 6;

function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  switch (ev) {
    // The panic the card takes off, at a bar a point for the calm, and as Fright on what is loose.
    case "mosh":
      return BAR * k.panic + fright((k.panic * n) / 100) * LOOSE;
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
    // Half the turns somebody is in there already, or a small one can go in first.
    case "catcher":
      return -n * Math.max(0, 1 - k.caged) * 0.5;
    // Noise he had anyway, all of it at once on a turn he picks, and with the cage as he likes it; the better face's puts no panic there.
    case "saves":
      return SAVES * (FOE_HP * LOOSE - (n > 0 ? 0 : BAR * k.caged));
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

/**
 * Speaker Stack down, while anything is loose and the deck still makes a big card; and the Loud he has saved up in his hand, on
 * what is loose and no further than its nerve, less a share for the turn it waits. Turn It Up's lift dies with the turn.
 */
function value(es: EncSim, s: CageState, ctx: RuleCtx): number {
  const loose = es.enc.enemies.filter((e) => !s.inCage.includes(e.uid));
  if (loose.length === 0) return 0;
  const saved = (ctx.saving ?? []).reduce((n, uid) => n + savedBy(s, uid), 0);
  const kept = loose.reduce((n, e) => n + FOE_HP * Math.min(saved, e.hp), 0) * WAITS;
  const stack = peek(s)?.stack ?? 0;
  return kept + (stack > 0 && deckMakesBig(es, ctx.t.bigLoud) ? (BAR * BIG_LOUD_A_FIGHT * stack) / 100 : 0);
}
/** What a point of Loud saved up is worth now of one that lands. */
const WAITS = 0.75;

const grows: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  mosh: "panic in the cage",
  stack: "loud cards of 3 or more",
  wall: "this turn's Loud",
  loudAsTop: "the loudest card this turn",
  saves: "the Loud of your other cards",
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
  refuse: (ev, { s, port, n }) => (ev === "catcher" && caughtBy(s) === 0 && port.health() <= n ? "nobody is in the cage to catch you, and the fall would cost the last of your health" : null),
  counts: (): readonly CountDef[] => [],
  value,
  at,
  trophies: {},
  shown: (s, _ctx, say) => {
    const v = s.fam?.volume;
    return { fight: v !== undefined && v.stack > 0 ? [say("stack", v.stack)] : [], turn: [...(v !== undefined && v.loudUp > 0 ? [say("loudUp", v.loudUp)] : []), ...(v?.wall === undefined ? [] : [say("wall", v.wall)])] };
  },
};
