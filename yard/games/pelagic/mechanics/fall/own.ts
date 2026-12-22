// A hunter's own rule (types.ts `OwnRule`): the one thing true in its hunt and in no other. It stands as data beside the
// hunter's turns (content/foes.ts) with the sentence that says it, and this file is the one place the fall acts on it: an
// entry a word, saying what the word does at each moment a rule can speak. The fall asks at those moments and knows no
// word by name, so a new word is an entry here and its shape in types.ts.
//
// The forecast needs nothing from here: it plays the turn, and the rule plays with it.

import type { EncSim, EnemyDef, EnemyState } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import type { FallState, Follower, OwnRule, OwnWord } from "../types.ts";
import { FALL_EV } from "../types.ts";
import { foeOf } from "./data.ts";
import { theHunter } from "./floor.ts";
import { HUNTS, huntLeaves, ruleCause, shownAction } from "./foes.ts";
import { makeRoom, oneThing, tell } from "./queue.ts";
import { fallTuning } from "./tuning.ts";

/** The hunt with its hunter and the rule, as a word reads them. */
type At<R> = { readonly es: EncSim; readonly s: FallState; readonly e: EnemyState; readonly own: R };
/** What the rule counts, as the plate shows it: 5 of 7 food; 8 food where there is no end to it (`of` null). */
export type OwnCount = { readonly n: number; readonly of: number | null; readonly what: "strikes" | "food" | "places" | "arms" | "breaths" };

/** The moments its rule may do something at, and what each hands it. */
type Moments = {
  /** Her turn starts: the new kin have come, and nothing is shown yet. */
  readonly starts: readonly [];
  /** The hunter lost `lost` health, and stands. */
  readonly hurt: readonly [lost: number];
  /** The hunt's turn begins: the Sting is taken, and nothing has struck. */
  readonly begins: readonly [];
  /** A guard has met a strike of the hunter's, and all that set off is done. */
  readonly met: readonly [guard: Follower];
  /** The hunter has eaten `n` food. */
  readonly ate: readonly [n: number];
};
type Word<R> = {
  readonly count?: (at: At<R>) => OwnCount;
  /** Which form of its turn stands, read as the turn is drawn, whenever the hunter is hit before the hunt's turn, and as that begins: the end of its action's id ("x3" of "turn_4_x3"), or null for the turn as written. */
  readonly form?: (at: At<R>) => string | null;
  /** The forms every striking turn of this hunter's must have (the check). */
  readonly forms?: (e: EnemyDef, own: R) => readonly string[];
  /** Her places now, of the `all` she has in any other hunt. */
  readonly places?: (at: At<R>, all: number) => number;
  /** How much of a blow of `n` lands on the hunter. */
  readonly takes?: (at: At<R>, n: number) => number;
  /** No strike of hers finds it. */
  readonly hides?: true;
  /** A guard hits it back, as it would a kin. */
  readonly bitten?: true;
} & { readonly [M in keyof Moments]?: (at: At<R>, ...x: Moments[M]) => void };

/** The flag that keeps what the hunter has eaten in the fight, for a rule that counts it. */
export const EATEN = "own.eaten";
/** Of a hunter that strikes once for every `each` health it has: how many strikes that is. */
export const strikesLeft = (hp: number, each: number): number => Math.max(1, Math.ceil(hp / each));

const WORDS: { readonly [W in OwnWord]: Word<Extract<OwnRule, { readonly word: W }>> } = {
  fewer: {
    count: ({ e, own }) => ({ n: strikesLeft(e.hp, own.each), of: strikesLeft(e.maxHp, own.each), what: "strikes" }),
    // At full health too: on Regular it has fewer to begin with than its turn as written.
    form: ({ e, own }) => `x${strikesLeft(e.hp, own.each)}`,
    forms: (e, own) => Array.from({ length: strikesLeft(e.hardBaseHp ?? e.hp, own.each) }, (_, i) => `x${i + 1}`),
    // Once its turn has begun it makes the strikes it began with.
    hurt: ({ es, s, e, own }, lost) => {
      const n = strikesLeft(e.hp, own.each);
      if (s.flags[HUNTS] !== 1 && n < strikesLeft(e.hp + lost, own.each)) tell(es, s, FALL_EV.fewer, n, { who: { e: e.uid }, cause: ruleCause("own") });
    },
  },
  leaves: {
    count: ({ s, own }) => ({ n: s.flags[EATEN] ?? 0, of: own.at, what: "food" }),
    ate: ({ es, s, e, own }, n) => {
      const all = (s.flags[EATEN] ?? 0) + n;
      s.flags[EATEN] = all;
      if (all >= own.at) huntLeaves(es, s, e, FALL_EV.away, all);
    },
  },
  ring: {
    count: (at) => ({ n: floorNow(at.es, at.s), of: fallTuning(at.es.game).floor, what: "places" }),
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
  buried: { hides: true, bitten: true },
  ribbons: { count: ({ es, e, own }) => ({ n: (shownAction(es, e)?.effect ?? []).filter((op) => op.op === "attack").length, of: own.of, what: "arms" }) },
  breath: { count: ({ es, own }) => ({ n: Math.max(0, own.at - es.enc.turn + 1), of: own.at, what: "breaths" }) },
};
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
export function ownShown(es: EncSim, s: FallState): { readonly word: OwnWord; readonly says: string; readonly count: OwnCount | null } | null {
  const r = ownNow(es, s);
  return r === null ? null : { word: r.at.own.word, says: r.at.own.says, count: r.word.count?.(r.at) ?? null };
}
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
/** Whether a guard hits the hunter back. */
export const ownBitten = (es: EncSim, s: FallState): boolean => ownNow(es, s)?.word.bitten === true;
/** How much of a blow of `n` lands on the hunter. */
export function ownTakes(es: EncSim, s: FallState, n: number): number {
  const r = ownNow(es, s);
  return r?.word.takes?.(r.at, n) ?? n;
}
/** One of the rule's moments is here. */
export function ownHears<M extends keyof Moments>(es: EncSim, s: FallState, moment: M, ...x: Moments[M]): void {
  const r = ownNow(es, s);
  const does = r?.word[moment] as ((at: At<OwnRule>, ...x: Moments[M]) => void) | undefined;
  if (r !== null) does?.(r.at, ...x);
}
/** The forms this hunter's striking turns must have. */
export function ownForms(e: EnemyDef, own: OwnRule): readonly string[] {
  return (WORDS[own.word] as Word<OwnRule>).forms?.(e, own) ?? [];
}
