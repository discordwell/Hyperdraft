// How many carriages the run's train has, how many it can have, and why: the one reading of it, for the fight that starts
// with them, the page, the wiki, the rulebook and the text game.
//
// Riders and stops add to the run's own count until that is the cap (`TrainTuning.cap`), and one more than it takes pays
// money instead. A fitting that adds or takes a carriage (`moreCars`) lies on top of that count and moves the limit with it,
// so it never changes what a rider brings: a price paid in carriages is paid for the whole run. Long Siding's boxcars
// (`boxcars`) hold no card, and are counted apart.
//
// Where the riders have carriages of their own, which place is whose is counted here too (`whoseCarriages`), from who is
// aboard: the run keeps no list of places.

import type { Game, RelicDef, RunState } from "../../../../packages/core/src/index.ts";
import { moneyWord, wordsOf } from "../../../../packages/core/src/index.ts";
import type { RiderKey } from "../../content/riders.ts";
import { RIDERS, isRider } from "../../content/riders.ts";
import type { Bolted, Rule, TrainRun, TrainTuning, Whose } from "../types.ts";
import { at } from "../types.ts";
import { ownersName } from "../road/terms.ts";
import { boltedHolds, boltedOf, relicRules } from "./bolted.ts";
import { numberWord, sentence } from "./say.ts";
import { trainTuning } from "./tuning.ts";
import { runRules } from "./whose.ts";

/** What makes the count or the limit another than the run's own: the Hangman, who holds one until he is beaten, or a fitting by its name, which adds `n` or takes them. */
export type CountWhy = { readonly by: "hangman" } | { readonly by: "fitting"; readonly name: string; readonly n: number };

/**
 * `has`: the carriages a fight starts with. `most`: how many they can come to with the fittings the run has. `full`: the run
 * takes no more, so the next one is paid for in money, `pays`. `own`: the riders have carriages of their own, and the next one's
 * takes the place of a plain one then, beside the money. `boxcars`: those behind them, and whose they are.
 */
export type TrainCount = { readonly has: number; readonly most: number; readonly full: boolean; readonly pays: string; readonly own?: true; readonly why: readonly CountWhy[]; readonly boxcars?: { readonly name: string; readonly n: number } };

/** Whether the Hangman holds her back carriage now, under `backCar: "short"`. */
const held = (t: TrainTuning, r: Pick<TrainRun, "backCar">): boolean => r.backCar === "taken" && t.backCar === "short";

/** The carriages a fight starts with, those that hold a card. */
const carriages = (t: TrainTuning, r: Pick<TrainRun, "flatcars" | "backCar">, bolted: readonly Bolted[]): number => Math.max(1, r.flatcars - (held(t, r) ? 1 : 0) + boltedHolds(bolted, "moreCars", 0));

/** The places a fight's train has: its carriages, then the boxcars. */
export const fightFlatcars = (t: TrainTuning, r: Pick<TrainRun, "flatcars" | "backCar">, bolted: readonly Bolted[]): number => carriages(t, r, bolted) + boltedHolds(bolted, "boxcars", 0);

/**
 * Whose rule each place of a fight's train has (types.ts `TrainState.whose`), or undefined where riders bring plain ones. From the front the
 * plain ones, then the riders' in the order they came aboard, then Buck's, then the boxcars. So a full train, or a fitting
 * that takes one, has fewer plain ones, and with none left the carriage of the rider who came first is not there. The one
 * the Hangman holds is Buck's.
 */
export function whoseCarriages(t: TrainTuning, r: Pick<TrainRun, "flatcars" | "backCar" | "riders" | "bucks">, bolted: readonly Bolted[]): Readonly<Record<string, Whose>> | undefined {
  if (!t.ridersCarriages) return undefined;
  const n = carriages(t, r, bolted);
  const bucks: Whose | null = r.bucks === undefined ? null : { rider: r.bucks, bucks: true };
  const back = [...(r.riders ?? []).filter(isRider).map((rider): Whose => ({ rider })), ...(held(t, r) ? [] : [bucks])].slice(-n);
  return Object.fromEntries(back.flatMap((w, i) => (w === null ? [] : [[at(n - back.length + i + 1), w] as const])));
}

/** How many of a fight's carriages count the cards of its first turn as it is won (couple.ts `noteFirst`): the Old Milkers', and Buck's with their rule. */
export function countingFirst(game: Game, run: RunState, r: TrainRun): number {
  const whose = whoseCarriages(trainTuning(game), r, boltedOf(game, run)) ?? {};
  return Object.values(whose).filter((w) => runRules(w.rider).length > 0).length;
}

/** The count of a run's train. */
export function trainCount(game: Game, run: RunState, r: TrainRun): TrainCount {
  const t = trainTuning(game);
  const bolted = boltedOf(game, run);
  const by = (what: "moreCars" | "boxcars") =>
    run.relics.flatMap((id) => {
      const relic = game.content.relics[id];
      const n = relic === undefined ? 0 : boltedHolds([{ key: id, rules: relicRules(relic) }], what, 0);
      return relic === undefined || n === 0 ? [] : [{ name: relic.name, n }];
    });
  const [behind] = by("boxcars");
  return {
    has: carriages(t, r, bolted),
    most: t.cap + boltedHolds(bolted, "moreCars", 0),
    full: r.flatcars >= t.cap,
    pays: `${t.pickUpAtCap} ${moneyWord(wordsOf(game))}`,
    ...(t.ridersCarriages ? { own: true as const } : {}),
    why: [...(held(t, r) ? [{ by: "hangman" } as const] : []), ...by("moreCars").map((f): CountWhy => ({ by: "fitting", ...f }))],
    ...(behind === undefined ? {} : { boxcars: behind }),
  };
}

const whyWords = (w: CountWhy): string => (w.by === "hangman" ? "the Hangman has one of yours until you beat him" : `${w.name} ${w.n < 0 ? "takes" : "adds"} ${numberWord(Math.abs(w.n))}`);

/** The count and each thing that makes it so, a clause each: "5 of 8 carriages", "the Hangman has one of yours until you beat him". */
export const countParts = (c: TrainCount): readonly string[] => [
  `${c.has} of ${c.most} carriages`,
  ...c.why.map(whyWords),
  ...(c.boxcars === undefined ? [] : [`${c.boxcars.name}'s ${c.boxcars.n === 1 ? "boxcar doesn't" : `${numberWord(c.boxcars.n)} boxcars don't`} count`]),
];
/**
 * The same as the train says it when it is pointed at: "7 of 7 carriages. Flying Switch takes one.", and on a line of its own what a rider brings a full one.
 * Regression (the page held against the rules, 26 December 2026): that stood nowhere on it but at a Pick-up of the map.
 */
export const countWords = (c: TrainCount): string => `${countParts(c).map(sentence).join(" ")}${c.full ? `\nYour train is full: ${c.own === true ? `a rider's carriage takes the place of a plain one, and you get ${c.pays}` : `a rider brings ${c.pays}, not a carriage`}.` : ""}`;

/** What a fitting that is offered makes of the count: "5 of 7 carriages now, 4 of 6 with it."; null for one that leaves it as it is. */
export function countWith(c: TrainCount, relic: RelicDef): string | null {
  const n = boltedHolds([{ key: relic.id, rules: relicRules(relic) }], "moreCars", 0);
  return n === 0 ? null : `${c.has} of ${c.most} carriages now, ${Math.max(1, c.has + n)} of ${c.most + n} with it.`;
}

/** What a rider's own carriage does on a full train, and the money beside it: said inside a sentence, so "the night shift's". */
export const takesPlainPlace = (whose: string, pays: string): string => `${whose.replace(/^The /, "the ")} carriage takes the place of a plain one, and you get ${pays}.`;

/** What stands at a Pick-up ahead for a full train, whoever it will be. */
export const fullForRider = (game: Game, c: TrainCount): string => (c.own === true ? `Your train is full: ${takesPlainPlace("a rider's", c.pays)}` : fullWords(game, c, "a rider brings"));

/** That the train takes no more, and what comes instead: "Your train is full, 8 of 8: a rider brings 3 money instead." `gets`: who pays it. */
export function fullWords(game: Game, c: TrainCount, gets: string, n = 1): string {
  // The one he holds is hers again once he is beaten, so there is no room for another meanwhile.
  const his = c.why.some((w) => w.by === "hangman");
  return `Your train is full, ${c.has + (his ? 1 : 0)} of ${c.most}${his ? " with the one the Hangman has" : ""}: ${gets} ${n * trainTuning(game).pickUpAtCap} ${moneyWord(wordsOf(game))} instead.`;
}

/** What `n` more carriages would bring her now, as a choice says it. `of`: the rider who brings it. */
export function moreWords(game: Game, c: TrainCount, r: Pick<TrainRun, "flatcars">, n: number, of?: RiderKey): string {
  const room = roomFor(game, r, n);
  if (room === 0 && of !== undefined && c.own === true) return `Your train is full: ${takesPlainPlace(ownersName(RIDERS[of].name), c.pays)}`;
  const more = room === 0 ? "" : room === 1 ? "One more carriage." : `${room} more carriages.`;
  if (room === n) return more;
  return room === 0 ? fullWords(game, c, "you get", n) : `${more} Then your train is full, and you get ${(n - room) * trainTuning(game).pickUpAtCap} ${moneyWord(wordsOf(game))}.`;
}

/** How many of `n` more carriages the run takes. */
export const roomFor = (game: Game, r: Pick<TrainRun, "flatcars">, n: number): number => Math.min(n, Math.max(0, trainTuning(game).cap - r.flatcars));

/** How many carriages a train can come to with what a run has bolted on but this fitting, whose words add its own; with no run, a train that has no other. */
export const capWithout = (game: Game, relic: RelicDef, run: RunState | undefined): number =>
  trainTuning(game).cap + (run === undefined ? 0 : boltedHolds(boltedOf(game, { ...run, relics: run.relics.filter((id) => id !== relic.id) }), "moreCars", 0));

/** How many a train of these rules can come to with one fitting's rules on it. */
export const mostWith = (t: TrainTuning, rules: readonly Rule[]): number => t.cap + boltedHolds([{ key: "", rules }], "moreCars", 0);
