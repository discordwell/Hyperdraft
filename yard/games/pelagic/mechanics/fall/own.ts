// A hunter's own rule (types.ts `OwnRule`): the one thing true in its hunt and in no other. It stands as data beside the
// hunter's turns (content/foes.ts) with the sentence that says it, and this file is the one place the fall acts on it: an
// entry a word, saying what the word does at each moment a rule can speak. The fall asks at those moments and knows no
// word by name, so a new word is an entry here and its shape in types.ts.
//
// The forecast needs nothing from here: it plays the turn, and the rule plays with it.

import type { ActionDef, EncSim, EnemyDef, EnemyState } from "../../../../packages/core/src/index.ts";
import { actionDef, andList, enemyByUid, enemyDef, enemyId, healEnemy, patternOf, turnUp } from "../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower, OwnRule, OwnWord, Was, Who } from "../types.ts";
import { COLOUR_WORD, COLOURS, FALL_EV } from "../types.ts";
import { foeOf, idOf } from "./data.ts";
import { strikePower, struck } from "./block.ts";
import { foeMark, foeRead, isKin, lastOf, leftOf, powerOf, smallest, stands, theHunter, topOf } from "./floor.ts";
import { HUNTS, TURNED, blotted, foeCause, foeGrows, goesWithout, growsNow, huntLeaves, joinsHunt, keptAway, onHealth, rakes, ruleCause, showMarks, shownAction, takesForm, turnsHunt, writtenFor } from "./foes.ts";
import { bodyOf, partsOf } from "./parts.ts";
import { blindNext, lostTo } from "./mana.ts";
import { ENDED, makeRoom, oneThing, tell } from "./queue.ts";
import { fallTuning } from "./tuning.ts";
import { cheaper, eatsSmallest, frees, goesIn, heldAtFirst, letsGoFirst, sink, swimOut, willSwimOut } from "./verbs/join.ts";
import { dearestNow, lies, moveCard } from "./verbs/card.ts";
import { BLIND, blindTo } from "./verbs/ground.ts";
import { numberWord } from "./words.ts";

/** The hunt with its hunter and the rule, as a word reads them. */
type At<R> = { readonly es: EncSim; readonly s: FallState; readonly e: EnemyState; readonly own: R };
/** What the rule counts, as the plate shows it: 5 of 7 food; 8 food where there is no end to it (`of` null). `each`: how much health one of them is, where they are of its health. */
export type OwnCount = { readonly n: number; readonly of: number | null; readonly what: "strikes" | "food" | "places" | "hits" | "toughness" | "arms" | "breaths" | "lights" | "followers" | "damage" | "health to go" | "health gained" | "off each hit" | "lamps" | "eaten"; readonly each?: number };

/** What it counts, beside the number: "1 follower", "3 followers", "2 of 7 breaths". */
export const countWhat = (c: OwnCount): string => (c.of === null && c.n === 1 ? c.what.replace(/s$/, "") : c.what);

/** The moments its rule may do something at, and what each hands it. */
type Moments = {
  /** The fight opens: her kit stands, and she has drawn nothing. */
  readonly opens: readonly [];
  /** Her turn starts: the new kin have come, and nothing is shown yet. */
  readonly starts: readonly [];
  /** She has drawn for the turn. */
  readonly drawn: readonly [];
  /** The hunter lost `lost` health of one hit, and stands. */
  readonly hurt: readonly [lost: number];
  /** The hunt's turn begins: the Sting is taken, and nothing has struck. */
  readonly begins: readonly [];
  /** One of hers has made its strikes, or the one it makes now, and all that set off is done: they took `lost` health off the hunter. */
  readonly struck: readonly [f: Follower, lost: number];
  /** A guard has met a strike of the hunter's, which came for `n` before any guard, and all that set off is done. `first`: it is the first of its turn. */
  readonly met: readonly [guard: Follower, n: number, sword: boolean, first: boolean];
  /** The hunter has eaten `n` food. */
  readonly ate: readonly [n: number];
  /** The hunter has swallowed one of hers, `n` toughness. */
  readonly swallowed: readonly [n: number, f: Follower];
  /** She inks, and `n` clouds come of it: one for each card, and for each time it happens. None has done anything yet. */
  readonly inked: readonly [n: number];
  /** A kin has sunk, and it is off the board. */
  readonly kinSank: readonly [who: Who, was: Was];
  /** One of hers has sunk of what the hunter did, and all that set off is done. */
  readonly sank: readonly [f: Follower];
  /** A strike of the hunter itself has taken `lost` health off her. */
  readonly reached: readonly [lost: number];
  /** It has fallen and risen again, and ate the `kin` that stood by it, `power` in all. */
  readonly rose: readonly [kin: number, power: number];
  /** Its brood makes the strikes of its other bodies `n` harder. */
  readonly broods: readonly [n: number];
  /** Every one of the hunt has had its turn: END TURN's forecast ends here. */
  readonly done: readonly [];
  /** The round is over. */
  readonly over: readonly [];
  /** A card of hers has hushed it just now (Says Who?). */
  readonly stilled: readonly [];
};
/**
 * The rule on the view. `count`: "5 of 7". `now`: what is so at this moment, said whole where the count does not say it.
 * `figure`: how far on it is, as its body shows it (skin/pool `Told.n`). `inside`: whom of hers it has swallowed, by their cards, in that order.
 * `until`: the turn it does by itself what it has not done yet; null where nothing waits so. `grown`: the health its rule has put on it.
 * `next`: what the count comes to by itself as this turn ends, as things stand; null where only the run of the turn says that.
 * `owes`: how hard each strike is that its rule adds, where it adds any. `ahead`: what its strikes of the next turn come for, one
 * by one, where its rule says so; null for a rule that does not, and before a turn without one.
 *
 * Of a boss, whose rule turns its fight once: `later` says how, and what comes then, until it has; `turned` is the first turn
 * that comes otherwise, null until it is known; `holder` is the follower that has his sword, and the power that gives it;
 * `at` is the health it turns at, where it turns at one and has not yet; `bled` is the health each of the two has lost this
 * turn, where his pack goes by it. `hushed`: for how many rounds more it does not count, this one with them, for a card of hers that hushed it; 0 while it counts.
 */
export type OwnView = {
  readonly word: OwnWord; readonly says: string; readonly count: OwnCount | null; readonly now: string | null; readonly figure: number | null; readonly next: number | null; readonly inside: readonly string[]; readonly until: number | null; readonly grown: number; readonly owes: number | null; readonly ahead: readonly number[] | null;
  readonly later: string | null; readonly turned: number | null; readonly holder: { readonly f: number; readonly n: number } | null;
  readonly at: number | null;
  readonly bled: { readonly her: number; readonly him: number } | null;
  readonly hushed: number;
};
type Word<R> = {
  /** Nothing of it can be hushed: its sentence only tells its turns, or what it says is done for good by now. */
  readonly idle?: "tells" | ((at: At<R>) => boolean);
  /**
   * What of it goes on while it does not count (Says Who?): what it did already stays, and what it keeps count of for later.
   * Nothing, where none is given. Its turn is then the one written, where it picks a form and none is given here.
   */
  readonly hushed?: Word<R>;
  readonly count?: (at: At<R>) => OwnCount | null;
  readonly now?: (at: At<R>) => string | null;
  /** Of a rule that turns its fight. `at`: a mark on the hunter's health, written for Hard, as it is at this difficulty. */
  readonly later?: (own: R, at: (hard: number) => number) => string;
  /** What its body shows of it is how it keeps her out or strikes this turn, so hushed it shows none of that. */
  readonly open?: true;
  /** Where it is not the count. */
  readonly figure?: (at: At<R>) => number;
  readonly until?: (at: At<R>) => number | null;
  /** What the count comes to as the turn ends, where the turn's end alone changes it. */
  readonly next?: (at: At<R>) => number;
  readonly owes?: (at: At<R>) => number;
  readonly ahead?: (at: At<R>) => readonly number[];
  /** Which form of its turn stands now, read as the turn is drawn, whenever the hunter is hit before the hunt's turn, and as that begins: the end of its action's id ("x3" of "turn_4_x3"), or null for the turn as written. */
  readonly form?: (at: At<R>) => string | null;
  /** The forms this turn of the hunter's must have (the check). */
  readonly forms?: (e: EnemyDef, own: R, turn: ActionDef) => readonly string[];
  /**
   * Whether its strikes hang on her orders now. They are then read off her turn played to its end (block.ts `strikesOn`),
   * and since each order may bring one or take one away, she may guard a strike that does not show.
   */
  readonly heeds?: (at: At<R>) => boolean;
  /** Her places now, of the `all` she has in any other hunt. */
  readonly places?: (at: At<R>, all: number) => number;
  /** The words of the log as it goes away, by what it counted. */
  readonly away?: (n: number) => string;
  /** How much of a blow of `n` lands on the hunter. `sting`: it is its Sting, which is no hit. */
  readonly takes?: (at: At<R>, n: number, sting: boolean) => number;
  /** No strike of this one finds it now, or reaches it, that comes for `n`. */
  readonly hides?: (at: At<R>, f: Follower, n: number) => boolean;
  /** It holds this kin of its out before her biggest striker, whoever that is; null for one that it holds aside, so that it steps before nobody. */
  readonly holdsOut?: (at: At<R>, kin: EnemyState) => boolean | null;
  /** Whom of these a careful player strikes with, the biggest of them first: what the game proposes is to be no trap. */
  readonly sends?: (at: At<R>, all: readonly Follower[]) => readonly Follower[];
  /** A guard hits it back, as it would a kin. */
  readonly bitten?: true;
  /** A kin's strike that no guard meets lands on her biggest, and what a kin's strike takes is gone for the fight. */
  readonly bites?: true;
  /** Whom a kin's strike goes at as it comes: Maren, the hunter, both or neither. */
  readonly goesAt?: (at: At<R>) => { readonly her: boolean; readonly him: boolean };
  /** How much harder every strike of the hunt is than it was written, by this rule. */
  readonly harder?: (at: At<R>) => number;
  /** What sinks of its kin leaves no food: the hunter has it. */
  readonly eatsDead?: true;
  /** Whether it has room to swallow whole what it sinks next, and hold it. */
  readonly keeps?: (at: At<R>) => boolean;
} & { readonly [M in keyof Moments]?: (at: At<R>, ...x: Moments[M]) => void };

/** The flag that keeps what the hunter has eaten in the fight, for a rule that counts it. */
export const EATEN = "own.eaten";
/** Of a hunter that strikes once for every `each` health it has: how many strikes that is. */
export const strikesLeft = (hp: number, each: number): number => Math.max(1, Math.ceil(hp / each));

/** How hard the hunter's hardest strike is in that turn as its turns are written, of those with such a word; 0 for none. */
const strikeIn = ({ es, s, e }: At<OwnRule>, turn: number, word: (flag: string) => boolean = () => true): number =>
  writtenFor(es, s, e, turn)?.effect.reduce((n, op) => (op.op === "attack" && (op.flags ?? []).some(word) ? Math.max(n, Number(op.amount)) : n), 0) ?? 0;
/** What the strikes of its next turn come for, with what they will have grown by then: "for 10, 5 and 3". */
function nextStrikes({ es, s, e }: At<OwnRule>, which: (flags: readonly string[]) => boolean = () => true): string {
  const turn = es.enc.turn + 1;
  // The arms that took hold in this turn count from the next.
  const more = foeRead(s, e.uid).growth + (s.flags[NEW_ARMS] ?? 0) + growsNow(s, foeOf(es.game, e.enemy)!, turn);
  return `for ${andList((writtenFor(es, s, e, turn)?.effect ?? []).flatMap((op) => (op.op === "attack" && which(op.flags ?? []) ? [String(Number(op.amount) + more)] : [])))}`;
}
const squeezes = (flags: readonly string[]): boolean => flags.includes("squeeze");
/** The same of the turn after this one, with what its strikes will have grown by then. */
function strikeNext(at: At<OwnRule>, word: (flag: string) => boolean): number {
  const { es, s, e } = at;
  const n = strikeIn(at, es.enc.turn + 1, word);
  return n === 0 ? 0 : n + foeRead(s, e.uid).growth + growsNow(s, foeOf(es.game, e.enemy)!, es.enc.turn + 1);
}
/** What it strikes for in the next turn as its turns are written, one by one, with what its strikes will have grown by then. */
function strikesAhead(at: At<OwnRule>): readonly number[] {
  const { es, s, e } = at;
  const turn = es.enc.turn + 1;
  const grown = foeRead(s, e.uid).growth + growsNow(s, foeOf(es.game, e.enemy)!, turn);
  return (writtenFor(es, s, e, turn)?.effect ?? []).flatMap((op) => (op.op === "attack" ? [Number(op.amount) + grown] : []));
}
const isSwallow = (op: ActionDef["effect"][number]): boolean => op.op === "mech" && op.ev === "swallow";
const swallowsIn = (a: ActionDef): boolean => a.effect.some(isSwallow);
/** The form of a turn it swallows on, without that. */
export const STILL = "still";
/** The next turn it swallows on, this one too. */
function swallowsOn({ es, s, e }: At<OwnRule>): number | null {
  for (let turn = es.enc.turn; turn < es.enc.turn + 12; turn++) if (writtenFor(es, s, e, turn)?.effect.some(isSwallow) === true) return turn;
  return null;
}
const strikesOf = (a: ActionDef): number => a.effect.filter((op) => op.op === "attack").length;
const strikesIn = (a: ActionDef): boolean => strikesOf(a) > 0;
/** The form of a turn in which her light goes out. */
export const IN_DARK = "dark";
/** What each strike of the hunter's has grown by since the fight began, on top of what is written. */
const grownBy = ({ s, e }: At<OwnRule>): number => foeRead(s, e.uid).growth;
/** How hard one of the strikes is that it is owed on top of its turn, at this difficulty: the last of the turn's form with one of them. `later`: in the turn after this one. */
function owedStrike(at: At<OwnRule>, later = false): number {
  const { es, s, e } = at;
  const pattern = patternOf(es.game, es, { actor: "enemy", uid: e.uid })!;
  const one = actionDef(pattern, pattern.actions.find((a) => a.id.endsWith("_x1"))!.id, es.run.difficulty).effect.findLast((op) => op.op === "attack");
  return (one?.op === "attack" ? Number(one.amount) : 0) + grownBy(at) + (later ? growsNow(s, foeOf(es.game, e.enemy)!, es.enc.turn + 1) : 0);
}
const WORDS: { readonly [W in OwnWord]: Word<Extract<OwnRule, { readonly word: W }>> } = {
  fewer: {
    // As many strikes as they show, however much health they lose: it is counted as she hushes them, and as each hushed turn starts.
    hushed: { stilled: (at) => WORDS.fewer.hushed!.starts!(at), starts: ({ s, e, own }) => void (s.flags[SHOWS] = strikesLeft(e.hp, own.each)), form: ({ s }) => `x${s.flags[SHOWS]}` },
    count: ({ e, own }) => ({ n: strikesLeft(e.hp, own.each), of: strikesLeft(e.maxHp, own.each), what: "strikes", each: own.each }),
    // Its strikes get stronger as well as fewer, and that is told a turn ahead.
    now: (at) => {
      const { es, s, e } = at;
      const next = strikeIn(at, es.enc.turn + 1);
      const now = strikeIn(at, es.enc.turn);
      return now > 0 && next > now ? `Next turn each strike is ${next + foeRead(s, e.uid).growth}.` : null;
    },
    ahead: strikesAhead,
    // At full health too: on Regular it has fewer to begin with than its turn as written.
    form: ({ e, own }) => `x${strikesLeft(e.hp, own.each)}`,
    forms: (e, own, turn) => (!strikesIn(turn) ? [] : Array.from({ length: strikesLeft(e.hardBaseHp ?? e.hp, own.each) }, (_, i) => `x${i + 1}`)),
    // Once its turn has begun it makes the strikes it began with.
    hurt: ({ es, s, e, own }, lost) => {
      const n = strikesLeft(e.hp, own.each);
      if (s.flags[HUNTS] !== 1 && n < strikesLeft(e.hp + lost, own.each)) tell(es, s, FALL_EV.fewer, n, { who: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  leaves: {
    count: ({ s, own }) => ({ n: s.flags[EATEN] ?? 0, of: own.at, what: "food" }),
    away: (n) => `the hunter has eaten ${n} food, and swims away`,
    ate: ({ es, s, e, own }, n) => {
      const all = (s.flags[EATEN] ?? 0) + n;
      s.flags[EATEN] = all;
      if (all >= own.at) huntLeaves(es, s, e, FALL_EV.away, all);
    },
  },
  ring: {
    count: ({ es, s, own }) => ({ n: ringLeft(es, s, own.least, es.enc.turn), of: fallTuning(es.game).floor, what: "places" }),
    // The ring is drawn in by so many places.
    figure: (at) => fallTuning(at.es.game).floor - floorNow(at.es, at.s),
    places: ({ es, own }, all) => ringPlaces(es.enc.turn, own.least, all),
    starts: ({ es, s, e, own }) => {
      const all = fallTuning(es.game).floor;
      // A place her own sign has closed is one the ring need not. After a hushed turn it closes from all of them, and meets as many of hers as have come into it.
      const { turn } = es.enc;
      const now = ringLeft(es, s, own.least, turn), was = hushedIn(s, turn - 1) ? signed(s, all) : ringLeft(es, s, own.least, turn - 1);
      if (now >= was) return;
      oneThing(es, s, () => {
        tell(es, s, FALL_EV.ring, now, { who: { e: e.uid }, cause: ruleCause("own") });
        for (let i = s.followers.length - now; i > 0; i--) makeRoom(s);
      });
    },
  },
  told: { idle: "tells" },
  // The food is counted once, as the hunt's turn begins: what her guards drop as they sink is for the turn after.
  smells: {
    count: ({ s }) => ({ n: s.fall, of: null, what: "food" }),
    heeds: ({ es }) => es.enc.turn > 1,
    begins: ({ es, s, e }) => {
      const a = shownAction(es, e);
      if (s.fall <= 0 || a === null || !strikesIn(a)) return;
      foeMark(s, e.uid).roused = s.fall;
      tell(es, s, FALL_EV.smells, s.fall, { who: { e: e.uid }, cause: ruleCause("own") });
    },
    over: ({ s, e }) => void delete foeMark(s, e.uid).roused,
  },
  // Counted once too: one that sinks before the first strike as it guards the second makes none of them weaker.
  crowds: {
    count: ({ s }) => ({ n: s.followers.length, of: null, what: "followers" }),
    heeds: ({ es }) => es.enc.turn > 1,
    begins: ({ es, s, e }) => {
      const a = shownAction(es, e);
      if (s.followers.length === 0 || a === null || !strikesIn(a)) return;
      foeMark(s, e.uid).roused = s.followers.length;
      tell(es, s, FALL_EV.crowds, s.followers.length, { who: { e: e.uid }, cause: ruleCause("own") });
    },
    over: ({ s, e }) => void delete foeMark(s, e.uid).roused,
  },
  arms: {
    open: true,
    // It is the number she weighs a striker by, and it stands in no strike that shows until one is sent.
    now: (at) => {
      const a = shownAction(at.es, at.e);
      return a === null || strikesIn(a) ? `Each of those is a light strike of ${owedStrike(at)}.` : "None of those this turn.";
    },
    owes: (at) => owedStrike(at),
    heeds: ({ es }) => es.enc.turn > 1,
    // How many arms are down: none while she gives orders, and with the forecast's turn ended as many as came. Who strikes once its own strikes have begun brings none (Stargazer).
    figure: (at) => (at.s.flags[HUNTS] === 1 ? (at.s.flags[CAME] ?? 0) : armsSent(at)),
    form: ({ s, own }) => (struck(s) === 0 ? null : `x${Math.min(own.most, struck(s))}`),
    forms: (_, own, turn) => (strikesIn(turn) ? Array.from({ length: own.most }, (_, i) => `x${i + 1}`) : []),
    begins: (at) => {
      const n = armsSent(at);
      if (n === 0) return;
      at.s.flags[CAME] = n;
      tell(at.es, at.s, FALL_EV.arms, n, { who: { e: at.e.uid }, cause: ruleCause("own") });
    },
  },
  // It has to come out of the mud to strike.
  buried: { hides: ({ s }) => s.flags[HUNTS] !== 1, bitten: true },
  // Those that are down from the start do nothing on turn 1.
  ribbons: {
    // Those that are down stay down, and no other comes.
    hushed: { form: (at) => WORDS.ribbons.form!(at) },
    count: ({ s, own }) => ({ n: armsDown(s, own.from), of: own.of, what: "arms" }),
    next: ({ s, own }) => (s.ledger.turn.inked > 0 ? armsDown(s, own.from) : Math.min(own.of, armsDown(s, own.from) + 1)),
    // Its turns are written as they come where she never inks.
    form: ({ es, s, own }) => (armsDown(s, own.from) >= Math.min(own.of, own.from + es.enc.turn - 1) ? null : `x${armsDown(s, own.from)}`),
    forms: (_, own, turn) => Array.from({ length: Math.max(0, strikesOf(turn) - own.from) }, (_x, i) => `x${own.from + i}`),
    inked: ({ es, s, e, own }) => {
      if (armsDown(s, own.from) < own.of) tell(es, s, FALL_EV.armStays, armsDown(s, own.from), { who: { e: e.uid }, cause: ruleCause("own") });
    },
    done: (at) => void (at.s.flags[DOWN] = WORDS.ribbons.next!(at)),
  },
  breath: {
    count: ({ s, own }) => ({ n: breathsLeft(s, own.at), of: own.at, what: "breaths" }),
    next: ({ s, own }) => breathsLeft(s, own.at) - 1,
    now: ({ es, s, own }) => {
      // Once the hunt has had its turn, that one's breath is gone.
      const last = es.enc.turn + breathsLeft(s, own.at) - (s.flags[HUNTS] === 1 ? 0 : 1);
      return last <= es.enc.turn ? UP_NOW : `It goes up for air after turn ${last}, and you win.`;
    },
    form: ({ s, own }) => (breathsLeft(s, own.at) === 1 ? GOES_UP : null),
    forms: (_, __, turn) => (strikesIn(turn) ? [GOES_UP] : []),
    met: (at, g, _n, _sword, first) => {
      const { es, s, e, own } = at;
      if (!first || !stands(s, g) || leftOf(es, s, g) <= 0) return;
      tell(es, s, FALL_EV.breath, breathsLeft(s, own.at) - 1, { who: { f: g.id }, foe: { e: e.uid }, cause: ruleCause("own") });
      breathes(at);
    },
    done: (at) => breathes(at),
  },
  feeds: {
    count: ({ s }) => ({ n: s.flags[FED] ?? 0, of: null, what: "health gained" }),
    // How many it has eaten.
    figure: ({ s, own }) => Math.ceil((s.flags[FED] ?? 0) / own.each),
    sank: ({ es, s, e, own }, f) => {
      const n = own.each;
      if (e.hp <= 0) return;
      // Regression (a player by hand, 2026-12-23): at full health it was fed for nothing, so whoever sank early cost her nothing.
      (e as { maxHp: number }).maxHp = Math.max(e.maxHp, e.hp + n);
      healEnemy(es, e.uid, n);
      s.flags[FED] = (s.flags[FED] ?? 0) + n;
      tell(es, s, FALL_EV.feeds, n, { who: { f: f.id }, was: lastOf(es, s, f), cause: ruleCause("own") });
    },
  },
  wards: {
    count: ({ es, own }) => ({ n: own.each * standing(es, own.kin), of: null, what: "off each hit" }),
    figure: ({ es, own }) => standing(es, own.kin),
    takes: ({ es, own }, n, sting) => (sting ? n : Math.max(0, n - own.each * standing(es, own.kin))),
  },
  curls: {
    open: true,
    now: ({ es, s }) => (shutNow(es, s) ? "It is curled up, and nothing hurts it this turn." : null),
    figure: ({ es, s }) => (shutNow(es, s) ? 1 : 0),
    takes: ({ es, s }, n) => (shutNow(es, s) ? 0 : n),
    struck: ({ es, s, e }, _, lost) => {
      if (lost <= 0 || s.flags[SHUT] === es.enc.turn + 1) return;
      s.flags[SHUT] = es.enc.turn + 1;
      tell(es, s, FALL_EV.curls, es.enc.turn + 1, { who: { e: e.uid }, cause: ruleCause("own") });
    },
    sends: ({ es, s }, all) => (shutNow(es, s) ? [] : all),
  },
  carries: {
    // What it holds stays at its side.
    hushed: { holdsOut: ({ own }, k) => (k.enemy === enemyId(idOf(own.kin)) ? null : false) },
    now: ({ es, s, own }) => (holdsOne(es, own.kin) ? null : `It has none, and picks up another as turn ${ownBack(es, s)!.turn} starts.`),
    holdsOut: ({ own }, k) => k.enemy === enemyId(idOf(own.kin)),
    // She has one whole turn of hers with nothing in the way.
    starts: ({ es, s, own }) => {
      const bare = s.flags[BARE];
      delete s.flags[BARE];
      if (holdsOne(es, own.kin)) return;
      if (bare === undefined || keptAway(es, s) || !joinsHunt(es, s, own.kin)) s.flags[BARE] = es.enc.turn;
    },
  },
  tall: {
    now: ({ es, own }) => `It takes a strike of ${reachOf(own, es.enc.turn)} now, ${reachOf(own, es.enc.turn + 1)} next turn.`,
    // How far it has got up.
    figure: ({ es }) => es.enc.turn - 1,
    hides: ({ es, own }, _, n) => n < reachOf(own, es.enc.turn),
    // Those who reach it with Shoal for each of the others who go.
    sends: ({ es, s, own }, all) => {
      let out = all;
      for (;;) {
        const live = out.filter((f) => strikePower(es, s, f, out.length - 1) >= reachOf(own, es.enc.turn));
        if (live.length === out.length) return out;
        out = live;
      }
    },
  },
  hooks: {
    met: ({ es, s, e }, g) => {
      if (!stands(s, g)) return;
      g.stunned = true;
      tell(es, s, FALL_EV.stuns, 0, { who: { f: g.id }, foe: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  slimes: {
    struck: (at, f, lost) => {
      if (lost > 0) slime(at, f);
    },
    met: (at, g) => slime(at, g),
  },
  keeps: {
    keeps: ({ s, own }) => holdsNow(s) < own.most,
    // Nothing to hurt out of it while it holds nobody.
    count: ({ s, own }) => (holdsNow(s) === 0 ? null : { n: Math.min(own.each, s.flags[LOOSE] ?? 0), of: own.each, what: "damage" }),
    now: ({ s, own }) => ((s.flags[LOOSE] ?? 0) >= own.each ? "The next one comes out when your floor has room." : holdsNow(s) >= own.most ? "It is full. The biggest comes out first." : holdsNow(s) > 1 ? "The biggest comes out first." : null),
    figure: ({ s }) => holdsNow(s),
    hurt: ({ es, s, e, own }, lost) => {
      if (holdsNow(s) === 0) return;
      s.flags[LOOSE] = (s.flags[LOOSE] ?? 0) + lost;
      letsLoose({ es, s, e, own });
    },
    starts: (at) => letsLoose(at),
  },
  sleeps: {
    // Awake there is nothing more to it. Asleep it sleeps on: nothing wakes it, and it puts nothing on.
    idle: ({ es, s }) => awake(es, s),
    hushed: { form: (at) => WORDS.sleeps.form!(at) },
    now: ({ es, s, own }) => (awake(es, s) ? "It is awake." : s.flags[WOKE] === undefined ? wakesSaid(own, es.enc.turn) : `It wakes on turn ${s.flags[WOKE]}.`),
    figure: ({ es, s }) => (awake(es, s) ? 1 : 0),
    until: ({ s, own }) => (s.flags[WOKE] === undefined ? Math.max(own.until, (s.flags[HUSH] ?? 0) + 1) : null),
    form: ({ es, s, own }) => (awake(es, s) ? `w${((es.enc.turn - s.flags[WOKE]!) % own.turns) + 1}` : null),
    // Its frenzy finds it awake.
    forms: (_, own, turn) => (turn.id === "turn_1" || !turn.id.startsWith("turn_") ? [] : Array.from({ length: own.turns }, (_, i) => `w${i + 1}`)),
    // On turn 1 nothing strikes, whatever wakes it.
    heeds: ({ es, s }) => es.enc.turn > 1 && s.flags[WOKE] === undefined,
    hurt: (at, lost) => {
      if (lost >= at.own.from) wakes(at, at.s.flags[HUNTS] === 1 ? at.es.enc.turn + 1 : Math.max(2, at.es.enc.turn));
    },
    starts: (at) => {
      if (at.es.enc.turn >= at.own.until) wakes(at, at.es.enc.turn);
    },
    // A turn it has slept through. Core has no verb for a foe's most health; its health rises by core's own.
    done: ({ es, s, e, own }) => {
      if (s.flags[WOKE] !== undefined) return;
      (e as { maxHp: number }).maxHp += own.fat;
      healEnemy(es, e.uid, own.fat);
      foeGrows(es, s, e.uid, own.harder);
      s.flags[FED] = (s.flags[FED] ?? 0) + own.fat;
      tell(es, s, FALL_EV.fattens, own.fat, { who: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  cap: {
    count: ({ e, own }) => ({ n: Math.ceil(e.hp / own.most), of: Math.ceil(e.maxHp / own.most), what: "hits", each: own.most }),
    // The bands it has lost.
    figure: ({ e, own }) => Math.ceil(e.maxHp / own.most) - Math.ceil(e.hp / own.most),
    takes: ({ own }, n) => Math.min(n, own.most),
  },
  cuts: {
    open: true,
    // As many teeth as strike it: none while she gives orders, and with the forecast's turn ended as many as she has told to.
    figure: ({ s }) => struck(s),
    struck: ({ es, s, e }, f, lost) => {
      if (lost > 0 && stands(s, f)) rakes(es, s, e, struck(s), [topOf(s, f)]);
    },
    sends: ({ es, s }, all) => {
      let out = all;
      for (;;) {
        const cut = struck(s) + out.length;
        const live = out.filter((f) => leftOf(es, s, f) > cut);
        if (live.length === out.length) return out;
        // One home, the thinnest, and the rest are cut by one less.
        const thin = out.reduce((a, b) => (leftOf(es, s, b) < leftOf(es, s, a) ? b : a));
        out = out.filter((f) => f !== thin);
      }
    },
  },
  jets: {
    open: true,
    count: ({ s, own }) => taken(s, own.most),
    now: ({ s, own }) => (stillTakes(s, own.most) === 0 ? "It is out of reach until your next turn." : null),
    figure: ({ s, own }) => (stillTakes(s, own.most) === 0 ? 1 : 0),
    takes: ({ s, own }, n) => Math.min(n, stillTakes(s, own.most)),
    hides: ({ s, own }) => stillTakes(s, own.most) === 0,
    hurt: (at, lost) => takes(at, at.own.most, lost),
    sends: ({ es, s, own }, all) => enoughFor(es, s, all, stillTakes(s, own.most)),
  },
  lights: {
    open: true,
    count: ({ es, s }) => ({ n: shining(es, s), of: null, what: "lights" }),
    now: ({ es, s, own }) => (shining(es, s) >= own.from ? "Nothing you do can find it now." : null),
    figure: ({ es, s, own }) => (shining(es, s) >= own.from ? 1 : 0),
    hides: ({ es, s, own }) => shining(es, s) >= own.from,
    // A Vent and a trick find it no more than a strike does.
    takes: ({ es, s, own }, n, sting) => (!sting && shining(es, s) >= own.from ? 0 : n),
  },
  // It has a light of its own, so what she inks hides nobody: it shows where she is.
  lamps: {
    // Those that were lit before go out with the turn they would have struck in.
    hushed: { starts: (at) => WORDS.lamps.starts!(at) },
    count: ({ s }) => ({ n: s.flags[LIT] ?? 0, of: null, what: "lamps" }),
    now: (at) => ((at.s.flags[LIT] ?? 0) === 0 ? null : `Next turn ${at.s.flags[LIT] === 1 ? "it strikes" : "each strikes"} for ${owedStrike(at, true)}.`),
    owes: (at) => owedStrike(at, true),
    form: ({ s, own }) => ((s.flags[LAMPS] ?? 0) === 0 ? null : `x${Math.min(own.most, s.flags[LAMPS]!)}`),
    forms: (_, own, turn) => (strikesIn(turn) ? Array.from({ length: own.most }, (_, i) => `x${i + 1}`) : []),
    inked: ({ es, s, e, own }, n) => {
      s.flags[LIT] = Math.min(own.most, (s.flags[LIT] ?? 0) + n);
      tell(es, s, FALL_EV.lamps, s.flags[LIT], { who: { e: e.uid }, cause: ruleCause("own") });
    },
    starts: ({ s }) => {
      s.flags[LAMPS] = s.flags[LIT] ?? 0;
      delete s.flags[LIT];
    },
  },
  tires: {
    idle: "tells",
    // -1 before it has come; then 0 with all its strength, and up to 2 as that goes, a little further every turn.
    figure: ({ es, e }) => {
      const strength = (a: ActionDef | null): number => (a?.effect ?? []).reduce((n, op) => n + (op.op === "attack" ? Number(op.amount) : 0), 0);
      const { actions } = patternOf(es.game, es, { actor: "enemy", uid: e.uid })!;
      const left = strength(shownAction(es, e)) / Math.max(...actions.map(strength));
      return es.enc.turn <= 1 ? -1 : 2 * (1 - left);
    },
    // It is what she weighs this turn by: how hard the next one is.
    now: (at) => ((next) => (next.length === 0 ? null : `Next turn it strikes for ${andList(next.map(String))}.`))(strikesAhead(at)),
  },
  holds: {
    // It swallows nobody: its turn without that.
    forms: (_, __, turn) => (swallowsIn(turn) ? [STILL] : []),
    hushed: { form: ({ es, s, e }) => ((a) => (a !== null && swallowsIn(a) ? STILL : null))(writtenFor(es, s, e, es.enc.turn)) },
    count: ({ s, own }) => ({ n: s.flags[HELD] ?? 0, of: own.at, what: "toughness" }),
    figure: ({ s, own }) => Math.min(5, Math.ceil((5 * (s.flags[HELD] ?? 0)) / own.at)),
    // Whom she makes the biggest is chosen a turn ahead.
    now: (at) => ((on) => (on === null ? null : on === at.es.enc.turn ? "It swallows this turn." : `It swallows on turn ${on}.`))(swallowsOn(at)),
    away: (n) => `the hunter holds ${n} toughness, and floats away`,
    swallowed: ({ es, s, e, own }, n, f) => {
      const all = (s.flags[HELD] ?? 0) + n;
      s.flags[HELD] = all;
      s.flags[`${INSIDE}${insideOf(s).length} ${f.key}`] = n;
      if (all >= own.at) huntLeaves(es, s, e, FALL_EV.away, all);
    },
  },
  barrels: {
    // Once all of them have had their turn, of those that lived through it, so whom it takes hangs on who guarded. Nobody in turn 1, and nobody while so many of them stand.
    done: ({ es, s, e, own }) => {
      const f = es.enc.turn <= 1 || standing(es, own.kin) >= own.most ? null : smallest(es, s);
      if (f === null) return;
      const was = lastOf(es, s, f);
      oneThing(es, s, () => {
        sink(es, s, f, foeCause(es, e.uid));
        if (!stands(s, f)) joinsHunt(es, s, own.kin, { who: { f: f.id }, was });
      });
    },
  },
  // One of them that sinks on a strike of hers is eaten before the hunt's turn, so its strikes hang on her orders.
  cannibal: {
    count: ({ s }) => ({ n: s.flags[DEAD] ?? 0, of: null, what: "eaten" }),
    eatsDead: true,
    heeds: ({ es }) => es.enc.turn > 1,
    now: (at) => ((at.s.flags[DEAD] ?? 0) === 0 ? null : `Each of those is a light strike of ${owedStrike(at)}.`),
    owes: (at) => owedStrike(at),
    form: ({ s, own }) => ((s.flags[DEAD] ?? 0) === 0 ? null : `x${Math.min(own.most, s.flags[DEAD]!)}`),
    forms: (_, own, turn) => (strikesIn(turn) ? Array.from({ length: own.most }, (_, i) => `x${i + 1}`) : []),
    kinSank: ({ es, s, e }, who, was) => {
      if (e.hp <= 0) return;
      if (blotted(es, s)) return goesWithout(es, s, e);
      s.flags[DEAD] = (s.flags[DEAD] ?? 0) + 1;
      takesForm(es, s, e);
      tell(es, s, FALL_EV.cannibal, s.flags[DEAD], { who, was, foe: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  bites: { bites: true },
  sword: {
    idle: ({ s }) => s.flags[TURNED] !== undefined,
    later: () => "Then he slashes three times or rams by turns, each turn stronger.",
    // One that looks at the sword and thinks of waiting has to know what the next one is.
    now: (at) => {
      // Without it he slashes with the stump on one turn and rams on the next, and each asks for other guards.
      if (at.s.flags[TURNED] !== undefined) {
        const ram = strikeNext(at, (f) => f === "heavy");
        return `His sword is broken. Next turn he ${ram > 0 ? `rams for ${ram}` : "slashes three times"}.`;
      }
      const has = (f: string): boolean => f === "sword";
      // Every turn of his once round. A player who has not met him is shown his turns without the sword (packages/sim).
      const { actions } = patternOf(at.es.game, at.es, { actor: "enemy", uid: at.e.uid })!;
      const from = actions.findIndex((_, i) => strikeIn(at, i + 1, has) > 0) + 1;
      if (from === 0) return null;
      return at.es.enc.turn < from ? `His sword comes every turn from turn ${from}.` : `Next turn his sword strikes for ${strikeNext(at, has)}.`;
    },
    figure: ({ s }) => (s.flags[TURNED] === undefined ? 0 : 1),
    met: ({ es, s, e }, g, n, sword) => {
      if (!sword || s.flags[TURNED] !== undefined || !s.followers.includes(g) || leftOf(es, s, g) <= 0) return;
      turnsHunt(es, s);
      s.flags[HOLDER] = g.id;
      s.flags[SWORD] = n;
      g.power += n;
      tell(es, s, FALL_EV.sword, n, { who: { f: g.id }, foe: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  mouth: {
    // In the turn her light goes out there are the strikes of the dark to stop, and after it nothing.
    idle: ({ es, s }) => (s.flags[TURNED] ?? Infinity) <= es.enc.turn,
    count: ({ es, s, e, own }) => (s.flags[TURNED] === undefined ? { n: Math.max(0, e.hp - onHealth(es, e, own.at)), of: e.maxHp - onHealth(es, e, own.at), what: "health to go" } : null),
    later: (own, at) => `At ${at(own.at)} health her light goes out, and all who struck her swim out. That turn she strikes ${numberWord(own.answers)} times more, then frenzies.`,
    // Regression (a stranger, 2026-12-24): Whisk was in there from the start and stayed as the others swam out, and nothing said why.
    now: ({ es, s, own }) => {
      const stays = (s.mouth ?? []).length > willSwimOut(s).length ? "She has Whisk in there until you beat her." : null;
      if (s.flags[TURNED] === undefined) return stays;
      const dark = s.flags[TURNED] > es.enc.turn && es.enc.turn > 1 ? `Her light is out: she strikes ${numberWord(own.answers)} times more this turn.` : "Her light is out.";
      return stays === null ? dark : `${dark} ${stays}`;
    },
    // How much of her light is left, of 5.
    figure: ({ es, s, e, own }) => (s.flags[TURNED] === undefined ? Math.ceil((5 * Math.max(0, e.hp - onHealth(es, e, own.at))) / (e.maxHp - onHealth(es, e, own.at))) : 0),
    opens: ({ es, s, e, own }) => heldAtFirst(es, s, own.holds, { e: e.uid }),
    // The turn her light goes out in: what she does in the dark comes on top of it. On turn 1 she strikes nothing, light or no light.
    form: ({ es, s }) => (s.flags[TURNED] === es.enc.turn + 1 ? IN_DARK : null),
    forms: (_, own, turn) => (strikesIn(turn) && !turn.id.startsWith("turned_") ? [IN_DARK] : []),
    heeds: ({ es, s }) => es.enc.turn > 1 && s.flags[TURNED] === undefined,
    // As many as put it out, and the others stand before what comes of that.
    sends: ({ es, s, e, own }, all) => (s.flags[TURNED] !== undefined ? all : enoughFor(es, s, all, e.hp - onHealth(es, e, own.at))),
    struck: ({ es, s, e }, f, lost) => {
      if (lost > 0 && s.flags[TURNED] === undefined) goesIn(es, s, f, { e: e.uid });
    },
    hurt: ({ es, s, e, own }) => {
      if (s.flags[TURNED] !== undefined || e.hp > onHealth(es, e, own.at)) return;
      turnsHunt(es, s);
      swimOut(es, s, { e: e.uid });
    },
  },
  // Whose blood they smell: what each of the two has lost since her turn started, his Sting too, read as each of the pack
  // strikes. Once he cannot stop bleeding he has bled in every turn, and whether she has is still hers to say.
  blood: {
    // His pack bites nobody. Those his blood called already come.
    hushed: { goesAt: () => ({ her: false, him: false }), starts: (at) => WORDS.blood.starts!(at) },
    later: (own, at) => `At ${at(own.at)} health he cannot stop bleeding: ${numberWord(own.more)} more of his pack come, and he frenzies.`,
    now: (at) => {
      const { es, s, own } = at;
      const [her, him] = [s.ledger.turn.bled > 0, s.ledger.turn.hunterbled > 0];
      const turned = s.flags[TURNED];
      if (turned === undefined) return her && him ? "You have both bled this turn." : him ? "He has bled this turn." : her ? "You have bled this turn." : null;
      if (turned > es.enc.turn) return `He cannot stop bleeding. Next turn ${numberWord(own.more)} more of his pack come, and he strikes ${nextStrikes(at)}.`;
      return `He cannot stop bleeding${standing(es, own.kin) === 0 ? ", but none of his pack is left" : ""}.${her ? " You have bled this turn." : ""}`;
    },
    // His blood brings more of them on the first of those turns.
    starts: ({ es, s, own }) => {
      if (s.flags[TURNED] === es.enc.turn) for (let i = 0; i < own.more; i++) joinsHunt(es, s, own.kin);
    },
    figure: ({ s }) => (s.flags[TURNED] === undefined ? 0 : 1),
    hurt: ({ es, s, e, own }) => {
      if (s.flags[TURNED] !== undefined || e.hp > onHealth(es, e, own.at)) return;
      turnsHunt(es, s);
      tell(es, s, FALL_EV.mad, own.more, { who: { e: e.uid }, cause: ruleCause("own") });
    },
    goesAt: ({ s }) => ({ her: s.ledger.turn.bled > 0, him: s.flags[TURNED] !== undefined || s.ledger.turn.hunterbled > 0 }),
  },
  clasp: {
    count: ({ s, own }) => ({ n: heldArms(s) + (s.flags[NEW_ARMS] ?? 0), of: s.flags[TURNED] === undefined ? own.at : own.most, what: "arms" }),
    later: (own) => `When ${numberWord(own.at)} of her ${numberWord(own.most)} arms hold you she lets go of Whisk, and frenzies: from then on she squeezes every turn, and no guard stops that.`,
    now: (at) => {
      const { es, s } = at;
      const turned = s.flags[TURNED];
      if (heldArms(s) === 0) return null;
      const harder = `All strikes are ${heldArms(s)} stronger, yours and hers.`;
      // How hard she will squeeze is what the fifth arm costs, so the forecast of the turn it takes hold in says it.
      return turned === undefined ? harder : turned > es.enc.turn ? `Whisk is out. Next turn she squeezes ${nextStrikes(at, squeezes)}, and strikes ${nextStrikes(at, (f) => !squeezes(f))}.` : `Whisk is out, and she squeezes. ${harder}`;
    },
    figure: ({ s }) => heldArms(s),
    opens: ({ es, s, e, own }) => heldAtFirst(es, s, own.holds, { e: e.uid }, true),
    reached: ({ es, s, e, own }) => {
      if (heldArms(s) + (s.flags[NEW_ARMS] ?? 0) >= own.most) return;
      s.flags[NEW_ARMS] = (s.flags[NEW_ARMS] ?? 0) + 1;
      tell(es, s, FALL_EV.clasp, heldArms(s) + s.flags[NEW_ARMS]!, { who: { e: e.uid }, cause: ruleCause("own") });
      if (s.flags[TURNED] === undefined && heldArms(s) + s.flags[NEW_ARMS]! >= own.at) turnsHunt(es, s);
    },
    // An arm that took hold in this turn counts from the next, so the strikes shown are the strikes that come.
    over: ({ es, s, e, own }) => {
      const n = s.flags[NEW_ARMS] ?? 0;
      if (n === 0) return;
      delete s.flags[NEW_ARMS];
      const had = heldArms(s);
      s.flags[ARMS] = had + n;
      foeMark(s, e.uid).growth += n;
      showMarks(es, s, e.uid);
      if (had < own.at && had + n >= own.at) letsGoFirst(es, s, { e: e.uid }, own.at);
    },
  },
  smallest: {
    // He eats nobody. What his second body takes in a turn stays as it is, and so does the turn he rises in.
    hushed: {
      takes: (at, n) => Math.min(n, mayTake(at)), hides: (at) => mayTake(at) === 0, hurt: (at, lost) => WORDS.smallest.hurt!(at, lost), sends: (at, all) => WORDS.smallest.sends!(at, all),
      starts: (at) => WORDS.smallest.starts!(at), begins: ({ s, e }) => void (foeMark(s, e.uid).roused = s.flags[PACK_NOW] ?? 0), rose: (at, kin, power) => WORDS.smallest.rose!(at, kin, power),
    },
    later: (own) => `When he falls he eats his pack and rises. Nothing more hurts him that turn, but he still strikes in it. From the next turn on he strikes three times and eats ${numberWord(own.risen)} creatures a turn, and one more for each of his pack that he ate as he fell. He takes ${own.jets} damage a turn at most.`,
    // Told a turn ahead, for any guard stops a heavy strike and only a thick one a light one. Not as "heavy" and "light": a
    // stranger (2026-12-24) read "light" and was hit for 19, 38 and 37.
    now: (at) => (at.s.risen ? `He has risen: he eats ${numberWord(at.own.risen + (at.s.flags[PACK] ?? 0))} a turn, and strikes 1 harder each turn. ${!rising(at.es, at.s) && mayTake(at) === 0 ? "He is out of reach until your next turn." : jetsSaid(at.own.jets)} ${strikeNext(at, (f) => f === "heavy") > 0 ? "Next turn any guard stops a strike of his." : "Next turn his strikes have Through."}` : null),
    // Of his second body: it jets off as the Long Arms do, so that nobody ends it in one turn.
    count: ({ es, s, own }) => (s.risen && !rising(es, s) ? taken(s, own.jets) : null),
    figure: ({ s, own }) => (s.risen ? own.risen + (s.flags[PACK] ?? 0) : 0),
    // A side that fells him with half its strikes would else fell him twice in a turn, and never meet what rose.
    takes: (at, n) => Math.min(n, mayTake(at)),
    hides: (at) => mayTake(at) === 0,
    hurt: (at, lost) => {
      if (at.s.risen) takes(at, at.own.jets, lost);
    },
    sends: (at, all) => enoughFor(at.es, at.s, all, Math.min(at.e.hp, mayTake(at))),
    // What he will eat hangs on who strikes, who sinks of it and who joins as her turn ends.
    heeds: ({ es }) => es.enc.turn > 1,
    // What he ate is in the strikes of one turn.
    starts: ({ s, e }) => void delete foeMark(s, e.uid).roused,
    begins: (at) => {
      const { es, s, e } = at;
      if (es.enc.turn <= 1) return;
      const meals = mealsOf(at);
      let gains = 0;
      if (meals > 0 && blotted(es, s)) goesWithout(es, s, e);
      else for (let i = meals; i > 0 && es.enc.outcome === null; i--) gains += eatsSmallest(es, s, e) ?? 0;
      const pack = s.flags[PACK_NOW] ?? 0;
      if (pack > 0) tell(es, s, FALL_EV.meal, pack, { foe: { e: e.uid }, cause: ruleCause("own") });
      foeMark(s, e.uid).roused = gains + pack;
    },
    rose: ({ s }, kin, power) => {
      s.flags[PACK] = kin;
      s.flags[PACK_NOW] = power;
    },
  },
  // What hers ate or burned this turn comes off his share, and not off the heap alone: one that eats takes a piece out of
  // his arms, and there is something to be done about him every turn.
  whale: {
    later: () => "When nothing is left of the whale he frenzies.",
    now: ({ s }) => (s.flags[TURNED] === undefined ? null : "Nothing is left of the whale. What sinks he eats."),
    // He reddens with what he has eaten, and is red all over once it is gone.
    figure: (at) => (at.s.flags[TURNED] === undefined ? Math.min(0.7, grownBy(at) / 20) : 1),
    // On turn 1 too he eats, but strikes nothing.
    heeds: ({ es }) => es.enc.turn > 1,
    begins: (at) => {
      const { es, s, e } = at;
      const n = shareOf(at);
      if (n > 0 && blotted(es, s)) return goesWithout(es, s, e);
      if (n > 0) {
        s.fall -= n;
        foeGrows(es, s, e.uid, mealGives(at.own, n));
        tell(es, s, FALL_EV.huntEats, n, { who: { e: e.uid }, cause: ruleCause("own") });
      }
      if (s.fall > 0 || s.flags[TURNED] !== undefined) return;
      turnsHunt(es, s);
      tell(es, s, FALL_EV.bare, 0, { who: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  // Two of her cards a turn would be a clock and no more: they lie open all through her turn, and what she does in it has
  // them back, whatever she would do else. One she draws or looks at is out of his ink by itself.
  inks: {
    later: () => "When your draw pile runs out he frenzies.",
    now: ({ s }) => (s.flags[TURNED] === undefined ? null : "Your draw pile has run out."),
    figure: ({ s }) => (s.flags[TURNED] === undefined ? 0 : 1),
    drawn: ({ es, s, own }) => {
      turnUp(es, own.cards);
      for (const [i, uid] of es.enc.piles.window.slice(0, own.cards).entries()) s.flags[`${UNDER}${i}`] = uid;
    },
    begins: ({ es, s, e, own }) => {
      const lie = underInk(es, s);
      if (lie.length > 0 && blotted(es, s)) goesWithout(es, s, e);
      else
        for (const [i, uid] of lie.entries()) {
          const lacks = Math.max(0, (i + 1) * own.each - s.ledger.turn.hunterbled);
          if (lacks > 0) {
            moveCard(es, s, uid, "floor");
            (s.inked ??= []).push(uid);
          }
          tell(es, s, lacks > 0 ? FALL_EV.covers : FALL_EV.clears, lacks, { who: { c: uid }, foe: { e: e.uid }, cause: ruleCause("own") });
        }
      const { piles } = es.enc;
      // Shuffled once more than as the fight opened, it had run out by then.
      if (s.flags[TURNED] !== undefined || (piles.window.length + piles.unseen.length > 0 && es.enc.shuffles <= 1)) return;
      turnsHunt(es, s);
      tell(es, s, FALL_EV.dry, 0, { who: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  steals: {
    // What he dropped as this turn was ending comes back all the same.
    idle: ({ es, s }) => (s.flags[TURNED] ?? Infinity) <= es.enc.turn,
    hushed: { begins: ({ es, s }) => { if (s.flags[TURNED] !== undefined) givesBack(es, s); } },
    later: (own, at) => `At ${at(own.at)} health he drops them all, and they cost you nothing. Then he frenzies.`,
    now: (at) => {
      const turned = at.s.flags[TURNED];
      return turned === undefined ? null : turned > at.es.enc.turn ? `He takes no more. Next turn he strikes ${nextStrikes(at)}.` : "He takes no more.";
    },
    figure: ({ s }) => s.loot?.length ?? 0,
    begins: (at) => {
      const { es, s, e } = at;
      // What he dropped as this turn was ending comes now, when the hand has been counted: none of it is over the limit.
      if (s.flags[TURNED] !== undefined) return givesBack(es, s);
      const uid = dearestNow(es, s);
      if (uid === null) return;
      moveCard(es, s, uid, "floor");
      (s.loot ??= []).push(uid);
      tell(es, s, FALL_EV.steals, s.loot.length, { who: { c: uid }, foe: { e: e.uid }, cause: ruleCause("own") });
    },
    hurt: ({ es, s, e, own }) => {
      if (s.flags[TURNED] !== undefined || e.hp > onHealth(es, e, own.at)) return;
      turnsHunt(es, s);
      tell(es, s, FALL_EV.drops, s.loot?.length ?? 0, { who: { e: e.uid }, cause: ruleCause("own") });
      if (s.flags[ENDED] !== 1) givesBack(es, s);
    },
  },
  parts: {
    // One that has fallen stays down, and how many they were is still known. What the brood does it does by itself.
    hushed: { form: (at) => WORDS.parts.form!(at), starts: (at) => WORDS.parts.starts!(at), hurt: (at, lost) => WORDS.parts.hurt!(at, lost), kinSank: (at, who, was) => WORDS.parts.kinSank!(at, who, was), harder: (at) => harderNow(at), broods: (at, n) => WORDS.parts.broods!(at, n) },
    now: (at) => ((n) => (n === 0 ? null : `Each strike is ${n} harder by now.`))(harderNow(at)),
    figure: ({ es, s }) => fallenOf(es, s),
    // One that she fells makes the strikes of this turn's hunt harder.
    heeds: ({ es }) => es.enc.turn > 1,
    harder: (at) => harderNow(at),
    form: ({ es, s }) => (bodyOf(es, s) === 0 ? DOWN_THERE : null),
    forms: () => [DOWN_THERE],
    // The others come as the fight opens, and all of them are one from then on.
    starts: ({ es, s }) => void (s.flags[BODIES] ??= 1 + partsOf(es, s).length),
    hurt: (at) => {
      if (at.s.flags[OWN_FELL] !== undefined || bodyOf(at.es, at.s) > 0) return;
      at.s.flags[OWN_FELL] = at.es.enc.turn;
      oneFell(at, { e: at.e.uid });
    },
    kinSank: (at, who, was) => oneFell(at, who, was),
    broods: (at, n) => {
      const { es, s, e } = at;
      s.flags[BROODED] = (s.flags[BROODED] ?? 0) + n + felled(es, s);
      tell(es, s, FALL_EV.broods, harderNow(at), { foe: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  // Nothing of hers is lost and nobody is hurt: it is mana that she may have now or next turn. So one spends as much on one
  // colour as on another, or all on one and next turn all on the other.
  blinds: {
    later: (own, at) => `At ${at(own.at)} health her second lamp opens, and she takes two colours at a time. Then she frenzies.`,
    now: ({ es, s }) => ((cs) => (cs.length === 0 ? null : `You are blind to ${andList(cs)} this turn: no mana from ${cs.length === 1 ? "it" : "them"}.`))(COLOURS.filter((c) => blindTo(es, s, c)).map((c) => COLOUR_WORD[c])),
    // What each of her lamps burns in: the colour she takes as things stand, 1 to 3 in their order and 0 for none, the second lamp's times 4.
    figure: ({ es, s }) => blindNext(es, s).reduce((n, c, i) => n + (COLOURS.indexOf(c) + 1) * 4 ** i, 0),
    begins: ({ es, s, e }) => {
      for (const c of blindNext(es, s)) {
        s.flags[`${BLIND}${c}`] = es.enc.turn + 1;
        tell(es, s, FALL_EV.blinds, lostTo(s, [c]), { who: { e: e.uid }, colour: c, cause: ruleCause("own") });
      }
    },
    hurt: ({ es, s, e, own }) => {
      if (s.flags[TURNED] !== undefined || e.hp > onHealth(es, e, own.at)) return;
      turnsHunt(es, s);
      tell(es, s, FALL_EV.secondLamp, 0, { who: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  // What counts is all that a turn of hers takes off it, and not the one blow that brought it there: so a Nip breaks nothing
  // by mistake, and whoever has waited for the great turn has all of it before the break. What is left is there twice.
  splits: {
    // Broken it has nothing more to it, and a half that has fallen stays down.
    idle: ({ s }) => s.flags[BODIES] !== undefined,
    hushed: { form: (at) => WORDS.splits.form!(at), hurt: (at, lost) => WORDS.splits.hurt!(at, lost), kinSank: (at, who, was) => WORDS.splits.kinSank!(at, who, was) },
    later: (own, at) => `It breaks if it has ${at(own.at)} health or less as your turn ends, and then both halves strike and it frenzies.`,
    now: ({ es, s }) => (s.flags[BODIES] === undefined ? null : fallenOf(es, s) === 0 ? "Both halves strike, and both must fall." : "One half is left."),
    figure: ({ s }) => (s.flags[BODIES] === undefined ? 0 : 1),
    form: ({ es, s }) => (s.flags[BODIES] !== undefined && bodyOf(es, s) === 0 ? DOWN_THERE : null),
    forms: (_, __, turn) => (turn.id.startsWith("turned_") ? [DOWN_THERE] : []),
    begins: ({ es, s, e, own }) => {
      if (s.flags[BODIES] !== undefined || e.hp > onHealth(es, e, own.at)) return;
      const left = e.hp;
      tell(es, s, FALL_EV.splits, left, { who: { e: e.uid }, cause: ruleCause("own") });
      joinsHunt(es, s, own.kin, undefined, left);
      // It strikes from the next turn on: nothing on the page could say of it in this one that it will.
      partsOf(es, s)[0]!.justIn = true;
      healEnemy(es, e.uid, left);
      s.flags[BODIES] = 2;
      turnsHunt(es, s);
    },
    hurt: ({ es, s, e }) => {
      if (s.flags[BODIES] === undefined || s.flags[OWN_FELL] !== undefined || bodyOf(es, s) > 0) return;
      s.flags[OWN_FELL] = es.enc.turn;
      tell(es, s, FALL_EV.partFell, 0, { who: { e: e.uid }, foe: { e: e.uid }, cause: ruleCause("own") });
    },
    kinSank: ({ es, s, e }, who, was) => {
      if (e.hp > 0) tell(es, s, FALL_EV.partFell, 0, { who, foe: { e: e.uid }, cause: ruleCause("own"), was });
    },
  },
};
/** How many colours the hunter blinds her to as its turn begins; 0 for one that does not. */
export function lampsNow(es: EncSim, s: FallState): number {
  if (hushedIn(s, es.enc.turn) || ownWritten(es, s)?.at.own.word !== "blinds") return 0;
  return (s.flags[TURNED] ?? Infinity) <= es.enc.turn ? 2 : 1;
}
/** The flags of a hunter of several bodies: how many they were, the turn its own fell, and how much harder the brood has made every strike. */
const BODIES = "own.bodies";
export const OWN_FELL = "own.fell";
const BROODED = "own.brooded";
/** The form of its turn once its own body is gone, and only the others do anything. */
export const DOWN_THERE = "down";
/** How many of its bodies have fallen. */
export const fallenOf = (es: EncSim, s: FallState): number => Math.max(0, (s.flags[BODIES] ?? 0) - partsOf(es, s).length - (bodyOf(es, s) > 0 ? 1 : 0));
/** As many of them as make the others harder: none while the rule is hushed. */
const felled = (es: EncSim, s: FallState): number => (hushedIn(s, es.enc.turn) ? 0 : fallenOf(es, s));
const harderNow = ({ es, s, own }: At<Extract<OwnRule, { readonly word: "parts" }>>): number => own.each * felled(es, s) + (s.flags[BROODED] ?? 0);
function oneFell(at: At<Extract<OwnRule, { readonly word: "parts" }>>, who: Who, was?: Was): void {
  if (at.e.hp > 0) tell(at.es, at.s, FALL_EV.partFell, harderNow(at), { who, foe: { e: at.e.uid }, cause: ruleCause("own"), ...(was === undefined ? {} : { was }) });
}
/** The flags that keep which cards of her draw pile lie under his ink this turn, by their place in it. */
const UNDER = "turn.under";
/** The cards of her draw pile under his ink, the next to be drawn first: those she has drawn or looked at since are out of it. */
export const underInk = (es: EncSim, s: FallState): readonly number[] => hushedIn(s, es.enc.turn) ? [] : es.enc.piles.window.filter((uid) => Object.entries(s.flags).some(([k, n]) => k.startsWith(UNDER) && n === (uid as number)));
/** How much of the whale he eats as the hunt's turn begins, as things stand. */
const shareOf = ({ s, own }: At<Extract<OwnRule, { readonly word: "whale" }>>): number => Math.min(s.fall, Math.max(0, own.each - s.ledger.turn.eaten - s.ledger.turn.burned));
/** What `n` food gives each strike of whoever eats it: 1 for each, and of the whale 1 for every `per`. */
export const mealGives = (own: OwnRule | undefined, n: number): number => (own?.word === "whale" ? Math.floor(n / own.per) : n);
/** Whether he eats of the whale this turn: his meal is told ahead as any hunter's is. */
export const ownFeeds = (es: EncSim, s: FallState): boolean => !hushedIn(s, es.enc.turn) && ownWritten(es, s)?.at.own.word === "whale";
/** All he took comes back to her hand, and costs nothing until it is cast. */
function givesBack(es: EncSim, s: FallState): void {
  for (const uid of s.loot?.splice(0) ?? []) {
    if (lies(es, uid, s) !== "floor") continue;
    moveCard(es, s, uid, "hand");
    cheaper(es, s, uid, { n: ALL_OF_IT, until: null });
    tell(es, s, FALL_EV.back, 1, { who: { c: uid }, cause: ruleCause("own") });
  }
}
/** More than any card costs. */
const ALL_OF_IT = 99;
/**
 * It lets one go for each "each" of damage it has taken, while her floor has room: one that came out onto a full floor would
 * sink another of hers. The rest wait inside.
 */
function letsLoose({ es, s, e, own }: At<Extract<OwnRule, { readonly word: "keeps" }>>): void {
  // One that is freed may hurt it as it joins.
  while (holdsNow(s) > 0 && (s.flags[LOOSE] ?? 0) >= own.each && s.followers.length < floorNow(es, s) && es.enc.outcome === null) {
    s.flags[LOOSE]! -= own.each;
    frees(es, s, { e: e.uid });
  }
  if (holdsNow(s) === 0) delete s.flags[LOOSE];
}
/** The flags that keep how many of her arms hold Maren, and how many took hold in this turn of hers. */
export const ARMS = "own.held-arms";
const NEW_ARMS = "own.new-arms";
export const heldArms = (s: FallState): number => s.flags[ARMS] ?? 0;
/** The flags that keep which follower has his sword, by its id (one that leaves and joins again has it still, join.ts), and the power it gives. */
export const HOLDER = "own.holder";
const SWORD = "own.sword";
/** The flags that keep how many kin he ate as he fell, and their power for the turn he fell in. */
export const PACK = "own.pack";
const PACK_NOW = "turn.pack";
/** Whether he has fallen in this turn and is on his way up again. */
const rising = (es: EncSim, s: FallState): boolean => s.risen && es.enc.turn < (s.flags[TURNED] ?? 0);
/** How much of what comes for him now may still land on him. */
const mayTake = ({ es, s, own }: At<Extract<OwnRule, { readonly word: "smallest" }>>): number => (rising(es, s) ? 0 : s.risen ? stillTakes(s, own.jets) : Infinity);
const jetsSaid = (most: number): string => `He takes ${most} damage a turn at most, then jets away.`;
/** How many he eats as the hunt's turn begins. In the turn he falls his pack is his meal, where he had one. */
function mealsOf({ es, s, own }: At<Extract<OwnRule, { readonly word: "smallest" }>>): number {
  const pack = s.flags[PACK] ?? 0;
  if (es.enc.turn >= (s.flags[TURNED] ?? Infinity)) return own.risen + pack;
  return pack > 0 ? 0 : 1;
}
/** The least strike that reaches one that stands taller each turn. */
export const reachOf = (own: { readonly at: number; readonly each: number }, turn: number): number => own.at + own.each * (turn - 1);
/** The flag that keeps how many arms came down on those that struck, once the hunt's turn has begun. */
const CAME = "turn.came";
/** How many come down as things stand: one for each that has struck, on a turn it strikes in. */
function armsSent({ es, s, e, own }: At<Extract<OwnRule, { readonly word: "arms" }>>): number {
  const a = shownAction(es, e);
  return a !== null && strikesIn(a) ? Math.min(own.most, struck(s)) : 0;
}
/** The flag that keeps how many of its arms are down, once a turn has ended. */
const DOWN = "own.down";
const armsDown = (s: FallState, from: number): number => s.flags[DOWN] ?? from;
/** The flag that keeps how many breaths it has spent. */
const SPENT = "own.spent";
const breathsLeft = (s: FallState, all: number): number => Math.max(0, all - (s.flags[SPENT] ?? 0));
/** What is said on the turn its last breath goes. */
export const UP_NOW = "It goes up for air this turn, and you win.";
/** The form of a turn that ends with its last breath. */
export const GOES_UP = "up";
function breathes({ es, s, e, own }: At<Extract<OwnRule, { readonly word: "breath" }>>): void {
  s.flags[SPENT] = (s.flags[SPENT] ?? 0) + 1;
  // One whose last strike was the end of Maren has won.
  if (breathsLeft(s, own.at) === 0 && es.run.hp > 0) huntLeaves(es, s, e, FALL_EV.air, es.enc.turn);
}
/** How many of its kin shine: one that is Dazzled does not. */
const shining = (es: EncSim, s: FallState): number => es.enc.enemies.filter((k) => isKin(es, k) && k.hp > 0 && foeRead(s, k.uid).dazzled <= 0).length;
/** The flags that keep how many clouds she has inked this turn, and how many the turn before: the lamps lit for the next turn, and those that strike in this one. */
export const LIT = "own.lit";
const LAMPS = "own.lamps";
/** The flag that keeps how many of its own dead it has eaten. */
export const DEAD = "own.dead";
/** The flag that keeps how much health those of hers that sank have given the hunter. */
const FED = "own.fed";
/** The flag that keeps the turn of hers through which the hunter is curled up. */
export const SHUT = "own.shut";
const shutNow = (es: EncSim, s: FallState): boolean => s.flags[SHUT] === es.enc.turn;
/** How many of that kin stand by it. */
const standing = (es: EncSim, kin: string): number => es.enc.enemies.filter((e) => e.enemy === enemyId(idOf(kin)) && e.hp > 0).length;
/** The flag that keeps how much health the hunter has lost this turn, of one that jets off once that is `most`: then it is out of reach until her next. */
export const TOOK = "turn.took";
function takes({ es, s, e }: At<OwnRule>, most: number, lost: number): void {
  s.flags[TOOK] = (s.flags[TOOK] ?? 0) + lost;
  if (stillTakes(s, most) === 0) tell(es, s, FALL_EV.jets, most, { who: { e: e.uid }, cause: ruleCause("own") });
}
/** Its slime on one of hers, unless it hangs there already. */
const slime = ({ es, s }: Pick<At<unknown>, "es" | "s">, f: Follower): void => {
  if (f.slimed === true || !stands(s, f)) return;
  f.slimed = true;
  tell(es, s, FALL_EV.slimes, powerOf(es, s, f), { who: { f: f.id }, cause: ruleCause("own") });
};
const taken = (s: FallState, most: number): OwnCount => ({ n: Math.min(most, s.flags[TOOK] ?? 0), of: most, what: "damage" });
const stillTakes = (s: FallState, most: number): number => Math.max(0, most - (s.flags[TOOK] ?? 0));
/** The first of these whose strikes come to `n` together. */
function enoughFor(es: EncSim, s: FallState, all: readonly Follower[], n: number): readonly Follower[] {
  let left = n;
  return all.filter((f) => left > 0 && ((left -= strikePower(es, s, f)), true));
}
/** The flag that keeps the turn of hers which the hunter began with nothing to hold before it. */
export const BARE = "own.bare";
const holdsOne = (es: EncSim, kin: string): boolean => standing(es, kin) > 0;
/** The flag that keeps how much toughness of hers the hunter holds, and one for each it swallowed: which it was, by its card, and its toughness. */
export const HELD = "own.held";
const INSIDE = "own.inside ";
const insideOf = (s: FallState): readonly string[] => Object.keys(s.flags).filter((k) => k.startsWith(INSIDE)).map((k) => k.slice(INSIDE.length)).sort((a, b) => parseInt(a) - parseInt(b)).map((k) => k.slice(k.indexOf(" ") + 1));
/** The flag that keeps how much it has been hurt since it last let one go, while it holds any. */
export const LOOSE = "own.loose";
/** How many of hers it holds. */
const holdsNow = (s: FallState): number => s.mouth?.length ?? 0;
/** The flag that keeps the first turn a hunter that slept strikes on, once something has woken it. */
export const WOKE = "own.woke";
/** What wakes a sleeper, and when it strikes then. Regression (two strangers, 2026-12-27): "a hit of 3 wakes it" was read as "it strikes from the next turn on", and it struck for 25. */
export const wakesSaid = (own: { readonly from: number; readonly until: number }, turn: number): string =>
  `A hit of ${own.from} or more wakes it${turn > 1 ? ", and it strikes at once" : " for turn 2"}. Else it wakes on turn ${own.until}.`;
/** Whether one that sleeps is awake in the turn that is played. */
const awake = (es: EncSim, s: FallState): boolean => es.enc.turn >= (s.flags[WOKE] ?? Infinity);
function wakes({ es, s, e }: At<OwnRule>, turn: number): void {
  if (s.flags[WOKE] !== undefined) return;
  s.flags[WOKE] = turn;
  tell(es, s, FALL_EV.wakes, turn, { who: { e: e.uid }, cause: ruleCause("own") });
}
/** All her places on turn 1, and one fewer each turn after it. */
export const ringPlaces = (turn: number, least: number, all: number): number => Math.max(Math.min(least, all), all - Math.max(0, turn - 1));
/** Of so many places, those her own signs leave open (No Vacancy), and those the ring leaves of them in a turn it counts in. */
const signed = (s: FallState, places: number): number => Math.min(places, s.signs?.left ?? places);
const ringLeft = (es: EncSim, s: FallState, least: number, turn: number): number => signed(s, ringPlaces(turn, least, fallTuning(es.game).floor));

/** The flag that keeps the last turn a card of hers hushes the hunter in (Says Who?), and how many strikes one shows then that strikes by its health. */
const HUSH = "own.hush";
const SHOWS = "turn.shows";
const hushedIn = (s: FallState, turn: number): boolean => turn <= (s.flags[HUSH] ?? 0);
/** A word while it does not count. */
const quietOf = (word: Word<OwnRule>): Word<OwnRule> => ({ ...(word.form === undefined ? {} : { form: () => null }), ...word.hushed });

/** The rule of the hunter that stands as it counts now, or null where it has none: every rule is asked for here. */
function ownNow(es: EncSim, s: FallState): ReturnType<typeof ownWritten> {
  const r = ownWritten(es, s);
  return r === null || !hushedIn(s, es.enc.turn) ? r : { word: quietOf(r.word), at: r.at };
}
/** The same whether it counts or not. */
function ownWritten(es: EncSim, s: FallState): { readonly word: Word<OwnRule>; readonly at: At<OwnRule> } | null {
  const uid = theHunter(es);
  const e = uid === null ? null : enemyByUid(es, uid);
  const own = e === null ? undefined : foeOf(es.game, e.enemy)?.own;
  return e === null || own === undefined ? null : { word: WORDS[own.word] as Word<OwnRule>, at: { es, s, e, own } };
}

// ---- what the fall asks --------------------------------------------------------------------------------------------------

/** What a card that hushes it for `n` rounds comes to: it stops it, or why there is nothing to stop. */
export type Hush = "stops" | "bare" | "tells" | "done" | "already";
export function ownHush(es: EncSim, s: FallState, n: number): Hush {
  const r = ownWritten(es, s);
  if (r === null) return "bare";
  const { idle } = r.word;
  if (idle === "tells") return "tells";
  return idle?.(r.at) === true ? "done" : hushedIn(s, es.enc.turn + n - 1) ? "already" : "stops";
}
/** Her card hushes it for `n` rounds, this one first. It then shows the turn it has without its rule. */
export function hushes(es: EncSim, s: FallState, n: number, cause: Cause): void {
  if (ownHush(es, s, n) !== "stops") return;
  const { e } = ownWritten(es, s)!.at;
  s.flags[HUSH] = es.enc.turn + n - 1;
  ownHears(es, s, "stilled");
  takesForm(es, s, e);
  tell(es, s, FALL_EV.hushes, s.flags[HUSH], { who: { e: e.uid }, cause });
}
/** The sentence on the hunter's plate, and what it counts. Hushed it says and counts what it did, and nothing of what it does now. */
export function ownShown(es: EncSim, s: FallState): OwnView | null {
  const r = ownWritten(es, s);
  if (r === null) return null;
  const hushed = hushedIn(s, es.enc.turn) ? s.flags[HUSH]! - es.enc.turn + 1 : 0;
  const count = r.word.count?.(r.at) ?? null;
  const turned = s.flags[TURNED] ?? null;
  return {
    word: r.at.own.word, says: r.at.own.says, count, now: hushed === 0 ? (r.word.now?.(r.at) ?? null) : null, figure: hushed > 0 && r.word.open === true ? 0 : (r.word.figure?.(r.at) ?? count?.n ?? null), next: ownNext(es, s),
    inside: r.word.keeps === undefined ? insideOf(s) : (s.mouth ?? []).map((f) => f.key), until: r.word.until?.(r.at) ?? null, grown: s.flags[FED] ?? 0, owes: r.word.owes?.(r.at) ?? null, ahead: r.word.ahead?.(r.at) ?? null,
    later: turned === null ? laterSaid(r.at.own, (hard) => onHealth(es, r.at.e, hard)) : null, turned, holder: swordOf(s),
    at: turned === null && r.word.later !== undefined && "at" in r.at.own ? onHealth(es, r.at.e, r.at.own.at) : null,
    bled: r.word.goesAt === undefined ? null : { her: s.ledger.turn.bled, him: s.ledger.turn.hunterbled },
    hushed,
  };
}
/** What the count has come to by the end of this turn, in the turn and once the hunt has had its own; null where the turn's end alone does not change it. */
export function ownNext(es: EncSim, s: FallState): number | null {
  const r = ownNow(es, s);
  return r?.word.next === undefined ? null : s.flags[HUNTS] === 1 ? r.word.count!(r.at)!.n : r.word.next(r.at);
}
/** Which of hers has his sword, and the power it gives; null while nobody does. */
export function swordOf(s: FallState): { readonly f: number; readonly n: number } | null {
  const f = s.flags[HOLDER];
  return f !== undefined && s.followers.some((x) => x.id === f) ? { f, n: s.flags[SWORD] ?? 0 } : null;
}
/** How a rule turns its fight and what comes then, or null for one that never does. */
export const laterSaid = (own: OwnRule, at: (hard: number) => number): string | null => (WORDS[own.word] as Word<OwnRule>).later?.(own, at) ?? null;
/** Only ever on a copy that is asked (play.ts `SO_FAR`): so many ghosts of the ink have come and still want a place. */
export const PLACELESS = "ink.placeless";
/** Places on her floor now: what a ring leaves of them, and what the signs she hung do. */
export function floorNow(es: EncSim, s: FallState): number {
  const all = fallTuning(es.game).floor;
  const r = ownNow(es, s);
  return signed(s, r?.word.places?.(r.at, all) ?? all) + (s.flags[PLACELESS] ?? 0);
}
/** The form of its turn that stands now, null for the turn as written; undefined where its rule picks none. */
export function ownForm(es: EncSim, s: FallState): string | null | undefined {
  const r = ownNow(es, s);
  return r?.word.form?.(r.at);
}
/** The kin its rule brings back, and the turn it comes on; null while one stands by it, or for a rule that brings none. */
export function ownBack(es: EncSim, s: FallState): { readonly turn: number; readonly kin: string } | null {
  const own = ownWritten(es, s)?.at.own;
  if (own?.word !== "carries" || holdsOne(es, own.kin)) return null;
  // It picks none up as a hushed turn starts.
  const turn = Math.max((s.flags[BARE] ?? es.enc.turn + 1) + 1, (s.flags[HUSH] ?? 0) + 1);
  // One that was to come as her next turn starts is a turn later for the ink.
  return { turn: turn === es.enc.turn + 1 && blotted(es, s) ? turn + 1 : turn, kin: own.kin };
}
/** The kin that come as its fight turns, and the turn they come on; null for a rule that brings none, before it turns and once they have come. */
export function ownBrings(es: EncSim, s: FallState): { readonly turn: number; readonly kin: readonly string[] } | null {
  const own = ownWritten(es, s)?.at.own;
  const turn = s.flags[TURNED];
  return own?.word !== "blood" || turn === undefined || turn <= es.enc.turn ? null : { turn, kin: Array.from({ length: own.more }, () => own.kin) };
}
/** Whether this strike of hers, that comes for `n`, does not find the hunter now, or does not reach it. */
export function ownHides(es: EncSim, s: FallState, f: Follower, n: number): boolean {
  const r = ownNow(es, s);
  return r?.word.hides?.(r.at, f, n) ?? false;
}
/** Whether the hunter holds this kin out before her biggest striker; null where it holds it aside. */
export function ownHoldsOut(es: EncSim, s: FallState, kin: EnemyState): boolean | null {
  const r = ownNow(es, s);
  return r?.word.holdsOut === undefined ? false : r.word.holdsOut(r.at, kin);
}
/** Whom of these a careful player strikes it with. */
export function ownSends(es: EncSim, s: FallState, all: readonly Follower[]): readonly Follower[] {
  const r = ownNow(es, s);
  return r?.word.sends?.(r.at, all) ?? all.filter((f) => r?.word.hides?.(r.at, f, strikePower(es, s, f)) !== true);
}
/** Whom a strike of the kin goes at. */
export const ownGoesAt = (es: EncSim, s: FallState): { readonly her: boolean; readonly him: boolean } => {
  const r = ownNow(es, s);
  return r?.word.goesAt?.(r.at) ?? { her: true, him: false };
};
/** Whether a guard hits the hunter back. */
export const ownBitten = (es: EncSim, s: FallState): boolean => ownNow(es, s)?.word.bitten === true;
/** Whether a kin's strike goes for her biggest, and what it takes stays gone. */
export const ownBites = (es: EncSim, s: FallState): boolean => ownNow(es, s)?.word.bites === true;
/** Whether the hunter eats what sinks of its own kin. */
export const ownEatsDead = (es: EncSim, s: FallState): boolean => ownNow(es, s)?.word.eatsDead === true;
/** Whether it swallows whole what it sinks next. */
export function ownKeeps(es: EncSim, s: FallState): boolean {
  const r = ownNow(es, s);
  return r?.word.keeps?.(r.at) ?? false;
}
/** How much harder every strike of the hunt is than it was written, by the hunter's own rule. */
export function ownHarder(es: EncSim, s: FallState): number {
  const r = ownNow(es, s);
  return r?.word.harder?.(r.at) ?? 0;
}
/** Whether the hunter is several bodies now, and each does its own (parts.ts). */
export function ownParts(es: EncSim, s: FallState): boolean {
  const word = ownWritten(es, s)?.at.own.word;
  return word === "parts" || (word === "splits" && s.flags[BODIES] !== undefined);
}
/** Whether the hunter sleeps, and nothing has woken it yet. */
export const ownAsleep = (es: EncSim, s: FallState): boolean => ownWritten(es, s)?.at.own.word === "sleeps" && s.flags[WOKE] === undefined;
/** Whether the hunter's strikes hang on her orders now. */
export function ownHeeds(es: EncSim, s: FallState): boolean {
  const r = ownNow(es, s);
  return r?.word.heeds?.(r.at) ?? false;
}
/** How much of a blow of `n` lands on the hunter. `sting`: it is its Sting. */
export function ownTakes(es: EncSim, s: FallState, n: number, sting: boolean): number {
  const r = ownNow(es, s);
  return r?.word.takes?.(r.at, n, sting) ?? n;
}
/** Whether the rule does something at that moment. */
export const ownWaits = (es: EncSim, s: FallState, moment: keyof Moments): boolean => ownNow(es, s)?.word[moment] !== undefined;
/** How the log says that a hunter has gone away by its own rule. It has gone by then. */
export function ownAway(es: EncSim, n: number): string {
  const own = es.enc.defeated.map((d) => foeOf(es.game, d.enemy)?.own).find((x) => x !== undefined);
  return (own === undefined ? undefined : (WORDS[own.word] as Word<OwnRule>).away?.(n)) ?? "the hunter goes away";
}
/** One of the rule's moments is here. */
export function ownHears<M extends keyof Moments>(es: EncSim, s: FallState, moment: M, ...x: Moments[M]): void {
  // As it counts again it sees the health its hunter was brought to meanwhile: a mark on it that was passed is passed now.
  if (moment === "starts" && s.flags[HUSH] === es.enc.turn - 1) ownHears(es, s, "hurt", 0);
  const r = ownNow(es, s);
  const does = r?.word[moment] as ((at: At<OwnRule>, ...x: Moments[M]) => void) | undefined;
  if (r !== null) does?.(r.at, ...x);
}
/** The forms this turn of the hunter's must have. */
export function ownForms(e: EnemyDef, own: OwnRule, turn: ActionDef): readonly string[] {
  return (WORDS[own.word] as Word<OwnRule>).forms?.(e, own, turn) ?? [];
}
