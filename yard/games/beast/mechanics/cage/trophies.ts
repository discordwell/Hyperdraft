// The trophies on the cage's shared counts (A3 r1, P-trophies, 2026-12-17; the run's results/A3/r1/p0/synthesis.md
// section 6, results/A3/r1/p1/contract.md): the rule, the words and the worth of each new trophy that acts on the
// counts every deck shares (bars, doors, the turn's Loud, bursts, Block, the hand, Hype as a count, the block's cells),
// at the points of ops/family.ts. Each acts on the numbers content/relics.ts `TROPHY_NUMBERS` gives it, and its words
// are rendered from the same numbers (TT-0.3), so what a trophy says is what it does.
//
// - A fight's start, with its first turn: Eric's Toy's Loud, Complete Multitool's bars, The Tally Wall's bars and Studio
//   Audience's Hype (these two read the block as the fight begins: the `init` point is given it).
// - Every turn's start, after the cage's own: Echo Chamber and The Loud Hawk land the turn before's Loud again, each its
//   share; Teleprompter draws for the Hype he holds. The cage's turn start runs before the turn's deal (core `startPlayerTurn`),
//   so his hand is those cards and the five.
// - A card's noise: The Padded Cage's Block and Whistle's bars on a card of Loud 3 or more; Second Camera's price,
//   an aimed card's Loud more, and Running Commentary's, each turn's first alone, which draws as it is done.
// - A card aimed: Prop Box's Fright for each status and mark on the thing, The Seeker's Lamp's Fright (and its price,
//   the push of a thing aimed at this fight).
// - A run-in: Foam Finger's Hype, Icicles' bars. A turn's end: Hard Hat's Block for the bars
//   up. A door: Folding Fence's bars for each head, and Turnstile's cards for a door in the middle of a turn. A burst:
//   Catch and Release's Hype for each thing let out. A calm: Library Card's Hype. A held door: Shoulder Pads' price and
//   its Block.
// - 2026-12-28, five good for anybody: a hand left empty (Top Hat's cards), the hand as the turn ends (Oven Mitts' Block), a
//   door's push on what is loose (Baby Monitor). Newton's Cradle is ops/clean.ts's, which sends spare Fright on.
// - Hype as he gains it: Double or Nothing's twice, once he has enough. Hype as a card reads it: Second Camera's twice.
//   The heads in the cage as a card counts them: Platypus Accountant's more.
//
// Never-Ending Pizza Box, The Eye Pods, Butler's Hand Bell, Sticky Fingers and Reading Glasses act through core's passives (content/relics.ts
// `TROPHY_PASSIVES`): this family words them from those passives and states no worth for them, for the run policy weighs
// a relic's passives itself (packages/sim/src/policy.ts `relicFeatures`).
//
// A trophy that changes a number names itself where it changes it (T5 r7, looker-screen S3), as Ring Light and Poker Chip
// do: its own event, "trophies:<key>", told by `line`. Value.ts loads this file through the registry, so what this file
// takes from it is read inside functions, never as the file loads.

import type { EncSim, Game, Json, Passives, RunState } from "../../../../packages/core/src/index.ts";
import { andList, faceOf, wordsOf } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import { LOUD_AGAIN, PLAIN, TROPHIES, TROPHY_NUMBERS, TROPHY_PASSIVES } from "../../content/relics.ts";
import type { CageState, RuleCtx, TrophyKey } from "../types.ts";
import { cageOps, ruleCtx, thingDataOf } from "./data.ts";
import { frightenShort, shareFloor, statusesOn } from "./rules.ts";
import type { Family, Points, TrophyRule } from "./ops/family.ts";
import { caughtInRun } from "./ops/build.ts";
import { creepOf } from "./ops/dread.ts";
import { famOf } from "./ops/index.ts";
import { worthOf } from "./ops/turn.ts";
import { plainSaid } from "./plain.ts";
import { cageTuning } from "./tuning.ts";
import { BAR, BLOCK, FOE_HP } from "./value.ts";

/** What the cage's trophies keep in a fight (`CageState.fam.trophies`). */
export type TrophyState = {
  /** Echo Chamber and The Loud Hawk: the turn before's own Loud, which lands again as this turn starts. */
  carry: number;
  /** Of this turn's Loud, what landed again as it started: it does not land a third time. */
  again?: number;
  /** Running Commentary: this turn's first aimed card has been played. */
  spoke?: true;
  /** The Seeker's Lamp's price: the things a card was aimed at this fight, by uid. */
  aimed: number[];
  /** The Tally Wall's Block and Studio Audience's Hype, read off the block as the fight begins and paid with its first turn. */
  start: { block: number; hype: number };
  /** Studio Audience's Block, read and paid with its Hype. */
  seats?: number;
  /** Foam Finger: things that ran into the cage this turn. */
  ran?: number;
  /** Top Hat: his hand has been empty this turn. */
  hat?: true;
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
/** Echo Chamber's and The Loud Hawk's sentence. */
const againSaid = (bps: number): string => `As each turn starts, ${bps === BPS ? "" : bps === BPS / 2 ? "half of " : `${bps / 100}% of `}last turn's Loud lands again.`;
const timesSaid = (n: number): string => (n === 2 ? "twice" : `${n} times`);

/** A trophy's passives as the game holds them (core acts them), or as content/relics.ts writes them. */
function passivesOf(game: Game, k: TrophyKey): Passives {
  return game.content.relics[trophyId(k)]?.passives ?? TROPHY_PASSIVES[k]!;
}
/** The cards core's `endOfTurnKeep` passes over, as Butler's Hand Bell names them: the junk in this run's deck, or with no run in the pack; nothing where there is none. */
function besidesJunk(game: Game, run?: RunState): string {
  const { cards } = game.content;
  const junk = (run === undefined ? Object.values(cards) : Object.values(run.deck).map((c) => cards[c.card])).flatMap((d) => (d?.type === "junk" ? [d.name] : []));
  return junk.length === 0 ? "" : ` besides ${andList([...new Set(junk)])}`;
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
  /** Cards of Loud 3 or more a fight, in a deck that drafts them; the best noise reader's Fright a point on each loose thing (Echo). */
  big: 1,
  perNoise: 3,
  /** A Volume turn's Loud; the Hype a Show deck holds as a turn starts. */
  noise: 4,
  hype: 6,
  /** Things shut in by the middle of a run (ops/build.ts prices Tally Marks at the same), and the heads of the block's biggest cell. */
  caught: 30,
  biggestCell: 3,
  /** Things that run in after another on the same turn, a fight (a door of two or more's second head, and the chain's). */
  chained: 0.7,
  /** What any deck's cards make in a turn of Loud, added up. */
  turnLoud: 4,
  /** Creeped Out on a thing as it runs in, in a deck that makes it (ops/dread.ts `FIGHT.stack`). */
  creeped: 4,
  /** The share of a door's bars a later door wants (value.ts `LATER`). */
  later: 0.5,
  /** The share of aimed cards played with something in the cage. */
  caged: 0.5,
} as const;

/** Hype at the best reader's rate, where a deck holds a reader and draws it (value.ts's `hype`). */
const hypeWorth = (n: number): number => n * FIGHT.perHype * FOE_HP * FIGHT.drawn * FIGHT.reader;
/** Loud at the best noise reader's rate on what is loose, where a deck holds one and draws it. */
const noiseWorth = (n: number): number => n * FIGHT.perNoise * FOE_HP * FIGHT.loose * FIGHT.drawn * FIGHT.reader;

/** What a turn's Loud landing again as each turn after the first starts is worth: its Fright on what is loose, and its count for the noise readers. */
const againWorth = (bps: number): number => (FIGHT.turns - 1) * (share(FIGHT.turnLoud, bps) * FOE_HP * FIGHT.loose + noiseWorth(share(FIGHT.noise, bps)));

/** Whether an empty hand draws still this turn (Top Hat). */
export const hatWaits = (es: EncSim, s: CageState): boolean => ruleCtx(es).r.top_hat && peek(s)?.hat !== true;

/** What a point of Loud counted in the next turn is worth at a leaf: the best noise reader the fight's deck holds, at a hand's share. */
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
    }
    best = Math.max(best, per);
  }
  return best * FIGHT.drawn;
}

// ---- the trophies' words and worth ---------------------------------------------------------------------------------

/** The trophies this family builds: their words from the numbers their rules read, and their worth to a run a fight. */
const TROPHY_RULES: Readonly<Partial<Record<TrophyKey, TrophyRule>>> = {
  boombox: {
    text: () => plainSaid("boombox"),
    worth: () => noiseWorth(PLAIN.boombox.loud),
  },
  clicker: {
    text: () => `${plainSaid("clicker")} Cards that count everything in the cage count ${N.clicker.heads} more.`,
    // A head is about 3 Fright or 3 Block to a card that counts it, one of which a deck that holds them plays a turn.
    worth: () => N.clicker.heads * 3 * BLOCK * FIGHT.turns * FIGHT.drawn * FIGHT.reader,
  },
  toolbox: {
    text: () => `Each fight starts with ${barsWord(N.toolbox.bars)} up.`,
    worth: () => N.toolbox.bars * BAR,
  },
  hard_hat: {
    text: () => `Each card that puts up bars gives ${PLAIN.hard_hat.block} Block. As your turn ends, every ${N.hard_hat.per} bars up give ${N.hard_hat.block}.`,
    // A deck that builds its bars ends its turns with about 40 up; a plain one with fewer than 10.
    worth: () => N.hard_hat.block * Math.floor(40 / N.hard_hat.per) * FIGHT.reader * FIGHT.turns * BLOCK,
  },
  night_vision: {
    text: () => `What runs in puts up ${barsWord(N.night_vision.base)}, and ${N.night_vision.bars} more for each Chill on it.`,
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
    text: () => `${plainSaid("laugh_track")} ${N.laugh_track.per === 1 ? "Each" : `Every ${N.laugh_track.per}`} push you calm gives ${N.laugh_track.hype} Hype.`,
    worth: () => hypeWorth(((FIGHT.calms * FIGHT.panic) / N.laugh_track.per) * N.laugh_track.hype),
  },
  catch_release: {
    text: () => `${plainSaid("catch_release")} Each thing a burst lets out gives ${N.catch_release.hype} Hype.`,
    worth: () => hypeWorth(FIGHT.bursts * FIGHT.out * N.catch_release.hype),
  },
  foam_finger: {
    text: () => `${plainSaid("foam_finger")} Each turn, what runs in after the first gives ${N.foam_finger.hype} Hype.`,
    worth: () => hypeWorth(FIGHT.chained * N.foam_finger.hype),
  },
  folding_chairs: {
    text: () => `Each door leaves ${barsWord(N.folding_chairs.bars)} standing for each thing it shuts on.`,
    worth: () => N.folding_chairs.bars * FIGHT.heads * FIGHT.doors * BAR * FIGHT.later,
  },
  tally_wall: {
    text: () => `Each fight starts with ${N.tally_wall.base} Block, and ${N.tally_wall.block} more for every ${N.tally_wall.every} things shut in this run.`,
    worth: () => (N.tally_wall.base + N.tally_wall.block * Math.floor(FIGHT.caught / N.tally_wall.every)) * BLOCK,
  },
  // Prop Box counts the marks One More Thing counts, from the one list the cage keeps of them (rules.ts
  // `statusesOn`, TT-0.4), and says them as it does (2026-12-22).
  prop_box: {
    text: () => `Cards you aim frighten ${N.prop_box.base} more, and ${N.prop_box.fright} more for each kind of mark on the thing.`,
    worth: () => (N.prop_box.base + N.prop_box.fright * FIGHT.marked) * FIGHT.aimed * FOE_HP,
  },
  teleprompter: {
    text: () => `${plainSaid("teleprompter")} As each turn starts, draw a card for every ${N.teleprompter.per} Hype.`,
    worth: () => (FIGHT.hype / N.teleprompter.per) * FIGHT.turns * FIGHT.card * FOE_HP * FIGHT.reader,
  },
  studio_audience: {
    text: () => `Each fight starts with ${N.studio_audience.block} Block and ${N.studio_audience.hype} Hype for each thing in this run's fullest cell.`,
    worth: () => hypeWorth(N.studio_audience.hype * FIGHT.biggestCell) + N.studio_audience.block * FIGHT.biggestCell * BLOCK,
  },
  echo_chamber: {
    text: () => againSaid(N.echo_chamber.againBps),
    worth: () => againWorth(N.echo_chamber.againBps),
  },
  turnstile: {
    text: () => `${plainSaid("turnstile")} A door shut mid-turn draws ${N.turnstile.draw}.`,
    worth: () => N.turnstile.draw * FIGHT.midDoors * FIGHT.card * FOE_HP,
  },
  // 2026-12-24: every card that counts his Hype, one that spends it too (rules.ts `spendHype`).
  second_camera: {
    text: () => `Cards count your Hype ${timesSaid(N.second_camera.times)}. Price: cards you aim get Loud +${N.second_camera.loud}.`,
    worth: () =>
      hypeWorth(FIGHT.hype * (N.second_camera.times - 1)) + FIGHT.aimed * N.second_camera.loud * (FOE_HP * (FIGHT.loose - 1) - BAR * FIGHT.caged),
  },
  seekers_lamp: {
    text: () => `Cards you aim frighten ${N.seekers_lamp.fright} more. Price: what you aim at pushes ${N.seekers_lamp.push} more.`,
    worth: () => N.seekers_lamp.fright * FIGHT.aimed * FOE_HP - N.seekers_lamp.push * FIGHT.runIns * BAR,
  },
  commentary: {
    text: () => `Each turn's first aimed card draws ${cardsWord(N.commentary.draw)}. Price: it gets Loud +${N.commentary.loud}.`,
    worth: () => FIGHT.turns * (N.commentary.draw * FIGHT.card * FOE_HP + N.commentary.loud * (FOE_HP * (FIGHT.loose - 1) - BAR * FIGHT.caged)),
  },
  // Less its price, a turn's Loud once more on a thing in the cage, a bar a point.
  feedback_loop: {
    text: () => `${againSaid(N.feedback_loop.againBps)} Price: in the cage, every Loud lands twice.`,
    worth: () => againWorth(N.feedback_loop.againBps) - FIGHT.turnLoud * FIGHT.turns * FIGHT.caged * BAR,
  },
  late_checkout: {
    text: () => `A held door gives its cost in health as Block. Price: it costs ${N.late_checkout.price} more.`,
    worth: (game) => {
      const paid = FIGHT.short * cageTuning(game).doorPrice + N.late_checkout.price;
      return FIGHT.holds * (paid * BLOCK - N.late_checkout.price);
    },
  },
  // 2026-12-28, as asked: finds that say one plain thing and leave it unsaid what they go with. No word here, in a tip or in
  // the wiki names a card or a kind of card for one of these five.
  sticky_fingers: {
    text: () => "What you don't play stays in your hand.",
    worth: () => 0,
  },
  top_hat: {
    text: () => `The first time each turn your hand is empty, draw ${cardsWord(N.top_hat.draw)}.`,
    // A hand is played to its end in about half the turns.
    worth: () => N.top_hat.draw * FIGHT.card * FOE_HP * FIGHT.turns * FIGHT.drawn,
  },
  newton: {
    text: () => "Spare Fright always hits another thing.",
    // What a thing runs in with past its nerve: that push is off the cage, and as much Fright lands on another where one is loose.
    worth: () => FIGHT.runIns * FIGHT.panic * (BAR + FOE_HP * (FIGHT.loose - 1)),
  },
  baby_monitor: {
    text: () => `As a door shuts, ${N.baby_monitor.share === 50 ? "half" : `${N.baby_monitor.share}% of`} the cage's push frightens everything loose.`,
    // A door's push is about 7, and at one door in two something is still loose.
    worth: () => FIGHT.doors * shareFloor(7, N.baby_monitor.share) * FOE_HP * FIGHT.loose * 0.5,
  },
  oven_mitts: {
    text: () => `Each card left in your hand as your turn ends gives ${N.oven_mitts.block} Block.`,
    // A card or two is left where playing it would burst the cage.
    worth: () => N.oven_mitts.block * 1.5 * BLOCK * FIGHT.turns,
  },
  // Core's passives act these four, and Sticky Fingers (content/relics.ts `TROPHY_PASSIVES`); the run policy weighs their passives, so the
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
    text: (game, run) => `As your turn ends, your leftmost card${besidesJunk(game, run)} stays in hand.`,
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

const at: Points = {
  init: ({ s, ctx, block }) => {
    const st = own(s);
    if (ctx.r.tally_wall) st.start.block += N.tally_wall.base + N.tally_wall.block * Math.floor(caughtInRun(s) / N.tally_wall.every);
    // A kept cap (A3 r2 referee, G5): the block's biggest cell, a top over its cells. It pays a run that built one big door
    // (judge-bold B17, no threshold); every cell's heads would pay what every deck makes as it cages (LN297).
    const biggest = ctx.r.studio_audience ? Math.max(0, ...block.map((c) => c.heads)) : 0;
    st.start.hype += N.studio_audience.hype * biggest;
    if (biggest > 0) st.seats = N.studio_audience.block * biggest;
  },
  turnStart: ({ s, port, ctx, kit, turn }) => {
    const r = ctx.r;
    if (turn === 1) {
      const st = own(s);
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
    if (r.top_hat) delete own(s).hat;
    if (r.commentary) delete own(s).spoke;
    // Echo Chamber and The Loud Hawk: the turn before's own Loud lands again, and counts in this turn's (the cage's turn
    // start set it to none). What lands again is in no later turn's share, so nothing piles up over a fight.
    if (LOUD_AGAIN.some((k) => r[k])) {
      const st = own(s);
      const was = st.carry;
      st.carry = 0;
      st.again = 0;
      for (const k of LOUD_AGAIN) {
        const n = r[k] ? share(was, N[k].againBps) : 0;
        if (n <= 0) continue;
        port.emit(`trophies:${k}`, n);
        st.again += n;
        s.noise += n;
        kit.noise({ landed: n, rough: n });
      }
      if (st.again > 0) kit.runIn();
    }
    if (r.teleprompter && N.teleprompter.per > 0) {
      const n = Math.floor(s.hype / N.teleprompter.per);
      if (n > 0) {
        port.emit("trophies:teleprompter", n);
        port.draw(n);
      }
    }
  },
  // His hand is empty: however the last card left it, once whatever took it is done.
  done: ({ s, port, ctx, kit }) => {
    if (!ctx.r.top_hat || port.handSize() > 0 || peek(s)?.hat === true) return;
    own(s).hat = true;
    const got = kit.dig(N.top_hat.draw);
    if (got > 0) port.emit("trophies:top_hat", got);
  },
  turnEnd: ({ s, port, ctx }) => {
    if (ctx.r.oven_mitts && port.handSize() > 0) {
      const block = N.oven_mitts.block * port.handSize();
      port.emit("trophies:oven_mitts", block);
      port.block(block);
    }
    if (ctx.r.hard_hat) {
      const block = N.hard_hat.block * Math.floor(s.bars / N.hard_hat.per);
      if (block > 0) {
        port.emit("trophies:hard_hat", block);
        port.block(block);
      }
    }
    if (LOUD_AGAIN.some((k) => ctx.r[k])) own(s).carry = Math.max(0, s.noise - (peek(s)?.again ?? 0));
  },
  loud: ({ s, ctx, card, n }) =>
    card?.aimed !== true ? n : n + (ctx.r.second_camera ? N.second_camera.loud : 0) + (ctx.r.commentary && peek(s)?.spoke !== true ? N.commentary.loud : 0),
  // Running Commentary, once its card is done: the first card aimed this turn draws.
  played: ({ s, port, ctx, kit, card }) => {
    if (!ctx.r.commentary || card?.aimed !== true || peek(s)?.spoke === true) return;
    own(s).spoke = true;
    port.emit("trophies:commentary", N.commentary.draw);
    kit.dig(N.commentary.draw);
  },
  afterNoise: ({ s, port, ctx, kit, big, landed, heard }) => {
    // The Loud Hawk's price, which rules.ts `landNoise` lands, is said once the noise has landed.
    if (ctx.r.feedback_loop && landed > 0 && kit.caged().some((th) => heard.includes(th.uid))) port.emit("trophies:feedback_price", landed);
    if (!big) return;
    if (ctx.r.padded) {
      port.emit("trophies:padded", N.padded.times * landed);
      port.block(N.padded.times * landed);
    }
    if (ctx.r.whistle) {
      s.bars += N.whistle.bars;
      port.emit("trophies:whistle", N.whistle.bars);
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
    // The Seeker's Lamp's price: the thing aimed at pushes more in the cage this fight, once however often it is aimed at.
    if (ctx.r.seekers_lamp) {
      port.emit("trophies:seekers_lamp", N.seekers_lamp.fright, th.uid);
      kit.frighten(th.uid, N.seekers_lamp.fright);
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
  door: ({ s, port, ctx, kit, cell, mid, push, loose }) => {
    const fright = ctx.r.baby_monitor ? shareFloor(push, N.baby_monitor.share) : 0;
    const on = fright > 0 ? kit.loose().filter((th) => loose.includes(th.uid)) : [];
    if (on.length > 0) port.emit("trophies:baby_monitor", fright);
    // A thing runs in on a card alone, so a door that no card shut leaves each 1 short.
    for (const { uid } of on) {
      if (port.card() === null) frightenShort(s, port, ctx, uid, fright);
      else kit.frighten(uid, fright, { stray: true });
    }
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
  if (ev === "trophies:feedback_price") return `${TROPHIES.feedback_loop.name}: this card lands ${n} more on what is in the cage.`;
  const k = ev.startsWith("trophies:") ? (ev.slice("trophies:".length) as TrophyKey) : null;
  if (k === null || TROPHIES[k] === undefined) return null;
  const name = TROPHIES[k].name;
  const it = names.length > 0 ? andList(names) : "It";
  switch (k) {
    case "echo_chamber":
    case "feedback_loop":
      return `${name}: Loud ${n} lands again.`;
    case "toolbox":
    case "whistle":
      return `${name}: you put up ${barsWord(n)}.`;
    case "folding_chairs":
    case "padlock":
      return `${name}: ${barsWord(n)} ${n === 1 ? "stays" : "stay"} standing.`;
    case "clown_car":
      return `${name}: the cage pushes ${n} less.`;
    case "studio_audience":
    case "foam_finger":
    case "catch_release":
    case "laugh_track":
      return `${name}: you gain ${n} Hype.`;
    case "double":
      return `${name}: ${n} Hype more.`;
    case "clicker":
      return `${name}: this card counts ${n} more in the cage.`;
    case "padded":
    case "hard_hat":
    case "oven_mitts":
    case "late_checkout":
    case "tally_wall":
      return `${name}: you gain ${n} Block.`;
    case "teleprompter":
    case "turnstile":
    case "commentary":
    case "top_hat":
      return `${name}: you draw ${cardsWord(n)}.`;
    case "newton":
      return `${name}: ${it} has no need of ${n} Fright.`;
    case "baby_monitor":
      return `${name}: every loose thing takes ${n} Fright.`;
    case "night_vision":
      return `${name}: ${it} puts up ${barsWord(n)}.`;
    case "prop_box":
    case "seekers_lamp":
      return `${name}: ${it} takes ${n} Fright more.`;
    default:
      return null;
  }
}

/**
 * What a card that stays in his hand is worth at a leaf (Sticky Fingers, 2026-12-28), beside the third that core gives any card in a hand
 * there: a card more next turn. Never so much that one with work to do now, on a single thing even, is better held.
 */
const STAYS = 0.5;

/** All that stay, for as much as there is left to do here. Without it the searching player played what had no use this turn, for his turn's end stands behind the leaf. */
function stays(es: EncSim, s: CageState, ctx: RuleCtx): number {
  if (!ctx.r.sticky_fingers) return 0;
  const left = es.enc.enemies.reduce((n, e) => (s.inCage.includes(e.uid) ? n : n + FOE_HP * e.hp + BAR * (thingDataOf(es.game, e.enemy)?.push ?? 0)), 0);
  return Math.min(left, STAYS * es.enc.piles.hand.reduce((n, h) => n + worthOf(es, h.uid), 0));
}

/** Echo Chamber's and The Loud Hawk's at a leaf: the Loud that lands again as the next turn starts, on each loose thing as far as it goes, and for the noise readers the deck holds. */
function landsAgain(es: EncSim, s: CageState, ctx: RuleCtx): number {
  const was = peek(s)?.carry ?? 0;
  const n = was <= 0 ? 0 : LOUD_AGAIN.reduce((sum, k) => sum + (ctx.r[k] ? share(was, N[k].againBps) : 0), 0);
  if (n <= 0) return 0;
  return n * noiseRate(es) + es.enc.enemies.reduce((v, e) => (s.inCage.includes(e.uid) ? v : v + FOE_HP * Math.min(n, e.hp)), 0);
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
  value: (es, s, ctx) => stays(es, s, ctx) + landsAgain(es, s, ctx),
  at,
  trophies: TROPHY_RULES,
};
