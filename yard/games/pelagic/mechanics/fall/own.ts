// A hunter's own rule (types.ts `OwnRule`): the one thing true in its hunt and in no other. It stands as data beside the
// hunter's turns (content/foes.ts) with the sentence that says it, and this file is the one place the fall acts on it: an
// entry a word, saying what the word does at each moment a rule can speak. The fall asks at those moments and knows no
// word by name, so a new word is an entry here and its shape in types.ts.
//
// The forecast needs nothing from here: it plays the turn, and the rule plays with it.

import type { ActionDef, EncSim, EnemyDef, EnemyState } from "../../../../packages/core/src/index.ts";
import { actionDef, enemyByUid, enemyDef, patternOf } from "../../../../packages/core/src/index.ts";
import type { FallState, Follower, OwnRule, OwnWord } from "../types.ts";
import { FALL_EV } from "../types.ts";
import { foeOf } from "./data.ts";
import { struck } from "./block.ts";
import { foeMark, foeRead, lastOf, leftOf, theHunter } from "./floor.ts";
import { HUNTS, TURNED, foeGrows, huntLeaves, joinsHunt, onHealth, ruleCause, showMarks, shownAction, turnsHunt } from "./foes.ts";
import { makeRoom, oneThing, tell } from "./queue.ts";
import { fallTuning } from "./tuning.ts";
import { eatsSmallest, frees, goesIn, heldAtFirst, rejoin, swimOut } from "./verbs/join.ts";
import { numberWord } from "./words.ts";

/** The hunt with its hunter and the rule, as a word reads them. */
type At<R> = { readonly es: EncSim; readonly s: FallState; readonly e: EnemyState; readonly own: R };
/** What the rule counts, as the plate shows it: 5 of 7 food; 8 food where there is no end to it (`of` null). `each`: how much health one of them is, where they are of its health. */
export type OwnCount = { readonly n: number; readonly of: number | null; readonly what: "strikes" | "food" | "places" | "hits" | "toughness" | "arms" | "breaths" | "damage" | "health to go"; readonly each?: number };

/** The moments its rule may do something at, and what each hands it. */
type Moments = {
  /** The fight opens: her kit stands, and she has drawn nothing. */
  readonly opens: readonly [];
  /** Her turn starts: the new kin have come, and nothing is shown yet. */
  readonly starts: readonly [];
  /** The hunter lost `lost` health, and stands. */
  readonly hurt: readonly [lost: number];
  /** The hunt's turn begins: the Sting is taken, and nothing has struck. */
  readonly begins: readonly [];
  /** One of hers has made its strikes, or the one it makes now, and all that set off is done: they took `lost` health off the hunter. */
  readonly struck: readonly [f: Follower, lost: number];
  /** A guard has met a strike of the hunter's, which came for `n` before any guard, and all that set off is done. */
  readonly met: readonly [guard: Follower, n: number, sword: boolean];
  /** The hunter has eaten `n` food. */
  readonly ate: readonly [n: number];
  /** The hunter has swallowed one of hers, `n` toughness. */
  readonly swallowed: readonly [n: number, f: Follower];
  /** One of hers has sunk of what the hunter did, and all that set off is done. */
  readonly sank: readonly [f: Follower];
  /** It has fallen and risen again, and ate the `kin` that stood by it, `power` in all. */
  readonly rose: readonly [kin: number, power: number];
  /** A strike of the hunt's has reached her, for `lost` health. */
  readonly reached: readonly [lost: number];
  /** The round is over. */
  readonly over: readonly [];
};
/**
 * The rule on the view. `count`: "5 of 7". `now`: what is so at this moment, said whole where the count does not say it.
 * `figure`: how far on it is, as its body shows it (skin/pool `Told.n`). `inside`: whom of hers it has swallowed, by their cards, in that order.
 * `until`: the turn it does by itself what it has not done yet; null where nothing waits so.
 *
 * Of a boss, whose rule turns its fight once: `later` says how, and what comes then, until it has; `turned` is the first turn
 * that comes otherwise, null until it is known; `holder` is the follower that has his sword.
 */
export type OwnView = {
  readonly word: OwnWord; readonly says: string; readonly count: OwnCount | null; readonly now: string | null; readonly figure: number | null; readonly inside: readonly string[]; readonly until: number | null;
  readonly later: string | null; readonly turned: number | null; readonly holder: number | null;
};
type Word<R> = {
  readonly count?: (at: At<R>) => OwnCount | null;
  readonly now?: (at: At<R>) => string | null;
  /** Of a rule that turns its fight. `at`: a mark on the hunter's health, written for Hard, as it is at this difficulty. */
  readonly later?: (own: R, at: (hard: number) => number) => string;
  /** Where it is not the count. */
  readonly figure?: (at: At<R>) => number;
  readonly until?: (at: At<R>) => number | null;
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
  /** How much of a blow of `n` lands on the hunter. */
  readonly takes?: (at: At<R>, n: number) => number;
  /** No strike of hers finds it. */
  readonly hides?: true;
  /** A guard hits it back, as it would a kin. */
  readonly bitten?: true;
  /** Whom a strike of its kin goes at now: her, as in any hunt, the hunter himself, both or neither. */
  readonly goesAt?: (at: At<R>) => { readonly her: boolean; readonly him: boolean };
  /** Whether it has room to swallow whole what it sinks next, and hold it. */
  readonly keeps?: (at: At<R>) => boolean;
} & { readonly [M in keyof Moments]?: (at: At<R>, ...x: Moments[M]) => void };

/** The flag that keeps what the hunter has eaten in the fight, for a rule that counts it. */
export const EATEN = "own.eaten";
/** Of a hunter that strikes once for every `each` health it has: how many strikes that is. */
export const strikesLeft = (hp: number, each: number): number => Math.max(1, Math.ceil(hp / each));

const strikesIn = (a: ActionDef): boolean => a.effect.some((op) => op.op === "attack");
const WORDS: { readonly [W in OwnWord]: Word<Extract<OwnRule, { readonly word: W }>> } = {
  fewer: {
    count: ({ e, own }) => ({ n: strikesLeft(e.hp, own.each), of: strikesLeft(e.maxHp, own.each), what: "strikes", each: own.each }),
    // Its strikes get stronger as well as fewer, and that is told a turn ahead.
    now: ({ es, s, e }) => {
      const pattern = patternOf(es.game, es, { actor: "enemy", uid: e.uid })!;
      const strike = (turn: number): number => {
        const id = pattern.opener[turn - 1];
        return id === undefined ? 0 : actionDef(pattern, id, es.run.difficulty).effect.reduce((n, op) => (op.op === "attack" ? Math.max(n, Number(op.amount)) : n), 0);
      };
      const next = strike(es.enc.turn + 1);
      return strike(es.enc.turn) > 0 && next > strike(es.enc.turn) ? `Next turn each strike is ${next + foeRead(s, e.uid).growth}.` : null;
    },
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
    count: (at) => ({ n: floorNow(at.es, at.s), of: fallTuning(at.es.game).floor, what: "places" }),
    // The ring is drawn in by so many places.
    figure: (at) => fallTuning(at.es.game).floor - floorNow(at.es, at.s),
    places: ({ es, own }, all) => ringPlaces(es.enc.turn, own.least, all),
    starts: ({ es, s, e, own }) => {
      const all = fallTuning(es.game).floor;
      const [was, now] = [ringPlaces(es.enc.turn - 1, own.least, all), ringPlaces(es.enc.turn, own.least, all)];
      if (now >= was) return;
      oneThing(es, s, () => {
        tell(es, s, FALL_EV.ring, now, { who: { e: e.uid }, cause: ruleCause("own") });
        for (let i = s.followers.length - now; i > 0; i--) makeRoom(s);
      });
    },
  },
  told: {},
  // The food is counted once, as the hunt's turn begins: what her guards drop as they sink is for the turn after.
  smells: {
    count: ({ s }) => ({ n: s.fall, of: null, what: "food" }),
    heeds: ({ es }) => es.enc.turn > 1,
    begins: ({ es, s, e }) => {
      const a = shownAction(es, e);
      if (s.fall <= 0 || a === null || !strikesIn(a)) return;
      s.flags[SMELT] = s.fall;
      foeMark(s, e.uid).growth += s.fall;
      showMarks(es, s, e.uid);
      tell(es, s, FALL_EV.smells, s.fall, { who: { e: e.uid }, cause: ruleCause("own") });
    },
    over: ({ es, s, e }) => {
      foeMark(s, e.uid).growth -= s.flags[SMELT] ?? 0;
      delete s.flags[SMELT];
      showMarks(es, s, e.uid);
    },
  },
  arms: {
    heeds: ({ es }) => es.enc.turn > 1,
    // How many arms are down: none while she gives orders, and with the forecast's turn ended as many as she has told to strike.
    figure: ({ s, own }) => Math.min(own.most, struck(s)),
    form: ({ s, own }) => (struck(s) === 0 ? null : `x${Math.min(own.most, struck(s))}`),
    forms: (_, own, turn) => (strikesIn(turn) ? Array.from({ length: own.most }, (_, i) => `x${i + 1}`) : []),
    begins: ({ es, s, e, own }) => {
      const a = shownAction(es, e);
      if (struck(s) > 0 && a !== null && strikesIn(a)) tell(es, s, FALL_EV.arms, Math.min(own.most, struck(s)), { who: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  buried: { hides: true, bitten: true },
  ribbons: { count: ({ es, e, own }) => ({ n: (shownAction(es, e)?.effect ?? []).filter((op) => op.op === "attack").length, of: own.of, what: "arms" }) },
  breath: { count: ({ es, own }) => ({ n: Math.max(0, own.at - es.enc.turn + 1), of: own.at, what: "breaths" }) },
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
    now: ({ es, s }) => (awake(es, s) ? "It is awake." : "It is asleep."),
    figure: ({ es, s }) => (awake(es, s) ? 1 : 0),
    until: ({ s, own }) => (s.flags[WOKE] === undefined ? own.until : null),
    form: ({ es, s, own }) => (awake(es, s) ? `w${((es.enc.turn - s.flags[WOKE]!) % own.turns) + 1}` : null),
    // Its frenzy finds it awake.
    forms: (_, own, turn) => (turn.id === "turn_1" || !turn.id.startsWith("turn_") ? [] : Array.from({ length: own.turns }, (_, i) => `w${i + 1}`)),
    // On turn 1 nothing strikes, whatever wakes it.
    heeds: ({ es, s }) => es.enc.turn > 1 && s.flags[WOKE] === undefined,
    hurt: (at) => wakes(at, at.s.flags[HUNTS] === 1 ? at.es.enc.turn + 1 : Math.max(2, at.es.enc.turn)),
    starts: (at) => {
      if (at.es.enc.turn >= at.own.until) wakes(at, at.es.enc.turn);
    },
  },
  cap: {
    count: ({ e, own }) => ({ n: Math.ceil(e.hp / own.most), of: Math.ceil(e.maxHp / own.most), what: "hits", each: own.most }),
    // The bands it has lost.
    figure: ({ e, own }) => Math.ceil(e.maxHp / own.most) - Math.ceil(e.hp / own.most),
    takes: ({ own }, n) => Math.min(n, own.most),
  },
  tires: {
    // -1 before it has come; then 0 with all its strength, and up to 2 as that goes, a little further every turn.
    figure: ({ es, e }) => {
      const strength = (a: ActionDef | null): number => (a?.effect ?? []).reduce((n, op) => n + (op.op === "attack" ? Number(op.amount) : 0), 0);
      const { actions } = patternOf(es.game, es, { actor: "enemy", uid: e.uid })!;
      const left = strength(shownAction(es, e)) / Math.max(...actions.map(strength));
      return es.enc.turn <= 1 ? -1 : 2 * (1 - left);
    },
  },
  holds: {
    count: ({ s, own }) => ({ n: s.flags[HELD] ?? 0, of: own.at, what: "toughness" }),
    figure: ({ s, own }) => Math.min(5, Math.ceil((5 * (s.flags[HELD] ?? 0)) / own.at)),
    away: (n) => `the hunter holds ${n} toughness, and floats away`,
    swallowed: ({ es, s, e, own }, n, f) => {
      const all = (s.flags[HELD] ?? 0) + n;
      s.flags[HELD] = all;
      s.flags[`${INSIDE}${insideOf(s).length} ${f.key}`] = n;
      if (all >= own.at) huntLeaves(es, s, e, FALL_EV.away, all);
    },
  },
  barrels: {
    sank: ({ es, s, own }, f) => joinsHunt(es, s, own.kin, { who: { f: f.id }, was: lastOf(es, s, f) }),
  },
  sword: {
    later: () => "Then he strikes three times a turn, each turn stronger.",
    now: ({ s }) => (s.flags[TURNED] === undefined ? null : "His sword is broken."),
    figure: ({ s }) => (s.flags[TURNED] === undefined ? 0 : 1),
    met: ({ es, s, e }, g, n, sword) => {
      if (!sword || s.flags[TURNED] !== undefined || !s.followers.includes(g) || leftOf(es, s, g) <= 0) return;
      turnsHunt(es, s);
      s.flags[HOLDER] = g.id;
      g.power += n;
      tell(es, s, FALL_EV.sword, n, { who: { f: g.id }, foe: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  mouth: {
    count: ({ es, s, e, own }) => (s.flags[TURNED] === undefined ? { n: Math.max(0, e.hp - onHealth(es, e, own.at)), of: e.maxHp - onHealth(es, e, own.at), what: "health to go" } : null),
    later: (own, at) => `At ${at(own.at)} health it goes out: all she holds swim out, and she frenzies.`,
    now: ({ s }) => (s.flags[TURNED] === undefined ? null : "Her light is out."),
    // How much of her light is left, of 5.
    figure: ({ es, s, e, own }) => (s.flags[TURNED] === undefined ? Math.ceil((5 * Math.max(0, e.hp - onHealth(es, e, own.at))) / (e.maxHp - onHealth(es, e, own.at))) : 0),
    opens: ({ es, s, e, own }) => heldAtFirst(es, s, own.holds, { e: e.uid }),
    struck: ({ es, s, e }, f, lost) => {
      if (lost > 0 && s.flags[TURNED] === undefined) goesIn(es, s, f, { e: e.uid });
    },
    hurt: ({ es, s, e, own }) => {
      if (s.flags[TURNED] !== undefined || e.hp > onHealth(es, e, own.at)) return;
      turnsHunt(es, s);
      swimOut(es, s, { e: e.uid });
    },
  },
  // Scratch: its heavy strike goes to whoever took most off it this turn, tapped or not, before any guard.
  hardest: {
    later: (own, at) => `At ${at(own.at)} health every strike goes to whoever struck it hardest.`,
    hurt: ({ es, s, e, own }) => { if (s.flags[TURNED] === undefined && e.hp <= onHealth(es, e, own.at)) turnsHunt(es, s); },
    struck: ({ s }, f, lost) => { if (lost > 0) s.flags[`turn.hard ${f.id}`] = (s.flags[`turn.hard ${f.id}`] ?? 0) + lost; },
  },
  // Scratch: at the end of a turn it charges all of hers leave and join again, as they first were.
  scatter: {
    later: (own, at) => `At ${at(own.at)} health it charges every turn.`,
    now: ({ es, s, own }) => (charges(es, s, own) ? "It charges this turn." : null),
    hurt: ({ es, s, e, own }) => { if (s.flags[TURNED] === undefined && e.hp <= onHealth(es, e, own.at)) turnsHunt(es, s); },
    over: ({ es, s, own }) => {
      if (!charges(es, s, own, es.enc.turn - 1)) return;
      for (const f of [...s.followers]) if (s.followers.includes(f)) oneThing(es, s, () => void rejoin(es, s, f, { cause: ruleCause("own") }));
    },
  },
  // Whose blood they smell: what each of the two has lost since her turn started, his Sting too, read as each of the pack strikes.
  blood: {
    later: (own, at) => `At ${at(own.at)} health his pack goes mad: it bites everyone who bled.`,
    now: ({ s }) => (s.flags[TURNED] === undefined ? null : "His pack is mad: it bites everyone who bled."),
    figure: ({ s }) => (s.flags[TURNED] === undefined ? 0 : 1),
    hurt: ({ es, s, e, own }, lost) => {
      s.flags[HE_BLED] = (s.flags[HE_BLED] ?? 0) + lost;
      if (s.flags[TURNED] !== undefined || e.hp > onHealth(es, e, own.at)) return;
      turnsHunt(es, s);
      tell(es, s, FALL_EV.mad, 0, { who: { e: e.uid }, cause: ruleCause("own") });
    },
    reached: ({ s }, lost) => void (s.flags[SHE_BLED] = (s.flags[SHE_BLED] ?? 0) + lost),
    goesAt: ({ es, s }) => {
      const [she, he] = [s.flags[SHE_BLED] ?? 0, s.flags[HE_BLED] ?? 0];
      if (es.enc.turn >= (s.flags[TURNED] ?? Infinity)) return { her: she > 0, him: he > 0 };
      return { her: she > he, him: he > she };
    },
  },
  smallest: {
    later: (own) => `When he falls he eats his pack and rises: then he eats ${numberWord(own.risen)} a turn, and one more for each he ate.`,
    now: (at) => (at.s.risen ? `He has risen: he eats ${numberWord(at.own.risen + (at.s.flags[PACK] ?? 0))} a turn, and strikes 1 harder each turn.` : null),
    figure: ({ s, own }) => (s.risen ? own.risen + (s.flags[PACK] ?? 0) : 0),
    // What he will eat hangs on who strikes, who sinks of it and who joins as her turn ends.
    heeds: ({ es }) => es.enc.turn > 1,
    // What he ate is in the strikes of one turn.
    starts: ({ es, s, e }) => {
      foeMark(s, e.uid).growth -= s.flags[FED] ?? 0;
      delete s.flags[FED];
      showMarks(es, s, e.uid);
    },
    begins: (at) => {
      const { es, s, e } = at;
      if (es.enc.turn <= 1) return;
      let gains = 0;
      for (let i = mealsOf(at); i > 0 && es.enc.outcome === null; i--) gains += eatsSmallest(es, s, e) ?? 0;
      const pack = s.flags[PACK_NOW] ?? 0;
      if (pack > 0) tell(es, s, FALL_EV.meal, pack, { foe: { e: e.uid }, cause: ruleCause("own") });
      s.flags[FED] = gains + pack;
      foeGrows(es, s, e.uid, gains + pack);
    },
    rose: ({ s }, kin, power) => {
      s.flags[PACK] = kin;
      s.flags[PACK_NOW] = power;
    },
  },
};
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
const charges = (es: EncSim, s: FallState, own: { readonly every: number }, turn = es.enc.turn): boolean => turn > 1 && ((turn >= 3 && (turn - 3) % own.every === 0) || turn >= (s.flags[TURNED] ?? Infinity));
/** The flags that keep how much the hunter and Maren have lost since her turn started. */
export const HE_BLED = "turn.hebled";
export const SHE_BLED = "turn.shebled";
/** The flag that keeps which follower has his sword, by its id; one that leaves and joins again has it still (join.ts). */
export const HOLDER = "own.holder";
/** The flags that keep how many kin he ate as he fell, their power for the turn he fell in, and what his meals have added to his strikes now. */
export const PACK = "own.pack";
const PACK_NOW = "turn.pack";
export const FED = "own.fed";
/** How many he eats as the hunt's turn begins. In the turn he falls his pack is his meal, where he had one. */
function mealsOf({ es, s, own }: At<Extract<OwnRule, { readonly word: "smallest" }>>): number {
  const pack = s.flags[PACK] ?? 0;
  if (es.enc.turn >= (s.flags[TURNED] ?? Infinity)) return own.risen + pack;
  return pack > 0 ? 0 : 1;
}
/** The flag that keeps how much toughness of hers the hunter holds, and one for each it swallowed: which it was, by its card, and its toughness. */
export const HELD = "own.held";
const INSIDE = "own.inside ";
const insideOf = (s: FallState): readonly string[] => Object.keys(s.flags).filter((k) => k.startsWith(INSIDE)).map((k) => k.slice(INSIDE.length)).sort((a, b) => parseInt(a) - parseInt(b)).map((k) => k.slice(k.indexOf(" ") + 1));
/** The flag that keeps how much it has been hurt since it last let one go, while it holds any. */
export const LOOSE = "own.loose";
/** How many of hers it holds. */
const holdsNow = (s: FallState): number => s.mouth?.length ?? 0;
/** The flag that keeps how much stronger the food it smells makes its strikes in the hunt's turn. */
export const SMELT = "turn.smelt";
/** The flag that keeps the first turn a hunter that slept strikes on, once something has woken it. */
export const WOKE = "own.woke";
/** Whether one that sleeps is awake in the turn that is played. */
const awake = (es: EncSim, s: FallState): boolean => es.enc.turn >= (s.flags[WOKE] ?? Infinity);
function wakes({ es, s, e }: At<OwnRule>, turn: number): void {
  if (s.flags[WOKE] !== undefined) return;
  s.flags[WOKE] = turn;
  tell(es, s, FALL_EV.wakes, turn, { who: { e: e.uid }, cause: ruleCause("own") });
}
/** All her places on turn 1, and one fewer each turn after it. */
export const ringPlaces = (turn: number, least: number, all: number): number => Math.max(Math.min(least, all), all - Math.max(0, turn - 1));

/** The rule of the hunter that stands and its word, or null where it has none. */
function ownNow(es: EncSim, s: FallState): { readonly word: Word<OwnRule>; readonly at: At<OwnRule> } | null {
  const uid = theHunter(es);
  const e = uid === null ? null : enemyByUid(es, uid);
  const own = e === null ? undefined : foeOf(es.game, e.enemy)?.own;
  return e === null || own === undefined ? null : { word: WORDS[own.word] as Word<OwnRule>, at: { es, s, e, own } };
}

// ---- what the fall asks --------------------------------------------------------------------------------------------------

/** The sentence on the hunter's plate, and what it counts. */
export function ownShown(es: EncSim, s: FallState): OwnView | null {
  const r = ownNow(es, s);
  if (r === null) return null;
  const count = r.word.count?.(r.at) ?? null;
  const turned = s.flags[TURNED] ?? null;
  const holder = s.flags[HOLDER];
  return {
    word: r.at.own.word, says: r.at.own.says, count, now: r.word.now?.(r.at) ?? null, figure: r.word.figure?.(r.at) ?? count?.n ?? null,
    inside: r.word.keeps === undefined ? insideOf(s) : (s.mouth ?? []).map((f) => f.key), until: r.word.until?.(r.at) ?? null,
    later: turned === null ? laterSaid(r.at.own, (hard) => onHealth(es, r.at.e, hard)) : null, turned, holder: holder !== undefined && s.followers.some((f) => f.id === holder) ? holder : null,
  };
}
/** How a rule turns its fight and what comes then, or null for one that never does. */
export const laterSaid = (own: OwnRule, at: (hard: number) => number): string | null => (WORDS[own.word] as Word<OwnRule>).later?.(own, at) ?? null;
/** Places on her floor now. */
export function floorNow(es: EncSim, s: FallState): number {
  const all = fallTuning(es.game).floor;
  const r = ownNow(es, s);
  return r?.word.places?.(r.at, all) ?? all;
}
/** The form of its turn that stands now, or null for the turn as written. */
export function ownForm(es: EncSim, s: FallState): string | null {
  const r = ownNow(es, s);
  return r?.word.form?.(r.at) ?? null;
}
/** Whether no strike of hers finds the hunter. */
export const ownHides = (es: EncSim, s: FallState): boolean => ownNow(es, s)?.word.hides === true;
/** Whom a strike of the kin goes at. */
export const ownGoesAt = (es: EncSim, s: FallState): { readonly her: boolean; readonly him: boolean } => {
  const r = ownNow(es, s);
  return r?.word.goesAt?.(r.at) ?? { her: true, him: false };
};
/** Scratch: who must meet this strike of the hunter's first, tapped or not. */
export function ownTurnsOn(es: EncSim, s: FallState, heavy: boolean): Follower | null {
  const r = ownNow(es, s);
  if (r === null || r.at.own.word !== "hardest" || (!heavy && es.enc.turn < (s.flags[TURNED] ?? Infinity))) return null;
  const all = s.followers.filter((f) => (s.flags[`turn.hard ${f.id}`] ?? 0) > 0).sort((a, b) => s.flags[`turn.hard ${b.id}`]! - s.flags[`turn.hard ${a.id}`]! || a.joined - b.joined);
  return all[0] ?? null;
}
/** Whether a guard hits the hunter back. */
export const ownBitten = (es: EncSim, s: FallState): boolean => ownNow(es, s)?.word.bitten === true;
/** Whether it swallows whole what it sinks next. */
export function ownKeeps(es: EncSim, s: FallState): boolean {
  const r = ownNow(es, s);
  return r?.word.keeps?.(r.at) ?? false;
}
/** Whether the hunter's strikes hang on her orders now. */
export function ownHeeds(es: EncSim, s: FallState): boolean {
  const r = ownNow(es, s);
  return r?.word.heeds?.(r.at) ?? false;
}
/** How much of a blow of `n` lands on the hunter. */
export function ownTakes(es: EncSim, s: FallState, n: number): number {
  const r = ownNow(es, s);
  return r?.word.takes?.(r.at, n) ?? n;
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
  const r = ownNow(es, s);
  const does = r?.word[moment] as ((at: At<OwnRule>, ...x: Moments[M]) => void) | undefined;
  if (r !== null) does?.(r.at, ...x);
}
/** The forms this turn of the hunter's must have. */
export function ownForms(e: EnemyDef, own: OwnRule, turn: ActionDef): readonly string[] {
  return (WORDS[own.word] as Word<OwnRule>).forms?.(e, own, turn) ?? [];
}
