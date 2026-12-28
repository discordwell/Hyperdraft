// What the run owes and is owed (`TrainRun.owed`): what is still owed once a fight is over or an act begins, and its words.

import type { CaseTier, Game } from "../../../../packages/core/src/index.ts";
import { enemyDef } from "../../../../packages/core/src/index.ts";
import { CAST_FOES } from "../../content/events/cast.ts";
import { foe } from "../../content/keys.ts";
import type { Help, Owed, OwedKey, RiderKey } from "../../content/riders.ts";
import { OWED, RIDERS, helpOf, isOwed } from "../../content/riders.ts";
import type { Term, TrainRun } from "../types.ts";
import { ashTuning } from "../ash/tuning.ts";
import { ownWords } from "../train/own.ts";
import { trainTuning } from "../train/tuning.ts";

type Owing = NonNullable<TrainRun["owed"]>;

/** What is still owed once a fight of this tier is over. */
export const afterFight = (owed: Owing, tier: CaseTier): Owing =>
  Object.fromEntries(
    Object.entries(owed).flatMap(([key, term]) => {
      if (!("left" in term) || (term.hard === true && tier !== "elite")) return [[key, term]];
      return term.left > 1 ? [[key, { ...term, left: term.left - 1 }]] : [];
    }),
  );

/** What is still owed in an act: what was owed to one before it is over. */
export const inAct = (owed: Owing, act: number): Owing => Object.fromEntries(Object.entries(owed).filter(([, term]) => !("act" in term) || term.act >= act));

/** The run with one more thing owed. Owed twice, it runs as long as the later says. */
export const owing = (r: TrainRun, key: OwedKey, term: Term): TrainRun => ({ ...r, owed: { ...r.owed, [key]: term } });

/** The run with one thing owed no more. */
export function paidOff(r: TrainRun, key: OwedKey): TrainRun {
  const { [key]: _gone, ...left } = r.owed ?? {};
  return { ...r, owed: left };
}

/** Which fights a term names: "the next fight", "every hard fight left in this act". */
export function fightsOfTerm(term: Term): string {
  if ("run" in term) return "every fight from here on";
  const fight = term.hard === true ? "hard fight" : "fight";
  if ("act" in term) return `every ${fight} left in this act`;
  return term.left === 1 ? `the next ${fight}` : `each of the next ${term.left} ${fight}s`;
}

const capital = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1);

/** What someone aboard does, as a pick-up and the chart say it. */
export const carriedWords = (game: Game, c: Help): string => ownWords(c.says, c.rules, { face: "coupled", t: trainTuning(game), ash: ashTuning(game), place: null, cows: 0 });

/** Whose a rider's carriage is: "Nell's", "The Old Milkers'". */
export const ownersName = (name: string): string => (name.endsWith("s") ? `${name}'` : `${name}'s`);

/** What a rider's own carriage does, in its sentence; null for one that has no rule. */
export const carriageWords = (game: Game, key: RiderKey): string | null => ((c) => (c === undefined ? null : carriedWords(game, c)))(RIDERS[key].carriage);

/** The same behind whose it is, as a line of the text game: "Nell's: whenever you couple another card, the card here activates again." */
export const whoseSaid = (whose: string, says: string): string => `${whose}: ${says.slice(0, 1).toLowerCase()}${says.slice(1)}`;

/**
 * Buck's carriage, where the riders have their own and the run was dealt a rule for it: its name, whose rule it has and what that does. Null for a plain one.
 * Regression (played through, 28 December 2026): while the Hangman had it, the run's line still said what it does as if it were on the train.
 */
export function bucksSaid(game: Game, r: Pick<TrainRun, "bucks" | "backCar"> | null): { readonly name: string; readonly rider: RiderKey; readonly says: string } | null {
  const rider = r?.bucks;
  const says = rider === undefined || !trainTuning(game).ridersCarriages ? null : carriageWords(game, rider);
  const gone = r?.backCar === "taken" && trainTuning(game).backCar === "short";
  return rider === undefined || says === null ? null : { name: gone ? `${BUCKS}, which the Hangman has` : BUCKS, rider, says };
}
/** What the page calls it. */
export const BUCKS = "Buck's carriage";

/** What a rider does for the run, as a Pick-up and the text game say it: where she has a carriage of her own, what it does, then what else she does. */
export function riderWords(game: Game, key: RiderKey): string {
  const own = trainTuning(game).ridersCarriages;
  const carriage = own ? carriageWords(game, key) : null;
  const help = helpOf(key, own);
  return [...(carriage === null ? [] : [whoseSaid(`${ownersName(RIDERS[key].name)} carriage`, carriage)]), ...(help.rules.length === 0 ? [] : [carriedWords(game, help)])].join(" ");
}

/** "a Rustler", as the game names the one who stands in. */
export const joiner = (game: Game, key: NonNullable<Owed["joins"]>): string => `a ${enemyDef(game.content, foe(CAST_FOES[key])).name}`;

/** What is owed, in a sentence. */
export function owedWords(game: Game, key: OwedKey, term: Term): string {
  const o: Owed = OWED[key];
  const said = carriedWords(game, o)
    .replace("{fights}", fightsOfTerm(term))
    .replace("{joins}", o.joins === undefined ? "" : joiner(game, o.joins))
    .replace("{idle}", String(o.idle ?? 0));
  return capital(said);
}

/** Everything the run owes or is owed, each in a sentence, in the order it came. */
export const allOwed = (game: Game, r: Pick<TrainRun, "owed"> | null): readonly string[] => Object.entries(r?.owed ?? {}).flatMap(([key, term]) => (isOwed(key) ? [owedWords(game, key, term)] : []));
