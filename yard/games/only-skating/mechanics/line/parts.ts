// The board parts, one row each: the words on it, what it says as it acts, what it is worth to the test player, the wiki's
// terms it makes and reads, and, for a part that listens as a Style does, its clauses. A part's number is the tuning's
// (`LineTuning.parts`), which its words and its rule both read; a part made of clauses keeps its numbers in them, and
// `effects.ts` words and runs those. What a part changes in a rule of the line is read by its key at that rule
// (`bar.ts` `holds`), and the rule calls `partDid` there, so that the screen shows her which part it was.
//
// Its name, rarity and the place it comes from are the pack's (content/parts.ts).

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { addBlock, capitalize, emitMech } from "../../../../packages/core/src/index.ts";
import type { CardKey, PartKey } from "../../content/keys.ts";
import { PART_KEYS, part } from "../../content/keys.ts";
import type { BlessingId, Clause, Kind, LineTuning } from "../types.ts";
import { KINDS, LINE, LINE_EV } from "../types.ts";
import type { PoolCard } from "./cards.ts";
import { clauseWords, countSaid } from "./effects.ts";
import { bleeds, burnsBar, falls, fightsCrowds, filedAs, holdsHand, isOf, isPlainNow, isStyle, isTrick, isTrickNow, landsAgain, mixes, putsNow, repeats, rides, speaksOfBefore } from "./kinds-of.ts";
import type { Name } from "./names.ts";
import { KIND_WORD, figure, numberWord, shareWord } from "./say.ts";
import { LINE_TUNING, lineTuning } from "./tuning.ts";

/** A usual fight and its prices in her health, from which a row says what a part is worth a fight (value.ts fills it in). */
export type UsualFight = {
  readonly turns: number;
  readonly landings: number;
  readonly rides: number;
  /** Tricks a turn, the trick points of a landing, and what a landing multiplies them by. */
  readonly tricks: number;
  readonly line: number;
  readonly times: number;
  readonly spinsPlayed: number;
  readonly grindsPlayed: number;
  readonly ultimates: number;
  readonly threeKinds: number;
  readonly ridden: number;
  readonly blessings: number;
  readonly wipeOuts: number;
  /** What the foes hit her for in a turn. */
  readonly hits: number;
  /** A point of a foe's health, a Block, a card, an energy, a Grip and a symbol, each in her health. */
  readonly foe: number;
  readonly block: number;
  readonly card: number;
  readonly energy: number;
  readonly grip: number;
  readonly symbol: (k: Kind) => number;
};

/** A card of a deck as a part reads it, its costs by its tier. */
export type HeldCard = { readonly key: CardKey; readonly card: PoolCard; readonly tier: 0 | 1; /** One of the Limpet's free copies (company.ts `costsNothing`). */ readonly free?: true };
/**
 * A deck and what else of the run a part may be for: its cards, how many in all, the kinds by how many cards each has, most
 * first, her coin, what she owes and was blessed with, the parts on her board, and how many kinds a fight's bar starts with.
 */
export type Held = {
  readonly cards: readonly HeldCard[]; readonly size: number; readonly kinds: readonly Kind[]; readonly coin: number; readonly debts: number; /** Debts let go this run. */ readonly letGo: number;
  readonly blessings: readonly BlessingId[]; readonly parts: readonly string[]; readonly startKinds: number;
};

/** What a part would do for a run as it stands: a picture and its number under an offer, and the sentence that explains the two. */
export type PartNow = {
  /** How much; 0, nothing; null, it can't be said yet. */
  readonly of: (h: Held, p: LineTuning["parts"]) => number | null;
  /** The picture of what it gives (client/glyphs.tsx). */
  readonly mark: "grip" | "land" | "trick" | "guard" | "health" | "gold";
  /** The number beside it, where it is not plainly "+9". */
  readonly shown?: (n: number, p: LineTuning["parts"]) => string;
  /** `n`: that number without its plus. */
  readonly says: (n: string) => string;
};

export type PartRow = {
  readonly says: (p: LineTuning["parts"], t: LineTuning) => string;
  /** What stands beside its name as it acts, `n` what it did: "+12", "3 Block". */
  readonly did: (n: number) => string;
  /** What it is worth a fight to the test player; `h`: the deck she holds, or null for a usual one. */
  readonly worth: (w: UsualFight, p: LineTuning["parts"], t: LineTuning, h: Held | null) => number;
  /** The kind of card its own words name (names.ts): the strip under an offer lights and counts hers (client/fit.tsx). None, for a part whose words name none. */
  readonly names?: Name;
  /** The cards it goes well with: whether it is one for a deck, for the offers and the test player. No screen tells these; they are the player's to find (the owner, 2026-12-28, BRIEF 5.237). */
  readonly suits?: (c: HeldCard, h: Held) => boolean;
  /** What it would do for her run as it stands, for a part that goes by something beside the cards. */
  readonly now?: PartNow;
  /** The share of a deck it has to work with to be one for that deck, where most cards of any deck are such cards (`fit.ts` `lineSuits`). */
  readonly wants?: number;
  /** It throws cards of any deck away or fixes them, so it is for no kind of deck: never the one of a choice that is there because it suits. */
  readonly tidies?: true;
  /** The number `now.of` has to come to for the part to be one for that run; without it, any at all. */
  readonly least?: number;
  readonly makes?: readonly string[];
  readonly reads?: readonly string[];
  readonly fx?: readonly Clause[];
};

const costOf = (c: HeldCard): number => c.card.cost[c.tier];
const has = (h: Held, k: PartKey): boolean => h.parts.includes(k);
/** A trick as she has it: Locals Only makes one of every plain card. */
const trickNow = (c: HeldCard, h: Held): boolean => isTrickNow(c) || (has(h, "locals_only") && isPlainNow(c));
/** A trick of the kind she holds most of; the plain ones too under Locals Only, which are all of one kind wherever she is. */
const mostHeld = (c: HeldCard, h: Held): boolean => putsNow(h.kinds[0]!)(c) || (has(h, "locals_only") && isPlainNow(c));
/** What she pays for a card by her parts (`cardop.ts` `lineCosts`), before anything makes it cheaper. */
const paidFor = (c: HeldCard, h: Held): number => (c.free === true || (has(h, "razor_tail") && isPlainNow(c)) ? 0 : has(h, "flat_bar") ? 1 : costOf(c));
const plus = (n: number): string => `+${n}`;
/** What the one hit that somebody takes for her is of all they hit her for in a turn. */
const TOWED_TAKES = 0.6;
const blockUp = (n: number): string => `+${n} Block`;
const some = (n: number, one: string, many = `${one}s`): string => `+${n} ${n === 1 ? one : many}`;
const fxSays = (fx: readonly Clause[], t: LineTuning): string => fx.map((c) => clauseWords(c, true)).join(" ");

/** What a hit takes comes back twice over as Block, before the next one of their turn. */
const KNEE_PADS: readonly Clause[] = [{ on: "hurt", do: [{ act: "block", n: 2, per: "lost" }] }];

/** Grip is a hand of cards. */
const BALD: readonly Clause[] = [{ on: "gripSpent", do: [{ act: "draw", n: 2 }] }];

/** A fall is a place to hide, and so is the first bruise. */
const SWELLBOW: readonly Clause[] = [{ on: "wipeOut", do: [{ act: "block", n: LINE_TUNING.parts.swellbow }] }];

/** Whoever comes at her pays for it. */
const PIT: readonly Clause[] = [{ on: "hit", do: [{ act: "strike", n: 4 }] }];

/** Whatever goes off the bar leaves something: a symbol lost, and the whole of it as she lands. */
const SAWDUST: readonly Clause[] = [{ on: "shed", do: [{ act: "points", n: 8 }] }, { on: "land", do: [{ act: "points", n: 2, per: "onBar" }] }];

/** The lap starts the mix. */
const WORN_IN: readonly Clause[] = [{ on: "shuffle", do: KINDS.map((kind) => ({ act: "put", n: 2, kind })) }];

export const PART_ROWS: Readonly<Record<PartKey, PartRow>> = {
  bell_metal_bearings: {
    suits: mostHeld,
    wants: 0.4,
    says: (p) => `The second trick of a kind you play in a turn puts ${p.bellMetal === 1 ? "one more symbol" : `${numberWord(p.bellMetal)} more symbols`} of that kind in your line.`,
    did: (n) => some(n, "symbol"),
    // LN663: on about two turns in five, a symbol of the kinds' mean worth, landed in a landing's share of them.
    worth: (w, p) => w.turns * 0.4 * p.bellMetal * (KINDS.reduce((n, k) => n + w.symbol(k), 0) / KINDS.length) * (w.landings / w.turns),
    makes: ["spin"],
    reads: ["trick"],
  },
  folded_deck: {
    suits: (c) => rides(c.card),
    says: (p) => `When you ride on, nothing comes off your line, and what you have most of gets one more. When you land, ${numberWord(p.foldStays)} of it stays.`,
    did: () => "One more",
    worth: (w, p) => w.rides * 2.5 * w.symbol("spin") + (w.landings - 1) * p.foldStays * w.symbol("spin"),
    makes: ["bar"],
    reads: ["decay", "land"],
  },
  slate_tape: {
    names: "hands",
    suits: putsNow("hands"),
    now: { of: (h, p) => p.slateGrip + Math.floor(h.cards.filter(putsNow("hands")).length / p.slatePer), mark: "grip", says: (n) => `With your deck, you start each fight with ${n} Grip.` },
    // Two more than any deck has.
    least: LINE_TUNING.parts.slateGrip + 2,
    says: (p) => `Start each fight with ${p.slateGrip} Grip, and 1 more for every ${numberWord(p.slatePer)} ${KIND_WORD.hands.many} in your deck.`,
    did: (n) => `+${n} Grip`,
    worth: (w, p) => (p.slateGrip + 1) * w.grip,
    makes: ["grip"],
  },
  organ_trucks: {
    names: "grind",
    suits: putsNow("grind"),
    says: (p) => `Gain ${p.organTrucks} Block for each grind you put in your line.`,
    did: blockUp,
    worth: (w, p) => w.grindsPlayed * p.organTrucks * w.block,
    makes: ["block"],
    reads: ["grind"],
  },
  gods_wheels: {
    // Two gifts are what one act's gods give whoever says yes to all: three is a run that goes for them.
    least: 3,
    now: { of: (h) => h.blessings.length, mark: "land", shown: (n, p) => `+${Math.round(100 * n * p.wheelsShare)}%`, says: (n) => `With your blessings, every landing deals ${n} more.` },
    says: (p) => `Every landing deals ${shareWord(p.wheelsShare)} more ${countSaid("blessings")}.`,
    did: plus,
    worth: (w, p) => w.landings * w.line * w.times * p.wheelsShare * w.blessings * w.foe,
    reads: ["land", "blessing"],
  },
  cracked_deck: {
    least: 3 * LINE_TUNING.parts.crackedDeck,
    now: { of: (h, p) => h.blessings.length * p.crackedDeck, mark: "trick", says: (n) => `With your blessings, every trick adds ${n} to the line.` },
    says: (p) => `Every trick adds ${p.crackedDeck} more to the line ${countSaid("blessings")}.`,
    did: plus,
    worth: (w, p) => w.turns * w.tricks * p.crackedDeck * w.blessings * w.times * w.foe,
    makes: ["line"],
    reads: ["trick", "blessing"],
  },
  wire_pads: {
    // Block that stays leaves her few turns without any.
    suits: (c, h) => c.card.block === undefined && !has(h, "unbending_plate"),
    wants: 0.8,
    says: (p) => `If you end your turn with no Block, gain ${p.wirePads}.`,
    did: blockUp,
    worth: (w, p) => 0.25 * w.turns * p.wirePads * w.block,
    makes: ["block"],
  },
  shrine_nose: {
    suits: (c, h) => trickNow(c, h) && costOf(c) >= 1,
    // Most decks are mostly such tricks.
    wants: 0.8,
    says: (p) => `Your first trick each turn adds ${p.shrineNose} more to the line for each energy of its printed cost.`,
    did: plus,
    worth: (w, p) => w.turns * 1.4 * p.shrineNose * w.times * w.foe,
    makes: ["line"],
    reads: ["trick"],
  },
  brass_kicktail: {
    names: "spin",
    suits: putsNow("spin"),
    says: (p) => `Gain ${p.brassKicktail} Block for each spin you put in your line.`,
    did: blockUp,
    worth: (w, p) => w.spinsPlayed * p.brassKicktail * w.block,
    makes: ["block"],
    reads: ["spin"],
  },
  toe_caps: {
    now: { of: (h, p) => Math.max(0, p.toeCaps - h.size), mark: "guard", says: (n) => `With your deck, you gain ${n} Block each turn.` },
    least: 8,
    says: (p) => `Each turn, gain 1 Block for every card your deck is short of ${p.toeCaps}.`,
    did: blockUp,
    // A deck of about sixteen, or hers with the few cards she will take on the way.
    worth: (w, p, _t, h) => w.turns * Math.max(0, p.toeCaps - (h === null ? 16 : h.size + 3)) * w.block,
    makes: ["block"],
  },
  night_wheels: {
    suits: (c) => rides(c.card),
    says: (p) => `Draw ${p.nightWheels === 1 ? "1 more card" : `${p.nightWheels} more cards`} on the first turn of a fight, and after every ride.`,
    did: (n) => some(n, "card"),
    worth: (w, p) => (1 + w.rides) * p.nightWheels * w.card,
    reads: ["ride"],
  },
  marble_bearings: {
    suits: mostHeld,
    wants: 0.4,
    says: (p) => `Gain ${p.marbleBearings} Block for each Ultimate you land.`,
    did: blockUp,
    worth: (w, p) => w.ultimates * p.marbleBearings * w.block,
    makes: ["block"],
    reads: ["ultimate"],
  },
  patchwork_deck: {
    suits: (c, h) => isTrick(c.card) && !isOf(h.kinds[0]!)(c.card),
    wants: 0.5,
    says: (p) => `Gain ${p.patchworkDeck} Block when you land three kinds, and ${p.patchworkFour} when you land all four.`,
    did: blockUp,
    worth: (w, p) => w.threeKinds * p.patchworkDeck * w.block,
    makes: ["block"],
    reads: ["land", "bar"],
  },
  trench_wheels: {
    suits: (c) => rides(c.card),
    says: (p) => `Every landing deals ${p.trenchFlat} more, and ${p.trenchWheels} more ${countSaid("ridden")}.`,
    did: plus,
    worth: (w, p) => w.landings * (p.trenchFlat + w.ridden * p.trenchWheels) * w.foe,
    reads: ["land", "ride"],
  },

  // ---- the eight a player notices most ------------------------------------------------------------------------------------
  flat_bar: {
    suits: (c) => costOf(c) >= 2,
    says: (p) => `Whatever a card costs, you pay ${p.flatCost}.`,
    did: (n) => `Costs ${n}`,
    // A hand of dear cards all played: about an energy a turn once she drafts for it.
    worth: (w) => w.turns * w.energy,
    reads: ["energy"],
  },
  razor_tail: {
    names: "plain",
    suits: isPlainNow,
    // Every deck begins with four.
    wants: 0.35,
    says: (p) => `Your plain cards cost 0 and Snap. On the first turn of a fight your other cards cost ${p.razorOff} less.`,
    did: (n) => (n === 1 ? "Free, and Snap" : "Costs less"),
    // The starter's plain cards, free once a fight and then out of the way of the rest, and what two or three others save.
    worth: (w, p) => w.energy + w.card + 2.5 * p.razorOff * w.energy,
  },
  strongbox: {
    now: { of: (h, p) => p.strongbox * Math.max(0, Math.floor((h.coin - p.strongboxOver) / p.strongboxPer)), mark: "land", says: (n) => `With the coin you'd have left, every landing deals ${n} more.` },
    least: 25,
    says: (p) => `The landing that wins a fight pays you ${p.strongboxPays} coin. Every landing deals ${p.strongbox} more for each ${p.strongboxPer} coin you hold over ${p.strongboxOver}.`,
    did: plus,
    // Forty past what does nothing, on the mean of a run that shops, and the coin at what the player's policy gives for it.
    worth: (w, p) => w.landings * p.strongbox * Math.floor(40 / p.strongboxPer) * w.foe + 0.1 * p.strongboxPays,
    reads: ["land", "coin"],
  },
  wood_chipper: {
    tidies: true,
    says: (p) => `Once a fight you can feed it a card from your hand, but not one you started with. ${capitalize(numberWord(p.chips))} copies come out, each good for one free play. The card is gone from your deck for good.`,
    did: (n) => `${n} come out`,
    // Free plays of one card in every fight, for a card she would have kept.
    worth: (w, p) => p.chips * 0.6 * (w.energy + w.card) - w.card,
    reads: ["energy"],
  },
  provosts_whistle: {
    suits: (c) => rides(c.card),
    says: () => "When a line rides on a second time, every foe loses its turn, and nobody closes in.",
    did: () => "They lose their turn",
    // Their turn, and the closing in with it, on a ride of a line that has ridden before: the first costs what it costs.
    worth: (w) => w.rides * w.ridden * w.hits,
    reads: ["closing-in", "ride"],
  },
  shopping_cart: {
    says: () => "You take every card of a reward, or none.",
    did: () => "All of them",
    worth: (w) => 1.5 * w.card,
  },
  bail_money: {
    now: { of: (h, p) => Math.floor(h.coin / p.bailPer), mark: "health", shown: String, says: (n) => `With the coin you'd have left, it gives you ${n} health when you would die.` },
    least: 50,
    says: (p) => `When you would die, pay all your coin and get 1 health for every ${p.bailPer}. Nothing of theirs hurts you then until your next turn. What you pay in health yourself still does.`,
    did: (n) => `${n} health`,
    worth: () => 3,
    reads: ["coin"],
  },
  stencil: {
    names: "copied",
    suits: (c, h) => c.tier === 0 && h.cards.some((o) => o !== c && o.key === c.key),
    says: () => "When you fix a card, every copy of it is fixed.",
    did: (n) => `${n} fixed`,
    worth: (w) => 0.8 * w.card,
  },

  // ---- ways to play the turn ----------------------------------------------------------------------------------------------
  locals_only: {
    names: "plain",
    suits: isPlainNow,
    says: (p) => `Your plain cards are tricks of the first kind a spot favours. Every trick of that kind has ${p.localsPoints} more points.`,
    did: (n) => some(n, "point"),
    // Two plain cards a landing: each one more on the multiplier's count, and its points under it; and a trick of the kind a turn.
    worth: (w, p) => w.landings * 2 * w.symbol("spin") + w.landings * 8 * (w.times - 1) * w.foe + w.turns * p.localsPoints * w.times * w.foe,
    reads: ["trick", "spot"],
  },
  long_ride_home: {
    // For who mixes, and for who rides: what she began a fight with is only hers for the next if she rides on with it till her line can win.
    suits: (c) => mixes(c.card) || rides(c.card),
    says: () => "Win after turn 1 and you start the next fight with the symbols of that line. If you could have won sooner, with those you had then.",
    did: (n) => `${n} in your line`,
    worth: (w) => 4 * w.symbol("spin"),
    reads: ["bar"],
  },
  cargo_shorts: {
    suits: (c) => holdsHand(c.card),
    says: (p) => `The cards left in your hand stay there. Draw ${p.cargoFirst} more on the first turn of a fight, and ${p.cargoFewer} fewer on every other.`,
    did: (n) => some(n, "card"),
    worth: (w, p) => (0.3 * w.turns + 0.5 * p.cargoFirst) * w.card,
  },
  blood_tape: {
    suits: (c) => costOf(c) >= 2 || bleeds(c.card),
    says: (p) => `Out of energy, you can still play cards, for ${p.bloodPer} health for each energy you are short.`,
    did: (n) => `\u2212${n} health`,
    worth: (w, p) => w.turns * Math.max(0.1, 1.2 * w.energy - 0.5 * p.bloodPer),
    reads: ["energy"],
  },
  dumpster_key: {
    tidies: true,
    says: (p) => `When you skip a card, you can pay ${p.keyCoin} coin to throw one of yours away.`,
    did: () => "Thrown away",
    // Half of what it was for nothing: she throws only what is worth the coin to her.
    worth: (w) => w.card,
    reads: ["coin"],
  },
  sponsors_sticker: {
    suits: (c) => costOf(c) >= 2,
    says: (p) => `Each fight takes ${p.stickerCoin} coin from you and gives ${p.stickerEnergy} more energy every turn.`,
    did: (n) => `\u2212${n} coin`,
    worth: (w, p) => w.turns * p.stickerEnergy * w.energy - 0.1 * p.stickerCoin,
    makes: ["energy"],
    reads: ["coin"],
  },
  knee_pads: {
    suits: (c) => bleeds(c.card),
    says: (_p, t) => fxSays(KNEE_PADS, t),
    did: blockUp,
    worth: (w) => w.hits * w.block,
    makes: ["block"],
    fx: KNEE_PADS,
  },
  double_set: {
    suits: (c) => landsAgain(c.card) || (isTrick(c.card) && costOf(c) === 0),
    says: () => "Your first landing each turn does not end it.",
    did: () => "Your turn goes on",
    // A turn's energy goes into two landings where it went into one: the second one's Block, Grip and fells come sooner.
    worth: (w) => 0.4 * w.turns * w.energy + 0.05 * w.turns * w.hits,
    reads: ["land"],
  },
  bolts: {
    suits: (c) => repeats(c.card) || (isTrick(c.card) && costOf(c) >= 2),
    says: (p) => `When you land, your last trick stays in the line with ${p.boltsTimes === 2 ? "twice" : `${numberWord(p.boltsTimes)} times`} its points.`,
    did: (n) => `${n} still in the line`,
    worth: (w, p) => Math.max(0, w.landings - 1) * (8 * p.boltsTimes * w.times * w.foe + w.symbol("spin")),
    reads: ["land", "trick"],
  },
  training_wheels: {
    suits: (c) => rides(c.card),
    says: (p) => `You can't wipe out, and each ride on this line adds ${p.wheelsRide} to your multiplier. It can't go over ${p.timesMost}, but each ride lifts that by ${p.timesRide}.`,
    did: (n) => (n > 1 ? `Stops at \u00d7${n}` : "Still up"),
    worth: (w, p) => 0.7 * w.rides + w.landings * w.ridden * p.wheelsRide * w.line * w.foe,
    reads: ["wipe-out"],
  },

  // ---- ways to build the deck ---------------------------------------------------------------------------------------------
  cleaver: {
    suits: (c) => landsAgain(c.card),
    says: (p) => `Each landing in a fight deals ${p.cleaver} more than the one before it.`,
    did: plus,
    worth: (w, p) => ((p.cleaver * w.landings * (w.landings + 1)) / 2) * w.foe,
    reads: ["land"],
  },
  grip_tape_halo: {
    suits: (c) => mixes(c.card),
    says: (p) => `Each kind in your line counts as ${p.halo === 1 ? "one" : numberWord(p.halo)} more than you have.`,
    did: (n) => some(n, "symbol"),
    // On a bar of two kinds, two more tricks and half the time one more spin.
    worth: (w, p) => w.landings * w.line * 0.75 * p.halo * w.foe,
    reads: ["bar", "land"],
  },
  thin_soles: {
    suits: (c) => costOf(c) === 0,
    says: (p) => `Draw ${p.thinDraw} more cards every turn. Lose ${p.thinHealth} of your most health.`,
    did: (n) => some(n, "card"),
    // Its health is spread over the fights that are left.
    worth: (w, p) => w.turns * p.thinDraw * w.card - p.thinHealth / 10,
  },
  bald_grip_tape: {
    suits: (c) => isOf("hands")(c.card),
    says: (p) => `Draw ${BALD[0]!.do[0]!.n} cards for every Grip you spend. Every ride spends one, hurt or not, or ${p.baldHealth} health in its place.`,
    did: (n) => some(n, "card"),
    worth: (w) => w.rides * (2 * w.card - 0.3 * w.grip),
    reads: ["grip", "ride"],
    fx: BALD,
  },
  best_trick_medal: {
    suits: (c) => speaksOfBefore(c.card) || (isTrick(c.card) && costOf(c) >= 2),
    says: () => "When you land, your biggest trick counts twice. “The trick before it” means your biggest trick.",
    did: plus,
    worth: (w) => w.landings * 10 * w.times * w.foe,
    reads: ["trick", "line", "land"],
  },
  pit_pass: {
    suits: (c) => rides(c.card),
    says: (p, t) => `${fxSays(PIT, t)} When they close in, every foe takes ${p.pitTimes === 2 ? "twice" : `${numberWord(p.pitTimes)} times`} the hit.`,
    did: (n) => `${n} to them`,
    // Two foes and a first hit or two, and a hit from each of them a turn.
    worth: (w, p) => (w.rides * 2 * 3 * p.pitTimes + (w.turns - 1) * 2 * PIT[0]!.do[0]!.n) * w.foe,
    reads: ["closing-in", "ride"],
    fx: PIT,
  },
  swellbow: {
    suits: (c) => falls(c.card),
    says: (p) => `Gain ${p.swellbow} Block when you wipe out, and on the turn after you are first hurt in a fight.`,
    did: blockUp,
    // Most of it meets a hit where she has just been hurt.
    worth: (w, p) => (0.5 * w.wipeOuts + 0.6) * p.swellbow * w.block,
    makes: ["block"],
    reads: ["wipe-out"],
    fx: SWELLBOW,
  },
  no_skating_sign: {
    names: "most",
    suits: (c, h) => filedAs(h.kinds[0]!)(c),
    wants: 0.4,
    says: () => "You are only offered the kind you hold most of, and cards of no kind.",
    did: () => "Only those",
    worth: (w) => 0.8 * w.card,
  },
  velvet_rope: {
    suits: (c) => rides(c.card),
    says: () => "The first time you ride on in a fight, nobody closes in, and the foe in front does nothing.",
    did: () => "Nobody past it",
    // The first closing in, and one foe's hit.
    worth: (w) => Math.min(1, w.rides) * 14,
    reads: ["closing-in", "ride"],
  },
  heavy_wheels: {
    names: "dear",
    suits: (c, h) => trickNow(c, h) && costOf(c) >= 2,
    says: (p) => `Your tricks have ${p.heavyLight} more points, or ${p.heavyPoints} more if their printed cost is ${p.heavyCost} or more.`,
    did: plus,
    // One such trick on half her turns, and lighter ones beside it.
    worth: (w, p) => w.turns * (0.5 * p.heavyPoints + (w.tricks - 0.5) * p.heavyLight) * w.times * w.foe,
    reads: ["trick"],
  },
  kicker: {
    suits: (c) => fightsCrowds(c.card),
    says: (p) => `What carries on past a foe you fell is ${p.kicker === 2 ? "doubled" : `multiplied by ${p.kicker}`}.`,
    did: plus,
    worth: (w, p) => 0.4 * w.landings * 8 * (p.kicker - 1) * w.foe,
    reads: ["land"],
  },

  sawdust: {
    suits: (c) => burnsBar(c.card) || rides(c.card),
    says: (_p, t) => fxSays(SAWDUST, t),
    did: (n) => `+${n} to the line`,
    // A symbol goes on most rides, and more where cards sell the bar; a landing's bar holds three or so.
    worth: (w) => ((w.rides + 0.5) * 8 + (w.landings - 1) * 6) * w.times * w.foe,
    makes: ["line"],
    reads: ["bar", "decay", "land"],
    fx: SAWDUST,
  },

  // ---- ways to change the whole run ---------------------------------------------------------------------------------------
  loose_trucks: {
    suits: (c) => falls(c.card) || costOf(c) >= 2,
    says: (p) => `${p.looseEnergy} more energy every turn. Each fight starts with a wipe-out.`,
    did: (n) => `+${n} energy`,
    // The first turn's goes on the fall, with its health.
    worth: (w, p, t) => (w.turns - 1) * p.looseEnergy * w.energy - 0.5 * t.wipeOut.hp,
    makes: ["energy", "wipe-out"],
  },
  twin_tail: {
    names: "free",
    // The first card of a turn costs one less with something Up the Sleeve, so a trick for 1 is one of these too.
    suits: (c, h) => trickNow(c, h) && paidFor(c, h) <= (h.blessings.includes("upTheSleeve") ? 1 : 0),
    says: () => "Your tricks that cost 0 happen twice.",
    did: () => "Twice",
    // One such trick a turn, more once she drafts for it.
    worth: (w) => w.turns * (4 * w.times * w.foe + w.symbol("spin")),
    reads: ["trick"],
  },
  pro_model: {
    names: "style",
    suits: (c) => isStyle(c.card),
    says: () => "Each fight starts with all your Styles in play.",
    did: (n) => (n === 1 ? "Out already" : `${n} out already`),
    worth: (w) => 1.5 * (w.energy + w.card),
  },
  crossed_ledger: {
    says: () => "What a foe hits you for, it owes you. Your next landing on it deals that much more.",
    did: plus,
    // One foe's share of what they hit her for on the turns before a landing.
    worth: (w) => 0.6 * w.landings * w.hits * w.foe,
    reads: ["land"],
  },
  worn_in_deck: {
    says: (_p, t) => fxSays(WORN_IN, t),
    did: () => "Two of each",
    // A lap in most fights of the small deck it is offered to: the four, and the step the kinds make.
    worth: (w) => 0.7 * (2 * KINDS.reduce((n, k) => n + w.symbol(k), 0) + 0.5 * w.line * w.foe),
    makes: ["bar"],
    fx: WORN_IN,
  },
  two_tone_deck: {
    // A fight that starts with three kinds on the bar never lands two.
    suits: (c, h) => h.startKinds <= 2 && h.kinds.slice(0, 2).some((k) => isOf(k)(c.card)),
    wants: 0.8,
    says: (p, t) => `A line with exactly two kinds adds ${figure(t.adds.kinds[2] + p.twoTone)} to the multiplier, not ${figure(t.adds.kinds[2])}.`,
    did: (n) => `+${figure(n)} to the multiplier`,
    worth: (w, p) => 0.5 * w.landings * w.line * p.twoTone * w.foe,
    reads: ["bar", "land"],
  },
  notched_deck: {
    says: (p) => `On turn 1, the last trick of a landing that fells a foe has ${p.notch} more points, for good.`,
    did: (n) => `+${n}, for good`,
    // A foe in every other first turn, on a few cards, over the fights still to come.
    worth: (w, p) => 0.75 * p.notch * w.times * w.foe,
    reads: ["land", "trick"],
  },
  hat_on_the_ground: {
    says: (p) => `Fights pay no coin. The landing that wins one pays you ${p.hatWin}.`,
    did: (n) => `+${n} coin`,
    worth: () => 0.5,
    reads: ["coin", "land"],
  },
  unbending_plate: {
    suits: (c) => c.card.block !== undefined,
    says: (p) => `Start each fight with ${p.plateBlock} Block. Your Block stays from turn to turn.`,
    did: (n) => `${n} Block stays`,
    worth: (w, p) => ((w.turns - 1) * 4 + p.plateBlock) * w.block,
    reads: ["block"],
  },
  bolt_cutters: {
    says: () => "On the map, you can go to any stop on the next row.",
    did: () => "Any stop",
    worth: (w) => 0.7 * w.card,
  },
  all_nighter: {
    suits: (c) => c.tier === 0,
    tidies: true,
    says: (p) => `At a Rest you fix ${numberWord(p.allNighter)} card${p.allNighter === 1 ? "" : "s"}. You can't patch yourself up there any more.`,
    did: (n) => `${n} fixed`,
    worth: (w) => 0.4 * w.card,
  },
  // Its rule is `wheel.ts`.
  no_brakes: {
    suits: mostHeld,
    wants: 0.4,
    says: () => "The kind of trick you start a turn with doesn't go stale that turn. The second of that kind counts twice, the third three times, and so on.",
    did: (n) => `Counts ×${n}`,
    // An ordinary deck saves a little more health by it than by the Heavy Wheels (docs/yard/only-skating/round.md): most of a trick more each turn.
    worth: (w) => w.turns * 0.87 * ((w.line / w.tricks) * w.times * w.foe + w.symbol("flip")),
    reads: ["trick", "stale"],
  },

  // ---- who came up out of the undercity with her (`company.ts`) -------------------------------------------------------------
  can_of_worms: {
    suits: (c) => c.card.rarity === "starter",
    // The owner, 2026-12-23: "also really strong because by the end it was pretty much giving me the emperor's own trick just for feeding it consistently."
    says: (p) => `It eats the first card you play each fight, for good. Every line starts with the symbols of its last ${numberWord(p.wormMeals)} meals.`,
    did: (n) => `${n} in your line`,
    // Its meals on every landing, a trick and a half in each; the cards they were are what it costs.
    worth: (w, p) => 1.5 * p.wormMeals * w.landings * w.symbol("grind") - 2 * w.card,
    makes: ["bar"],
  },
  finders_keepers: {
    suits: (c) => costOf(c) >= 2,
    says: (p) => `Each fight, it holds the dearest card you leave, till you play it. Then you have it every turn of that fight, and it goes off once more for each turn it waited, ${numberWord(p.keepTurns)} at most. Coin, health and a Fix come once.`,
    did: (n) => `${numberWord(n + 1)} times over`,
    // A card more every turn, and as good again for each turn it waited.
    worth: (w) => w.turns * w.card + 3 * w.turns * w.symbol("spin"),
    reads: ["energy"],
  },
  stamp_of_approval: {
    suits: (c) => isTrick(c.card) && costOf(c) >= 2,
    says: (p) => `As turn 1 ends, the first ${numberWord(p.stampCards)} cards of your line turn into copies of its last trick, for good. They're in your next hand. The last ${numberWord(p.stampFree)} copies are free.`,
    did: (n) => `${n} hatched`,
    // Five of her weakest turned into it by the middle of what is left of the run, each in her hand in half the fights, at no energy.
    worth: (w) => 5 * 0.5 * (9 * w.times * w.foe + 2 * w.symbol("spin") + w.energy),
    reads: ["land", "energy"],
  },

  // ---- good for anybody, and what it goes with is for her to find: no `names`, no `suits` (the owner, 2026-12-28, BRIEF 5.237) ----
  jammed_scoreboard: {
    says: () => "Every card you play after the first has at least as many points as the first.",
    did: plus,
    // Two cards behind the first in a landing, each lifted by about five.
    worth: (w) => w.landings * 10 * w.times * w.foe,
    reads: ["line"],
  },
  magazine_shin_guards: {
    says: () => "Block a hit takes off you is added to the line.",
    did: plus,
    // About a card's Block on every other turn, multiplied as she lands.
    worth: (w) => w.turns * 3 * w.times * w.foe,
    reads: ["block"],
  },
  tow_rope: {
    says: () => "The last foe you felled takes the next hit for you.",
    did: (n) => `takes ${n}`,
    // Of those who fall in a fight, two do so with somebody left to hit her.
    worth: (w) => 2 * TOWED_TAKES * w.hits,
    reads: ["closing-in"],
  },
  hand_me_downs: {
    says: () => "When you land, the symbols in your hand count too.",
    did: (n) => some(n, "symbol"),
    // Two cards she could not pay for, on most landings.
    worth: (w) => w.landings * 1.5 * (KINDS.reduce((n, k) => n + w.symbol(k), 0) / KINDS.length),
    reads: ["land", "bar"],
  },
};

/** A part's words by key at a tuning. */
export const partWords = (key: PartKey, t: LineTuning): string => PART_ROWS[key].says(t.parts, t);

/** The key a relic of the run is a part by, or null for one the line knows nothing of. */
export const partKey = (relic: string): PartKey | null => (PART_KEYS as readonly string[]).includes(relic) ? (relic as PartKey) : null;

/** A part of hers did something, by `n`: the screen lights it and says so, and the measures count it. A part that did nothing says nothing. */
export function partDid(es: EncSim, key: PartKey, n: number): void {
  if (n > 0) emitMech(es, LINE, LINE_EV.fired, n, () => `${es.game.content.relics[part(key)]?.name ?? key}: ${partWords(key, lineTuning(es.game))}`, { relic: part(key) });
}

/** A part of hers gives her Block, and is seen to. */
export function partBlock(es: EncSim, key: PartKey, n: number): void {
  addBlock(es, { unit: "player" }, n);
  partDid(es, key, n);
}
