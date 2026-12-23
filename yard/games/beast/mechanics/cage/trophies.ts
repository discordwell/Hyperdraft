// The trophies on the cage's shared counts (A3 r1, P-trophies, 2026-12-17; the run's results/A3/r1/p0/synthesis.md
// section 6, results/A3/r1/p1/contract.md): the rule, the words and the worth of each new trophy that acts on the
// counts every deck shares (bars, doors, the big noise, bursts, Block, the hand, Hype as a count, the block's cells),
// at the points of ops/family.ts. Each acts on the numbers content/relics.ts `TROPHY_NUMBERS` gives it, and its words
// are rendered from the same numbers (TT-0.3), so what a trophy says is what it does.
//
// - A fight's start, with its first turn: Old Boombox's big noise, Toolbox's bars, The Tally Wall's bars and Studio
//   Audience's Hype (these two read the block as the fight begins: the `init` point is given it).
// - Every turn's start, after the cage's own: Echo Chamber lands the share of the turn before's big noise it carried;
//   Teleprompter draws for the Hype he holds. The cage's turn start runs before the turn's deal (core `startPlayerTurn`),
//   so his hand is those cards and the five.
// - A card's noise: The Padded Cage's Block and Whistle's bars on a card of the big noise's size; Second Camera's price,
//   an aimed card's Loud more.
// - A card aimed: Prop Box's Fright for each status and mark on the thing, The Seeker's Lamp's Fright (and its price,
//   the push of a thing aimed at this fight).
// - A run-in: Foam Finger's Hype, Night-Vision Camera's bars. A turn's end: Hard Hat's Block for the bars
//   up. A door: Folding Chairs' bars for each head, and Turnstile's cards for a door in the middle of a turn. A burst:
//   Catch and Release's Hype for each thing let out. A calm: Laugh Track's Hype. A held door: Late Checkout's price and
//   its Block.
// - Hype as he gains it: Double or Nothing's twice, once he has enough. Hype as a card reads it: Second Camera's twice.
//   The heads in the cage as a card counts them: Clicker's more.
//
// Snack Bag, Clipboard, Sticky Note and Reading Glasses act through core's passives (content/relics.ts
// `TROPHY_PASSIVES`): this family words them from those passives and states no worth for them, for the run policy weighs
// a relic's passives itself (packages/sim/src/policy.ts `relicFeatures`).
//
// A trophy that changes a number names itself where it changes it (T5 r7, looker-screen S3), as Ring Light and Poker Chip
// do: its own event, "trophies:<key>", told by `line`. Value.ts loads this file through the registry, so what this file
// takes from it is read inside functions, never as the file loads.

import type { EncSim, Game, Json, Passives } from "../../../../packages/core/src/index.ts";
import { andList, faceOf, wordsOf } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import { NOISE_CARRIERS, PLAIN, TROPHIES, TROPHY_NUMBERS, TROPHY_PASSIVES, carryBpsOf } from "../../content/relics.ts";
import type { CageState, RuleCtx, TrophyKey } from "../types.ts";
import { cageOps } from "./data.ts";
import { statusesOn } from "./rules.ts";
import type { Family, Points, TrophyRule } from "./ops/family.ts";
import { caughtInRun } from "./ops/build.ts";
import { creepOf } from "./ops/dread.ts";
import { famOf } from "./ops/index.ts";
import { plainSaid } from "./plain.ts";
import { cageTuning } from "./tuning.ts";
import { BAR, BLOCK, FOE_HP } from "./value.ts";

/** What the cage's trophies keep in a fight (`CageState.fam.trophies`). */
export type TrophyState = {
  /** Echo Chamber and Feedback Loop: the big noise the turn before carried into this one, landed as this turn starts. */
  carry: number;
  /** The Seeker's Lamp's price: the things a card was aimed at this fight, by uid. */
  aimed: number[];
  /** The Tally Wall's Block and Studio Audience's Hype, read off the block as the fight begins and paid with its first turn. */
  start: { block: number; hype: number };
  /** Studio Audience's Block, read and paid with its Hype. */
  seats?: number;
  /** Foam Finger: things that ran into the cage this turn. */
  ran?: number;
};

const fresh = (): TrophyState => ({ carry: 0, aimed: [], start: { block: 0, hype: 0 }, ran: 0 });

/** The family's state, made where the fight has none: for a point that writes it. */
const own = (s: CageState): TrophyState => famOf(s, "trophies");
/** The family's state where the fight has one, written nowhere: for a fold, which changes nothing (index.ts `spentForNothing`). */
const peek = (s: CageState): TrophyState | undefined => s.fam?.trophies;

const N = TROPHY_NUMBERS;
const BPS = 10000;
const share = (x: number, bps: number): number => Math.floor((x * bps) / BPS);

// ---- words ------------------------------------------------------------------------------------------------------------

const barsWord = (n: number): string => (n === 1 ? "1 bar" : `${n} bars`);
const cardsWord = (n: number): string => (n === 1 ? "a card" : `${n} cards`);
/** A share of a whole as the cage says it (synthesis 10: a quarter, a third, half, three quarters). */
function shareWord(bps: number): string {
  if (bps === 2500) return "a quarter of";
  if (bps === 5000) return "half";
  if (bps === 7500) return "three quarters of";
  return `${bps / 100}% of`;
}
const capital = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
const timesSaid = (n: number): string => (n === 2 ? "twice" : `${n} times`);

/** A trophy's passives as the game holds them (core acts them), or as content/relics.ts writes them. */
function passivesOf(game: Game, k: TrophyKey): Passives {
  return game.content.relics[trophyId(k)]?.passives ?? TROPHY_PASSIVES[k]!;
}
/** The number a trophy's trigger heals or draws, read off its passives. */
function triggerAmount(game: Game, k: TrophyKey, op: "heal" | "draw"): number {
  for (const t of passivesOf(game, k).triggers)
    for (const o of t.effect) {
      if (o.op === "heal" && op === "heal" && typeof o.amount === "number") return o.amount;
      if (o.op === "draw" && op === "draw" && typeof o.n === "number") return o.n;
    }
  throw new Error(`${TROPHIES[k].name}'s passives hold no ${op} of a number`);
}

// ---- worth ------------------------------------------------------------------------------------------------------------

/**
 * The fight the worths are sized on: value.ts's (`A_FIGHT`, the probe's ordinary room at the gate's readings) where it
 * names a number, and the rules' and the starter's for the rest. Each worth is health a fight, the leaf's unit, and
 * never a win rate's.
 */
const FIGHT = {
  /** value.ts `A_FIGHT`: turns a fight lasts, things loose as a card lands, doors, holds, the bars short at a hold, bursts. */
  turns: 3,
  loose: 1.5,
  doors: 2,
  holds: 0.5,
  short: 3,
  bursts: 0.3,
  /** value.ts `A_FIGHT`: a thing's hit, the starter's Surprise! that a drawn card stands for, a hand's share of the deck, decks that hold a reader, the Show's best reader a Hype. */
  hit: 5,
  card: 5,
  drawn: 0.5,
  reader: 0.5,
  perHype: 3,
  /** Things that run in a fight: the fight's two doors at 1.35 heads, and a burst's let back in. */
  runIns: 2.5,
  /** Heads a door shuts on: one, and two at value.ts's share of doors of two or more (0.35). */
  heads: 1.35,
  /** Things a burst lets out. */
  out: 1.5,
  /** Cards aimed a fight: the starter's four Surprise! in a hand of half its ten, over three turns. */
  aimed: 6,
  /** Prop Box's statuses and marks on an aimed card's thing, on average: Cornered after a burst, a prize, a mask. */
  marked: 0.3,
  /** Calms a fight with something in the cage (the starter's two Duck), and the panic each takes off: half of 4 (LN743). */
  calms: 1,
  panic: 2,
  /** Doors shut in the middle of a turn a fight (Slam the Door, A Hundred Days). */
  midDoors: 0.3,
  /** Cards of the big noise's size a fight, in a deck that drafts them; the best noise reader's Fright a point on each loose thing (Air Horn). */
  big: 1,
  perNoise: 3,
  /** A Volume turn's big noise; the Hype a Show deck holds as a turn starts. */
  noise: 4,
  hype: 6,
  /** Things shut in by the middle of a run (ops/build.ts prices Tally Marks at the same), and the heads of the block's biggest cell. */
  caught: 30,
  biggestCell: 3,
  /** Things that run in after another on the same turn, a fight (a door of two or more's second head, and the chain's). */
  chained: 0.7,
  /** Jittery on a thing an aimed card meets, in a deck that makes it (a Peekaboo's), and the share of decks that do. */
  jittery: 3,
  /** Creeped Out on a thing as it runs in, in a deck that makes it (ops/dread.ts `FIGHT.stack`). */
  creeped: 4,
  /** The share of a door's bars a later door wants (value.ts `LATER`). */
  later: 0.5,
  /** The share of aimed cards played with something in the cage. */
  caged: 0.5,
} as const;

/** Hype at the best reader's rate, where a deck holds a reader and draws it (value.ts's `hype`). */
const hypeWorth = (n: number): number => n * FIGHT.perHype * FOE_HP * FIGHT.drawn * FIGHT.reader;
/** Big noise at the best noise reader's rate on what is loose, where a deck holds one and draws it. */
const noiseWorth = (n: number): number => n * FIGHT.perNoise * FOE_HP * FIGHT.loose * FIGHT.drawn * FIGHT.reader;

/** What a point of big noise carried into the next turn is worth at a leaf: the best noise reader the fight's deck holds, at a hand's share. */
function noiseRate(es: EncSim): number {
  const p = es.enc.piles;
  const loose = Math.max(1, es.enc.enemies.length);
  let best = 0;
  for (const uid of [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard]) {
    const face = faceOf(es.game, es.run, uid);
    if (face === null) continue;
    let per = 0;
    for (const o of cageOps(face.effect)) {
      const n = Number.isFinite(o.n) ? o.n : 0;
      if (o.ev === "scareByNoise") per += n * FOE_HP * loose;
      else if (o.ev === "barsByNoise") per += n * BAR;
      else if (o.ev === "aimByNoise") per += n * FOE_HP;
    }
    best = Math.max(best, per);
  }
  return best * FIGHT.drawn;
}

// ---- the trophies' words and worth ---------------------------------------------------------------------------------

/** The trophies this family builds: their words from the numbers their rules read, and their worth to a run a fight. */
const TROPHY_RULES: Readonly<Partial<Record<TrophyKey, TrophyRule>>> = {
  boombox: {
    text: () => `Each fight starts with the big noise at ${N.boombox.noise}, and every loose thing takes ${PLAIN.boombox.fright} Fright.`,
    worth: () => noiseWorth(N.boombox.noise),
  },
  clicker: {
    text: () => `${plainSaid("clicker")} Cards that count heads in the cage count ${N.clicker.heads} more.`,
    // A head is about 3 Fright or 3 Block to a card that counts it, one of which a deck that holds them plays a turn.
    worth: () => N.clicker.heads * 3 * BLOCK * FIGHT.turns * FIGHT.drawn * FIGHT.reader,
  },
  toolbox: {
    text: () => `Each fight starts with ${barsWord(N.toolbox.bars)} up.`,
    worth: () => N.toolbox.bars * BAR,
  },
  hard_hat: {
    text: () => `As your turn ends, gain ${N.hard_hat.base} Block, and ${N.hard_hat.block} more for every ${N.hard_hat.per} bars up.`,
    // A deck that builds its bars ends its turns with about 40 up; a plain one with fewer than 10.
    worth: () => (N.hard_hat.base + N.hard_hat.block * Math.floor(40 / N.hard_hat.per) * FIGHT.reader) * FIGHT.turns * BLOCK,
  },
  night_vision: {
    text: () => `What runs in puts up ${barsWord(N.night_vision.base)}, and ${N.night_vision.bars} more for each Creeped Out on it.`,
    worth: () => (N.night_vision.base + N.night_vision.bars * FIGHT.creeped * FIGHT.reader) * FIGHT.runIns * BAR,
  },
  padded: {
    text: (game) => `Things push ${N.padded.push} less in the cage. Each Loud of ${cageTuning(game).bigLoud} or more gives ${N.padded.times === 1 ? "as much" : `${timesSaid(N.padded.times)} as much`} Block.`,
    worth: () => N.padded.times * FIGHT.noise * FIGHT.big * BLOCK + N.padded.push * FIGHT.runIns * BAR,
  },
  double: {
    text: () => `${plainSaid("double")} At ${N.double.at} Hype or more, you gain ${timesSaid(N.double.times)} as much Hype.`,
    // From the turn he holds that much on, a turn's Hype once more.
    worth: () => hypeWorth((N.double.times - 1) * FIGHT.hype) * FIGHT.drawn,
  },
  whistle: {
    text: (game) => `Each fight's first card puts up ${barsWord(PLAIN.whistle.bars)}, and so does every card of Loud ${cageTuning(game).bigLoud} or more.`,
    worth: () => N.whistle.bars * FIGHT.big * BAR,
  },
  laugh_track: {
    text: () => `Each time the cage is calmed, gain ${PLAIN.laugh_track.block} Block, and ${N.laugh_track.hype} Hype for ${N.laugh_track.per === 1 ? "each point of" : `every ${N.laugh_track.per}`} panic it took off.`,
    worth: () => hypeWorth(((FIGHT.calms * FIGHT.panic) / N.laugh_track.per) * N.laugh_track.hype),
  },
  catch_release: {
    text: () => `${plainSaid("catch_release")} Each thing a burst lets out gives ${N.catch_release.hype} Hype.`,
    worth: () => hypeWorth(FIGHT.bursts * FIGHT.out * N.catch_release.hype),
  },
  foam_finger: {
    text: () => `${plainSaid("foam_finger")} Each thing that runs in after another that turn gives ${N.foam_finger.hype} Hype.`,
    worth: () => hypeWorth(FIGHT.chained * N.foam_finger.hype),
  },
  folding_chairs: {
    text: () => `Each door leaves ${barsWord(N.folding_chairs.bars)} standing for each head it shuts on.`,
    worth: () => N.folding_chairs.bars * FIGHT.heads * FIGHT.doors * BAR * FIGHT.later,
  },
  tally_wall: {
    text: () => `Each fight starts with ${N.tally_wall.base} Block, and ${N.tally_wall.block} more for every ${N.tally_wall.every} things you have shut in this run.`,
    worth: () => (N.tally_wall.base + N.tally_wall.block * Math.floor(FIGHT.caught / N.tally_wall.every)) * BLOCK,
  },
  // Prop Box counts the marks Never Seen This Before counts, from the one list the cage keeps of them (rules.ts
  // `statusesOn`, TT-0.4), and says them as it does (2026-12-22).
  prop_box: {
    text: () => `Each card you aim frightens its thing ${N.prop_box.base} more, and ${N.prop_box.fright} more for each kind of mark on it.`,
    worth: () => (N.prop_box.base + N.prop_box.fright * FIGHT.marked) * FIGHT.aimed * FOE_HP,
  },
  teleprompter: {
    text: () => `${plainSaid("teleprompter")} Each turn, draw a card for every ${N.teleprompter.per} Hype you have.`,
    worth: () => (FIGHT.hype / N.teleprompter.per) * FIGHT.turns * FIGHT.card * FOE_HP * FIGHT.reader,
  },
  studio_audience: {
    text: () => `Each fight starts with ${N.studio_audience.block} Block and ${N.studio_audience.hype} Hype for each head in the block's biggest cell.`,
    worth: () => hypeWorth(N.studio_audience.hype * FIGHT.biggestCell) + N.studio_audience.block * FIGHT.biggestCell * BLOCK,
  },
  echo_chamber: {
    text: () => `${plainSaid("echo_chamber")} ${capital(shareWord(N.echo_chamber.carryBps))} a turn's big noise carries into the next.`,
    worth: () => noiseWorth(share(FIGHT.noise, N.echo_chamber.carryBps) * (FIGHT.turns - 1)),
  },
  turnstile: {
    text: () => `${plainSaid("turnstile")} A door shut mid-turn draws ${N.turnstile.draw}.`,
    worth: () => N.turnstile.draw * FIGHT.midDoors * FIGHT.card * FOE_HP,
  },
  // Spending Hype is not reading it: a card that spends your Hype spends what you have (rules.ts `spendHype`).
  second_camera: {
    text: () =>
      `Every card that reads your Hype without spending it reads ${N.second_camera.times === 2 ? "twice" : `${N.second_camera.times} times`} your Hype. Price: every card you aim is Loud ${N.second_camera.loud} more.`,
    worth: () =>
      hypeWorth(FIGHT.hype * (N.second_camera.times - 1)) + FIGHT.aimed * N.second_camera.loud * (FOE_HP * (FIGHT.loose - 1) - BAR * FIGHT.caged),
  },
  // The Jittery hit is the marks family's (ops/marks.ts `aim`), which reads this trophy's times; its price is here.
  seekers_lamp: {
    text: () => `${plainSaid("seekers_lamp")} Each Jittery counts ${timesSaid(N.seekers_lamp.times)}. Price: a thing you aimed a card at this fight pushes ${N.seekers_lamp.push} more in the cage.`,
    worth: () => (N.seekers_lamp.times - 1) * FIGHT.jittery * FIGHT.aimed * FOE_HP * FIGHT.reader - N.seekers_lamp.push * FIGHT.runIns * FIGHT.caged * BAR,
  },
  // The noise summed over a fight: each turn after the first starts with every turn's before it, for the noise readers a
  // deck holds; less its price, a big card's noise again on a thing in the cage, a bar a point.
  feedback_loop: {
    text: (game) => `${plainSaid("feedback_loop")} The big noise never falls in a fight. Price: every card of Loud ${cageTuning(game).bigLoud} or more lands its noise once more on what is in the cage.`,
    worth: () => noiseWorth(FIGHT.noise * ((FIGHT.turns * (FIGHT.turns - 1)) / 2)) - FIGHT.big * FIGHT.noise * FIGHT.turns * FIGHT.caged * BAR,
  },
  late_checkout: {
    text: () => `A held door gives you Block equal to the health it cost. Price: holding the door costs ${N.late_checkout.price} health more.`,
    worth: (game) => {
      const paid = FIGHT.short * cageTuning(game).doorPrice + N.late_checkout.price;
      return FIGHT.holds * (paid * BLOCK - N.late_checkout.price);
    },
  },
  // Core's passives act these four (content/relics.ts `TROPHY_PASSIVES`); the run policy weighs their passives, so the
  // cage states no worth for them.
  snack_bag: {
    text: (game) => `After each fight you win, heal ${triggerAmount(game, "snack_bag", "heal")} health.`,
    worth: () => 0,
  },
  clipboard: {
    text: (game) => `As each fight starts, draw ${cardsWord(triggerAmount(game, "clipboard", "draw"))}.`,
    worth: () => 0,
  },
  sticky_note: {
    text: () => "As your turn ends, the leftmost card in your hand that can be played stays in your hand.",
    worth: () => 0,
  },
  reading_glasses: {
    text: (game) => {
      const base = game.content.economy.studyUpgrades;
      const mod = passivesOf(game, "reading_glasses").statics.find((m) => m.mod === "economy" && m.field === "studyUpgrades");
      const more = mod?.mod === "economy" ? (mod.set ?? base + (mod.delta ?? 0)) : base;
      // A3 r2 (judge-true-text, minor): Read is a choice at a Rest stop, not a stop of its own.
      const names = wordsOf(game).dayOffName;
      return `Choosing ${names.study} at a ${names.rest} stop makes ${more} cards better, not ${base}.`;
    },
    worth: () => 0,
  },
};

// ---- the rules ----------------------------------------------------------------------------------------------------------

/**
 * The held trophy that carries the most of the big noise into the next turn (`NOISE_CARRIERS`), or null for none held.
 * A kept cap (A3 r2 referee, G5): held with Feedback Loop, Echo Chamber's half is never read, for the whole carries and no
 * share past the whole is said. Echo Chamber is the rare tier's carry; Feedback Loop the boss tier's go-all-in (L21, P1;
 * the owner's reading O5 is whether both stay).
 */
function noiseCarrier(r: RuleCtx["r"]): TrophyKey | null {
  let best: TrophyKey | null = null;
  for (const k of NOISE_CARRIERS) if (r[k] && (best === null || carryBpsOf(k) > carryBpsOf(best))) best = k;
  return best;
}

const at: Points = {
  init: ({ s, ctx, block }) => {
    const st = own(s);
    if (ctx.r.tally_wall) st.start.block += N.tally_wall.base + N.tally_wall.block * Math.floor(caughtInRun(s) / N.tally_wall.every);
    // A kept cap (A3 r2 referee, G5): the block's biggest cell, a top over its cells. It pays a run that built one big door
    // (judge-bold B17, no threshold); every cell's heads would pay what every deck makes as it cages (LN297).
    const biggest = ctx.r.studio_audience ? Math.max(0, ...block.map((c) => c.heads)) : 0;
    st.start.hype += N.studio_audience.hype * biggest;
    st.seats = N.studio_audience.block * biggest;
  },
  turnStart: ({ s, port, ctx, kit, turn }) => {
    const r = ctx.r;
    if (turn === 1) {
      const st = own(s);
      if (r.boombox) {
        s.noise += N.boombox.noise;
        port.emit("trophies:boombox", s.noise);
      }
      if (r.toolbox) {
        s.bars += N.toolbox.bars;
        port.emit("trophies:toolbox", N.toolbox.bars);
      }
      const block = st.start.block ?? 0;
      if (block > 0) {
        port.emit("trophies:tally_wall", block);
        port.block(block);
      }
      kit.addHype(st.start.hype, "trophies:studio_audience");
      st.start = { block: 0, hype: 0 };
      const seats = st.seats ?? 0;
      delete st.seats;
      if (seats > 0) {
        port.emit("trophies:seats", seats);
        port.block(seats);
      }
    }
    if (r.foam_finger) own(s).ran = 0;
    // Echo Chamber and Feedback Loop (`NOISE_CARRIERS`): what the turn before carried lands on this turn's big noise (the
    // cage's turn start set it to none), told as the trophy that carried it.
    const carried = peek(s)?.carry ?? 0;
    const carrier = noiseCarrier(r);
    if (carrier !== null && carried > 0) {
      own(s).carry = 0;
      s.noise += carried;
      port.emit(`trophies:${carrier}`, s.noise);
    }
    if (r.teleprompter && N.teleprompter.per > 0) {
      const n = Math.floor(s.hype / N.teleprompter.per);
      if (n > 0) {
        port.emit("trophies:teleprompter", n);
        port.draw(n);
      }
    }
  },
  turnEnd: ({ s, port, ctx }) => {
    if (ctx.r.hard_hat) {
      const block = N.hard_hat.base + N.hard_hat.block * Math.floor(s.bars / N.hard_hat.per);
      if (block > 0) {
        port.emit("trophies:hard_hat", block);
        port.block(block);
      }
    }
    if (s.noise <= 0) return;
    // Feedback Loop carries all of it; Echo Chamber its share. Held together, the biggest share carries.
    const carrier = noiseCarrier(ctx.r);
    if (carrier !== null) own(s).carry = share(s.noise, carryBpsOf(carrier));
  },
  loud: ({ ctx, card, n }) => (ctx.r.second_camera && card?.aimed === true ? n + N.second_camera.loud : n),
  afterNoise: ({ s, port, ctx, kit, big, landed }) => {
    if (!big) return;
    if (ctx.r.padded) {
      port.emit("trophies:padded", N.padded.times * landed);
      port.block(N.padded.times * landed);
    }
    if (ctx.r.whistle) {
      s.bars += N.whistle.bars;
      port.emit("trophies:whistle", N.whistle.bars);
    }
    // Feedback Loop's price: the big card's noise lands once more on everything in the cage.
    if (ctx.r.feedback_loop) {
      const caged = kit.caged();
      if (caged.length > 0) port.emit("trophies:feedback_price", landed);
      for (const th of caged) kit.frighten(th.uid, landed);
    }
  },
  aim: ({ s, port, ctx, kit, th }) => {
    if (ctx.r.prop_box) {
      const n = N.prop_box.base + N.prop_box.fright * statusesOn(s, th);
      if (n > 0) {
        port.emit("trophies:prop_box", n, th.uid);
        kit.frighten(th.uid, n);
      }
    }
    // The Seeker's Lamp's price: the thing aimed at pushes more in the cage this fight (its Jittery times are the marks
    // family's hit).
    if (ctx.r.seekers_lamp) {
      const st = own(s);
      if (!st.aimed.includes(th.uid)) st.aimed.push(th.uid);
    }
  },
  ran: ({ s, port, ctx, kit, th }) => {
    const filmed = ctx.r.night_vision ? N.night_vision.base + N.night_vision.bars * creepOf(s, th.uid) : 0;
    if (filmed > 0) {
      s.bars += filmed;
      port.emit("trophies:night_vision", filmed, th.uid);
    }
    // A kept cap (A3 r2 referee, G5): each turn's first run-in pays nothing. It parts the trophy from The Crowd Goes
    // Wild's count, for every thing a won fight cages runs in once (judge-sameness 1.4); the chain after it is the Crowd's
    // to arrange, and pays with no ceiling.
    if (ctx.r.foam_finger) {
      const st = own(s);
      const before = st.ran ?? 0;
      st.ran = before + 1;
      if (before > 0) {
        kit.addHype(N.foam_finger.hype, "trophies:foam_finger", th.uid);
      }
    }
  },
  push: ({ s, ctx, th, push, told }) => {
    const off = ctx.r.padded ? Math.min(push, N.padded.push) : 0;
    if (off > 0) told?.("padded", -off);
    const more = ctx.r.seekers_lamp && (peek(s)?.aimed ?? []).includes(th.uid) ? N.seekers_lamp.push : 0;
    if (more > 0) told?.("seekers_lamp", more);
    return push - off + more;
  },
  door: ({ s, port, ctx, kit, cell, mid }) => {
    if (ctx.r.folding_chairs && cell.heads > 0) {
      const bars = N.folding_chairs.bars * cell.heads;
      s.bars += bars;
      port.emit("trophies:folding_chairs", bars);
    }
    if (ctx.r.turnstile && mid) {
      port.emit("trophies:turnstile", N.turnstile.draw);
      kit.dig(N.turnstile.draw);
    }
  },
  burst: ({ ctx, kit, th }) => {
    if (!ctx.r.catch_release) return;
    kit.addHype(N.catch_release.hype, "trophies:catch_release", th.uid);
  },
  calmed: ({ ctx, kit, taken }) => {
    if (!ctx.r.laugh_track || N.laugh_track.per <= 0) return;
    kit.addHype(Math.floor(taken / N.laugh_track.per) * N.laugh_track.hype, "trophies:laugh_track");
  },
  holdPrice: ({ ctx, short, price }) => (ctx.r.late_checkout && short > 0 ? price + N.late_checkout.price : price),
  held: ({ port, ctx, paid }) => {
    if (!ctx.r.late_checkout || paid <= 0) return;
    port.emit("trophies:late_checkout", paid);
    port.block(paid);
  },
  // It names itself after the gain (`hyped`), which is told whole; a card's face says the doubled number too (now.ts).
  hypeGiven: ({ s, ctx, n }) => (ctx.r.double && s.hype >= N.double.at ? n * N.double.times : n),
  hyped: ({ s, port, ctx, n }) => {
    if (ctx.r.double && s.hype - n >= N.double.at) port.emit("trophies:double", n - Math.floor(n / N.double.times));
  },
  headsRead: ({ ctx, n }) => (ctx.r.clicker ? n + N.clicker.heads : n),
  hypeRead: ({ ctx, hype }) => (ctx.r.second_camera ? hype * N.second_camera.times : hype),
};

/** Each trophy event's line, the thing it is about named where there is one. */
function line(ev: string, n: number, names: readonly string[]): string | null {
  if (ev === "trophies:seats") return `${TROPHIES.studio_audience.name}: you gain ${n} Block.`;
  if (ev === "trophies:feedback_price") return `${TROPHIES.feedback_loop.name}: the big noise lands ${n} more on what is in the cage.`;
  const k = ev.startsWith("trophies:") ? (ev.slice("trophies:".length) as TrophyKey) : null;
  if (k === null || TROPHIES[k] === undefined) return null;
  const name = TROPHIES[k].name;
  const it = names.length > 0 ? andList(names) : "It";
  switch (k) {
    case "boombox":
      return `${name}: the big noise starts this fight at ${n}.`;
    case "echo_chamber":
    case "feedback_loop":
      return `${name}: the big noise starts this turn at ${n}.`;
    case "toolbox":
    case "whistle":
      return `${name}: you put up ${barsWord(n)}.`;
    case "folding_chairs":
      return `${name}: ${barsWord(n)} stay standing.`;
    case "studio_audience":
    case "foam_finger":
    case "catch_release":
    case "laugh_track":
      return `${name}: you gain ${n} Hype.`;
    case "double":
      return `${name}: ${n} Hype more.`;
    case "clicker":
      return `${name}: this card counts ${n} more ${n === 1 ? "head" : "heads"}.`;
    case "padded":
    case "hard_hat":
    case "late_checkout":
    case "tally_wall":
      return `${name}: you gain ${n} Block.`;
    case "teleprompter":
    case "turnstile":
      return `${name}: you draw ${cardsWord(n)}.`;
    case "night_vision":
      return `${name}: ${it} puts up ${barsWord(n)}.`;
    case "prop_box":
      return `${name}: ${it} takes ${n} Fright more.`;
    default:
      return null;
  }
}

/** Echo Chamber's and Feedback Loop's carried noise at a leaf: the next turn starts with it, for the noise readers the deck holds. */
function value(es: EncSim, s: CageState, ctx: RuleCtx): number {
  const carry = noiseCarrier(ctx.r) !== null ? (peek(s)?.carry ?? 0) : 0;
  return carry > 0 ? carry * noiseRate(es) : 0;
}

export const trophies: Family = {
  id: "trophies",
  part: "P-trophies",
  words: [],
  fresh: (): Json => fresh(),
  // The trophies build no card word.
  apply: (ev) => {
    throw new Error(`the cage's trophies have no card word ${ev}`);
  },
  text: (ev) => ev,
  worth: () => 0,
  grows: {},
  line,
  counts: () => [],
  value,
  at,
  trophies: TROPHY_RULES,
};
