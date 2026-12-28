// What the things' own rules say (2026-12-22): the line of each sign, in the log and the text game as it happens and on
// the page's marks before it does, and the sentences more than one thing's rule needs.

import type { Fire, FoeSign, SignKind, Slip } from "../../types.ts";
import { FETCH } from "./corgi.ts";
import { litIn } from "./gate_fire.ts";
import { BROOD } from "./gull.ts";
import { BLAST } from "./penguin.ts";
import { MEMORY } from "./scp_079.ts";

/** The card of his hand a thing is behind, and the one it goes to next, null for none. */
export type Behind = { readonly card: number; readonly name: string; readonly next: { readonly card: number; readonly name: string } | null };

/** The cage's event that carries a sign. */
export const SIGN = "sign";

/** Each kind of sign in words, one a line: who does it, what it does it to, and its number. */
const WORDS: Readonly<Record<SignKind, (x: { readonly who: string; readonly on: string; readonly n: number }) => string>> = {
  slips: ({ on }) => `${on} slips out between the bars as the door shuts.`,
  stepsOver: ({ on }) => `${on} steps over the bars as the door shuts.`,
  follows: ({ who }) => `${who} runs in right behind.`,
  shutsDoor: ({ who }) => `${who} shuts the cage's door.`,
  walksOut: ({ who, on, n }) => `${who} shuts the door ${n} ${n === 1 ? "bar" : "bars"} short, and ${on} walks straight out.`,
  noBars: ({ who, n }) => `${who} smashes the ${n === 1 ? "bar" : `${n} bars`} of your card.`,
  stepsOut: ({ on }) => `${on} steps back out of the other doorway as the door shuts.`,
  letOut: ({ on }) => `A bear of ${on}'s lets it out again as the door shuts.`,
  wearsDoor: ({ on }) => `${on} puts the door on and walks out in it.`,
  walksIn: ({ who }) => `Not one sound this turn, so ${who} is standing in the cage.`,
  rams: ({ who, n }) => `A door shut without ${who}, and he rams you for ${n}.`,
  strikes: ({ who, n }) => `${who} is right behind you, and hits you for ${n}.`,
  snaps: ({ who, n }) => `${who} has moved. It has you by the neck: ${n}.`,
  cuts: ({ who, on, n }) => `${who} hits you for ${n}: ${on} left in your hand.`,
  sits: ({ who }) => `${who} sits and stares, and does nothing.`,
  types: ({ who, on, n }) => `${who} plays ${on} back, and its noise lands again: Loud ${n}.`,
  barks: ({ on, n }) => `The barking makes the noise of ${on} land ${n} harder.`,
  rolls: ({ who, on, n }) => `${who} passes ${n} Fright on to ${on}.`,
  handsBack: ({ who, on }) => `${who} hands ${on} back to you.`,
  harder: ({ on, n }) => `${on} hits ${n} harder from now on.`,
  misses: ({ on }) => `Your card misses ${on}.`,
  forgets: ({ on, n }) => `${on} forgets all its Fright: ${n} gone.`,
  caps: ({ on, n }) => `${on} takes ${n} Fright, the most one card gives it.`,
  pulled: ({ who, on }) => `${who} takes ${on} back out of the cage.`,
  takes: ({ who, n }) => `${who} takes ${n} ${n === 1 ? "card" : "cards"} of yours.`,
  givesBack: ({ who, n }) => `You get ${n} ${n === 1 ? "card" : "cards"} back from ${who}.`,
  burns: ({ who }) => `${who} opens the last cell you shut.`,
  eatsInside: ({ who }) => `${who} takes the noise, so nothing in the cage hears it.`,
  eatsOutside: ({ who }) => `${who} takes the noise, so nothing loose hears it.`,
  stepsIn: ({ who, on }) => `${who} steps in front of ${on} and takes the card.`,
  swells: ({ on, n }) => `${on} swells: it pushes ${n} harder this turn.`,
  copies: ({ who, n }) => `${who} copies your card, and pushes ${n} harder from now on.`,
  overflows: ({ on, n }) => `One card too many for ${on}'s memory: it takes ${n} more Fright.`,
  comesUp: ({ who, on }) => `${who} comes up behind ${on}.`,
  ticks: ({ who, n }) => `${who} ticks off sign ${n} on his slip.`,
  blots: ({ who }) => `Your card doesn't fit, so ${who} starts his slip again.`,
  fills: ({ who }) => `The slip is full: ${who} writes it down, and makes no move.`,
  caught: ({ on, n }) => `Your card catches ${on} behind it: he takes ${n} more Fright.`,
  sinks: ({ who, on }) => `${who} sinks into the wall and takes ${on} with him.`,
  refines: ({ who, on }) => `${who} hands ${on} out upgraded, for this fight.`,
  doubles: ({ who, on, n }) => `${who} hands ${on} out as two, each Loud ${n} more, for this fight.`,
  wrecks: ({ who, on }) => `${who} grinds ${on} up. It's gone for this fight.`,
  feeds: ({ on, n }) => `The fire burns ${on}, which is gone for this fight, and he hits ${n} harder from now on.`,
  halves: ({ who, on }) => `${who} hands ${on} out with half its numbers, for this fight.`,
  leaves: ({ who, on }) => `${who} hands ${on} out as it was. It's upgraded already.`,
  winds: ({ who, n }) => `${who} winds up, and hits for ${n} next turn.`,
  windsLong: ({ who, n }) => `${who} winds up, and hits for ${n} the turn after next.`,
  lays: ({ who }) => `${who} lays an egg, and half of it goes into the egg.`,
  hatches: ({ who }) => `An egg of ${who} hatches.`,
  learns: ({ who, on }) => `${who} has seen ${on} now, so the next time it scares it half as much.`,
  chainOff: ({ who, n }) => `A chain comes off ${who}, and it pushes ${n} harder.`,
  throws: ({ who, n }) => `${who} throws the open lock at you for ${n}.`,
  leans: ({ who, n }) => `${who} pushes, and ${n} ${n === 1 ? "bar breaks" : "bars break"}.`,
  breaksIn: ({ who, n }) => `The bars give, and ${who} comes at you with all it pushes: ${n}.`,
  tomorrow: ({ who }) => `${who} waits, and runs in with your next turn's first card.`,
  pops: ({ who, n }) => `${who} pops, and the scream lands on everything else: Loud ${n}.`,
  eatsBar: ({ who, n }) => `${who} eats ${n === 1 ? "a bar" : `${n} bars`} of your cage.`,
  sorry: ({ who }) => `${who} has hurt you, and it's sorry: it walks into the cage by itself.`,
  topples: ({ on }) => `${on} falls over, and pays nothing.`,
  eatsMoney: ({ who, n }) => `${who} eats ${n} prize money of yours.`,
  coughsUp: ({ who, n }) => `${who} coughs up twice what it ate: ${n} prize money.`,
  politely: ({ who, n }) => `${who} waits, and its next explosion is ${n}.`,
  explodes: ({ who, n }) => `${who} explodes, and everyone else out there takes ${n} Fright.`,
  shoots: ({ who, on, n }) => `${who} shoots ${on} in the back: ${n} Fright.`,
  brings: ({ who }) => `One more gull comes out of ${who}.`,
  overIt: ({ on }) => `Your card goes over ${on}: there's only a cat down there.`,
  strips: ({ who, n }) => `${who} takes ${n} ${n === 1 ? "bar" : "bars"} of your card.`,
  drops: ({ who, n }) => `${n} ${n === 1 ? "card falls" : "cards fall"} out of ${who}'s full net, onto your discard pile.`,
  blanks: ({ who, on, n }) => `${who} takes ${n} Fright: ${on} left in your hand.`,
  fetches: ({ who, on, n }) => `${who} fetches: ${n} more Fright on ${on}, and it pushes ${FETCH.push} harder.`,
  butts: ({ who, on, n }) => `${who} butts ${on} as it runs in, and it pushes ${n} harder.`,
};

/** The uid of a card that a sign told ahead does not know: one he has yet to draw (forecast.ts `signsUnseen`). A deck's own start at 1. */
export const UNSEEN_CARD = 0;

/** A sign in words: `thing` and `cardAt` name one by its uid. */
export function signText(s: FoeSign, thing: (uid: number) => string, cardAt: (uid: number) => string): string {
  const card = (uid: number): string => (uid === UNSEEN_CARD ? "the card you draw" : cardAt(uid));
  const on = "thing" in s.on ? thing(s.on.thing) : "card" in s.on ? card(s.on.card) : "cards" in s.on ? (s.on.cards.length === 1 ? `${card(s.on.cards[0]!)} is` : `${s.on.cards.length} cards are`) : "";
  return WORDS[s.kind]({ who: thing(s.foe), on, n: (s.n ?? 0) * ("cards" in s.on ? s.on.cards.length : 1) });
}

/** The signs a thing already says by its own numbers: its push and its next hit, and what it winds up for; by the slip in its hand (sign-tips.ts `slipTip`); and by what it has eaten (`bellyTip`). */
export const IN_ITS_NUMBERS: readonly SignKind[] = ["coughsUp", "swells", "copies", "winds", "windsLong", "throws", "ticks", "blots", "fills", "lays", "hatches"];

/** Said of a thing that has got out as often as it can (rules.ts `wornOut`). */
const WORN = "It has got out twice and it's worn out, so it stays in.";

/** Said of a thing the next card he plays misses (cage/foes `misses`). */
const MISSES = "Your next card misses it.";

/** Whether a thing's memory is full, so that the next card he plays frightens it `TIMES` over (cage/foes/scp_079.ts). It counts none in the cage. */
export const isFull = (x: { readonly foe?: { readonly memory?: number }; readonly inCage: boolean }): boolean => !x.inCage && x.foe?.memory === MEMORY;

/** What a thing's memory holds, said while it counts. */
const memoryText = (x: Asking): readonly string[] =>
  x.foe?.memory === undefined || x.inCage ? [] : [isFull(x) ? "Its memory is full, so your next card frightens it three times over." : `Its memory holds ${x.foe.memory} of ${MEMORY} cards now.`];

/**
 * Said first of a thing that asks nothing in this room, though it does wherever else he meets it. The coordinator's
 * words, 2026-12-22, as one line. Regression (a player, the same day): the Researcher (the Researcher's rule) of Room for One More looked as it
 * does in any fight, and they planned their hand on its rolling the Fright on, which it does not do there.
 */
export const PLAIN = "In here only its Fright and its push count.";

/** The card a thing is behind, and the one it goes to next (cage/foes/scp_106.ts), by name. */
const behindText = (x: Asking): readonly string[] => {
  const at = x.foe?.behind;
  return at === undefined ? [] : [`He is behind ${at.name} now.${at.next === null ? "" : ` Play any other card, and he moves to ${at.next.name}.`}`];
};

/** What his slip asks for and how much of it is filled (cage/foes/scp_049.ts). */
const slipText = (x: Asking): readonly string[] => {
  const slip = x.foe?.slip;
  if (slip === undefined) return [];
  const { signs, filled } = slip;
  const so = filled === signs.length ? "all of it is filled" : (["none of it is filled", "the first is filled", "the first two are filled", "the first three are filled"] as const)[filled];
  return [`His slip asks for ${signs.map((s) => (s === "loud" ? "Loud" : s)).join(", ")}, and ${so}.`];
};

/**
 * Which card burns now, and what the fire would take from each of the hand (cage/foes/gate_fire.ts). Regression (a player, 2026-12-28): he held up a
 * card they had not played, and beside "the last card you played" nothing said why.
 */
const fireText = (x: Asking): readonly string[] => {
  const fire = x.foe?.fire;
  if (fire === undefined) return [];
  const lit = litIn(fire), takes = fire.hand.map((c) => `${c.n} from ${c.name}`);
  return [
    ...(lit === null ? [] : [fire.last === null ? `You have played no card that burns yet, so he takes the biggest number in your hand: ${lit.name} burns as the turn ends, for ${lit.n}.` : `${lit.name} burns as the turn ends, for ${lit.n}.`]),
    ...(takes.length === 0 ? [] : [`From your hand it would take ${takes.length === 1 ? takes[0]! : `${takes.slice(0, -1).join(", ")} and ${takes.at(-1)!}`}.`]),
  ];
};

/** How many cards SCP-173 still lets pass (cage/foes/scp_173.ts), while it is loose to move at all. */
export const letsSay = (cards: number): string => (cards === 0 ? "The next card you don't aim at it moves it." : `It lets ${cards === 1 ? "one more card" : `${cards === 2 ? "two" : "three"} more cards`} pass.`);
const letsText = ({ foe }: Asking): readonly string[] => (foe?.lets === undefined || foe.snaps === undefined ? [] : [letsSay(foe.lets)]);

/** What stands on one of the small fry now (penguin.ts, lizard.ts, gull.ts), a sentence. */
const fryText = ({ foe }: Asking): readonly string[] => [
  ...(foe?.grown === undefined ? [] : [`Its next explosion is ${BLAST.hit + foe.grown}.`]),
  ...(foe?.ate === undefined ? [] : [`It has eaten ${foe.ate.money}.`]),
  ...(foe?.brought === undefined ? [] : [foe.brought < BROOD ? `${BROOD - foe.brought} more can come.` : "No more come out of it."]),
];

type Asking = { readonly plain?: true; readonly foe?: { readonly grown?: number; readonly ate?: { readonly money: number }; readonly brought?: number; readonly says: string; readonly misses?: true; readonly memory?: number; readonly lets?: number; readonly snaps?: number; readonly behind?: Behind; readonly slip?: Slip; readonly fire?: Fire }; readonly worn?: true; readonly inCage: boolean };

/** What a thing asks of him, a sentence each, as its hover and the text game say it: its rule, what that does to his next card, and that it is worn out. */
export const asksText = (x: Asking): readonly string[] => [
  ...(x.plain === true ? [PLAIN] : []),
  ...(x.foe === undefined ? [] : [x.foe.says, ...(x.foe.misses === true ? [MISSES] : []), ...memoryText(x), ...letsText(x), ...behindText(x), ...slipText(x), ...fireText(x), ...fryText(x)]),
  ...(x.worn === true ? [WORN] : []),
];

/** For the wiki page of a thing that lets one out, itself or another: how that one stands once it is out. */
export const IS_OUT = "A thing that gets out this way is loose at half the Fright it breaks at, or at the Fright it had if that is less, with no extra push, and it makes its move that turn.";
export const WORN_OUT = "A thing gets out twice in a fight at most. After that it is worn out and stays in.";
