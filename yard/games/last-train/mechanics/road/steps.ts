// Each kind of step a stop's choice is made of (content/events/rows.ts `Step`): whether it can be taken now, what it asks
// and what it gives in words, what it does, and what it is worth to the run (worth.ts). One row a kind, so what a choice says
// is what it does. A step's roll is the seed's, by its stop and its choice, so what is named before a choice is what comes.

import type { Game, RelicId, RewardChoice, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { foundTier, giveRelic, healRun, isOffered, mechOfferCards, relicPool, rewardCards, rngKeys, rollBelow, setFlag, starterTier, workable } from "../../../../packages/core/src/index.ts";
import { CAST_FIGHTS } from "../../content/events/cast.ts";
import type { OfferRarity, Step, StepKind, StepOf } from "../../content/events/rows.ts";
import { EZRA } from "../../content/flags.ts";
import type { FightKey } from "../../content/keys.ts";
import { fight } from "../../content/keys.ts";
import { OWED, RIDERS } from "../../content/riders.ts";
import { EAR_TAG } from "../../content/words.ts";
import type { Term, TrainRun } from "../types.ts";
import { trainTuning } from "../train/tuning.ts";
import { relicWords } from "../train/words.ts";
import { ASK_ROWS } from "./ask.ts";
import type { Bill } from "./bills.ts";
import { billOn, billWords, nail, namesOf, nextBilled } from "./bills.ts";
import { jumpRow, putAhead, roomAhead } from "./chart.ts";
import { addCarriages, changeMost, earn, gainCard, loseHealth, money, onRoad, openChoice, roadOf } from "./state.ts";
import { carriedWords, owedWords, owing } from "./terms.ts";
import { CARRIAGE, FIGHT_COSTS, FITTING, JUNK, bestWork, billWorth, fightsLeft, fits, joins, moneyWorth, once } from "./worth.ts";

/** Where a choice is read or taken: the run, the train in it, the stop and the choice (its rolls' key). No stop: read of any run, so nothing the seed picks is named. */
export type At = { readonly game: Game; readonly run: RunState; readonly r: TrainRun; readonly stop: string | null; readonly choice: string };

type StepRow<K extends StepKind> = {
  /** Why it can't be done now, in a short sentence; null where it can. Absent: it always can. */
  readonly short?: (at: At, s: StepOf<K>) => string | null;
  /** What it asks, short: "5 health". Absent, or null: nothing. */
  readonly asks?: (at: At, s: StepOf<K>) => string | null;
  /** What it gives or does beside that, in whole sentences. Absent: nothing more to say. */
  readonly gives?: (at: At, s: StepOf<K>) => string;
  readonly does: (sim: Sim, r: TrainRun, s: StepOf<K>, at: At) => TrainRun;
  /** In health a fight. */
  readonly worth: (at: At, s: StepOf<K>) => number;
};

const RARITY: Readonly<Record<OfferRarity, string>> = { common: "common", uncommon: "uncommon", rare: "rare" };
const orList = (of: readonly OfferRarity[]): string => of.map((x) => RARITY[x]).join(" or ");
const sideKey = (at: At, what: string) => rngKeys.event(at.run.act, at.stop ?? "", `${at.choice}/${what}`);

/** n of a list by the seed, each once. */
function drawn<T>(at: At, what: string, from: readonly T[], n: number): T[] {
  const left = [...from];
  const out: T[] = [];
  for (let i = 0; i < n && left.length > 0; i++) out.push(...left.splice(rollBelow(at.run.seed, sideKey(at, what), i, left.length), 1));
  return out;
}

/** The fittings a step offers. */
export const fittingsOf = (at: At, s: StepOf<"fitting">): RelicId[] => {
  const pool = relicPool(at.game, at.run, s.of);
  return s.n === "any" ? pool : drawn(at, "fitting", pool, s.n);
};

/** The cards a step offers, each of its rarity and once. */
function cardsOf(at: At, s: StepOf<"cards">): { readonly card: ReturnType<typeof rewardCards>[number]; readonly tier: number }[] {
  const all = rewardCards(at.game).filter((c) => c.rarity === s.of && isOffered(at.game, c.id));
  const tier = s.upgraded === true ? starterTier(at.game) + 1 : foundTier(at.game);
  return drawn(at, "cards", mechOfferCards(at.game, at.run, all), s.n).map((card) => ({ card, tier }));
}

const termOf = (at: At, s: StepOf<"owe">): Term => (s.for === "act" ? { act: at.run.act } : s.for === "hard fights of the act" ? { act: at.run.act, hard: true } : s.for);
/** The share of the run's fights to come that a term covers. */
function shareOf(at: At, term: Term): number {
  if ("run" in term) return 1;
  const inAct = Math.max(1, (12 - Math.min(11, at.run.day)) * 0.6);
  const n = "left" in term ? term.left : inAct * (term.hard === true ? 0.3 : 1);
  return Math.min(1, n / fightsLeft(at.run));
}

const fightName = (game: Game, key: FightKey): string => game.content.cases[fight(key)]!.name;
/** Its name inside a sentence: "the Steering Committee". */
const theFight = (game: Game, key: FightKey): string => `the ${fightName(game, key).replace(/^The /, "")}`;
/** A sentence as it reads inside another: "choose 1 of 2 fittings". */
const inside = (s: string): string => s.slice(0, 1).toLowerCase() + s.slice(1);
const cards = (n: number): string => (n === 1 ? "a card" : `${n} cards`);

export const STEPS: { readonly [K in StepKind]: StepRow<K> } = {
  lose: { short: (at, s) => (at.run.hp > s.n ? null : `You have ${at.run.hp}.`), asks: (_at, s) => `${s.n} health`, does: (sim, r, s) => (loseHealth(sim, s.n), r), worth: (at, s) => -once(at.run, s.n) },
  // Less health for good is felt once now, and again at each rest.
  shrink: { short: (at, s) => (at.run.maxHp > s.n + 1 ? null : `You have ${at.run.maxHp}.`), asks: (_at, s) => `${s.n} health for good`, does: (sim, r, s) => (changeMost(sim, -s.n), r), worth: (at, s) => -once(at.run, s.n * 1.3) },
  pay: {
    short: (at, s) => (at.run.gold >= s.n ? null : `You have ${at.run.gold}.`),
    asks: (at, s) => (s.all === true ? (at.stop === null || at.run.gold < s.n ? `all your money, ${s.n} at the least` : `all your money, ${at.run.gold}`) : `${s.n} ${money(at.game)}`),
    does: (sim, r, s) => earn(sim, r, -(s.all === true ? sim.state.run.gold : s.n)),
    worth: (at, s) => moneyWorth(at.run, -(s.all === true ? at.run.gold : s.n)),
  },
  heal: {
    gives: (_at, s) => (s.n === "full" ? "Heal to full." : `Heal ${s.n}.`),
    does: (sim, r, s) => (healRun(sim, s.n === "full" ? sim.state.run.maxHp : s.n), r),
    worth: (at, s) => once(at.run, Math.min(at.run.maxHp - at.run.hp, s.n === "full" ? at.run.maxHp : s.n)),
  },
  grow: { gives: (_at, s) => `${s.n} more health for good.`, does: (sim, r, s) => (changeMost(sim, s.n), r), worth: (at, s) => once(at.run, s.n * 1.3) },
  money: { gives: (at, s) => `Get ${s.n} ${money(at.game)}.`, does: (sim, r, s) => earn(sim, r, s.n), worth: (at, s) => moneyWorth(at.run, s.n) },
  carriage: {
    gives: (at, s) => {
      const { cap, pickUpAtCap } = trainTuning(at.game);
      const room = Math.min(s.n, Math.max(0, cap - at.r.flatcars));
      const more = room === 0 ? "" : room === 1 ? "One more carriage." : `${room} more carriages.`;
      return room === s.n ? more : `${more}${more === "" ? "" : " "}Your train has no room for another carriage, so you get ${(s.n - room) * pickUpAtCap} ${money(at.game)}.`;
    },
    does: (sim, r, s) => addCarriages(sim, r, s.n),
    worth: (at, s) => CARRIAGE * Math.min(s.n, Math.max(0, trainTuning(at.game).cap - at.r.flatcars)),
  },
  ride: {
    gives: (at, s) => carriedWords(at.game, RIDERS[s.who]),
    does: (sim, r, s) => {
      if (!trainTuning(sim.game).gives) return r;
      if (s.who === "ezra") setFlag(sim, EZRA);
      return { ...r, riders: [...(r.riders ?? []), s.who] };
    },
    worth: (_at, s) => RIDERS[s.who].worth,
  },
  cards: {
    short: (at, s) => (cardsOf(at, s).length > 0 ? null : `There is no ${RARITY[s.of]} card left to find.`),
    gives: (_at, s) => `Choose 1 of ${s.n} ${s.of === "common" ? "commons" : `${RARITY[s.of]} cards`}${s.upgraded === true ? ", upgraded" : ""}.`,
    does: (sim, r, s, at) => (openChoice(sim, { choice: "card", options: cardsOf(at, s).map((c) => ({ card: c.card.id, tier: c.tier })) } as RewardChoice), r),
    worth: (at, s) => Math.max(0, ...cardsOf(at, s).map((c) => joins(at.game, at.run, c.card.id, c.tier))),
  },
  fitting: {
    short: (at, s) => (fittingsOf(at, s).length > 0 ? null : `There is no ${orList(s.of)} fitting left to find.`),
    gives: (at, s) => {
      if (at.stop === null) return s.n === "any" ? `Choose any ${orList(s.of)} fitting.` : s.n === 1 ? `A ${orList(s.of)} fitting.` : `Choose 1 of ${s.n} ${orList(s.of)} fittings.`;
      const one = s.n === 1 ? fittingsOf(at, s)[0] : undefined;
      const relic = one === undefined ? undefined : at.game.content.relics[one];
      if (relic !== undefined) return `${relic.name}: ${relicWords(at.game, relic) ?? ""}`;
      return s.n === "any" ? `Choose any ${orList(s.of)} fitting.` : `Choose 1 of ${Math.min(s.n, fittingsOf(at, s).length)} ${orList(s.of)} fittings.`;
    },
    // One she was told by name is hers as she takes the choice: a page that offers it again asks nothing.
    does: (sim, r, s, at) => {
      const from = fittingsOf(at, s);
      if (s.n === 1) giveRelic(sim, from[0]!);
      else openChoice(sim, { choice: "prizeRelic", options: from });
      return r;
    },
    worth: (at, s) => Math.max(0, ...fittingsOf(at, s).map((id) => fits(at.game, at.run, id))),
  },
  junk: { gives: () => "An Ear Tag joins your deck for good: a card that can't be played.", does: (sim, r) => (gainCard(sim, EAR_TAG.id, 0), r), worth: () => JUNK },
  work: {
    short: (at, s) => (workable(at.game, at.run, s.work).length > 0 ? null : `You have no card to ${s.work === "upgrade" ? "upgrade" : "take out"}.`),
    gives: (_at, s) => (s.work === "upgrade" ? `Upgrade ${cards(s.n)}.` : `Take ${s.n === 1 ? "a card" : `up to ${s.n} cards`} out of your deck.`),
    does: (sim, r, s) => {
      // An upgrade is the shed's own page; its end ends the day, as this one's does.
      sim.state.screen = { screen: "study", left: s.n, does: s.work };
      return r;
    },
    worth: (at, s) => bestWork(at.game, at.run, s.work, workable(at.game, at.run, s.work).map((c) => c.uid), s.n),
  },
  owe: {
    gives: (at, s) => owedWords(at.game, s.what, termOf(at, s)),
    does: (_sim, r, s, at) => owing(r, s.what, termOf(at, s)),
    worth: (at, s) => OWED[s.what].worth * (s.what === "downed_tools" ? 1 / fightsLeft(at.run) : shareOf(at, termOf(at, s))),
  },
  tab: {
    gives: (at, s) => `You owe ${s.n} ${money(at.game)}, and what you earn from now on pays it first. If you still owe any at the end of the act, its last station is a fight with ${theFight(at.game, CAST_FIGHTS.repossession)} men instead.`,
    does: (_sim, r, s) => onRoad(r, { tab: (roadOf(r).tab ?? 0) + s.n }),
    worth: (at, s) => moneyWorth(at.run, -s.n),
  },
  fight: {
    gives: (at, s) => `Fight ${theFight(at.game, CAST_FIGHTS[s.who])} here and now. Win, and ${inside(s.won.map((w) => givesOf(at, w)).join(" "))}`,
    does: (_sim, r, s, at) => onRoad(r, { fight: { key: s.who, won: at.choice } }),
    worth: (at, s) => s.won.reduce((n, w) => n + worthOf(at, w), 0) - once(at.run, FIGHT_COSTS.plain),
  },
  ahead: {
    short: (at) => (roomAhead(at.run) ? null : "There is no plain fight left ahead."),
    gives: (at, s) => `${fightName(at.game, CAST_FIGHTS[s.who])}, a hard fight, is put on the line ahead on every track. It pays you both its fittings, not one of two.`,
    does: (sim, r, s) => putAhead(sim.state.run, r, s.who),
    worth: (at) => FITTING.uncommon * 1.5 - once(at.run, FIGHT_COSTS.hard - FIGHT_COSTS.plain),
  },
  late: { gives: () => "The next plain fight you come to is a hard one.", does: (_sim, r) => onRoad(r, { late: true }), worth: (at) => -once(at.run, FIGHT_COSTS.hard - FIGHT_COSTS.plain) / 2 },
  jump: { gives: () => "Skip a row of the line.", does: (sim, r) => (jumpRow(sim.state.run), r), worth: () => 0 },
  ask: {
    short: (at, s) => (ASK_ROWS[s.of].choices(at).length > 0 ? null : ASK_ROWS[s.of].none),
    asks: (at, s) => ASK_ROWS[s.of].asks?.(at) ?? null,
    gives: (at, s) => ASK_ROWS[s.of].says(at, s.n),
    does: (_sim, r, s) => onRoad(r, { ask: { of: s.of, ...(s.n === undefined ? {} : { left: s.n }) } }),
    worth: (at, s) => Math.max(...ASK_ROWS[s.of].choices(at).map((c) => c.worth)) * (s.of === "repent" ? 1.5 : 1),
  },
  bill: {
    short: (at, s) => (nextBilled(at.game, at.run, at.r, s.n).length === s.n ? null : "You have no card left for his bill."),
    asks: (at, s) => {
      if (at.stop === null) return s.n === 1 ? "a bill of sale" : `${s.n} bills of sale`;
      const on = nextBilled(at.game, at.run, at.r, s.n);
      return `${s.n === 1 ? "a bill of sale" : `${s.n} bills of sale`} on ${namesOf(at.game, at.run, on)}`;
    },
    gives: (at, s) => (at.stop === null ? "" : billWords(at.game, at.run, nextBilled(at.game, at.run, at.r, s.n))),
    does: (sim, r, s) => nail(sim, r, s.n),
    worth: (at, s) => billWorth(at.game, at.run, nextBilled(at.game, at.run, at.r, s.n)),
  },
};

const rowOf = (s: Step): StepRow<StepKind> => STEPS[s.do] as unknown as StepRow<StepKind>;
const asksOf = (at: At, s: Step): string | null => rowOf(s).asks?.(at, s as never) ?? null;
const givesOf = (at: At, s: Step): string => rowOf(s).gives?.(at, s as never) ?? "";
const worthOf = (at: At, s: Step): number => rowOf(s).worth(at, s as never);

/** Whether a step hands her a card, a fitting or a bill, now or later (`TrainTuning.gives`). */
const hands = (s: Step): boolean =>
  s.do === "cards" || s.do === "fitting" || s.do === "bill" || s.do === "ahead" || (s.do === "ask" && s.of === "siding") || (s.do === "owe" && OWED[s.what].pays !== undefined) || (s.do === "fight" && s.won.some(hands));

/** Whether a choice of these steps can be taken now. */
export const canTake = (at: At, steps: readonly Step[]): boolean => shortWords(at, steps) === null && (trainTuning(at.game).gives || !steps.some(hands));
/** Why it can't, by the first of them that can't be done; null for none. */
export const shortWords = (at: At, steps: readonly Step[]): string | null => steps.reduce<string | null>((why, s) => why ?? rowOf(s).short?.(at, s as never) ?? null, null);
/** What it asks, short; "" for nothing. */
export const asksWords = (at: At, steps: readonly Step[]): string => steps.flatMap((s) => asksOf(at, s) ?? []).join(" and ");
/** Whether a step only costs her. */
const costs = (s: Step): boolean => s.do === "junk" || s.do === "tab" || s.do === "late" || (s.do === "owe" && OWED[s.what].worth < 0);
/**
 * What it gives and what follows, in whole sentences: what comes to her, then what it costs, then what a bill will take.
 * Regression (a player's run, 2026-12-23): "You are late: ... Asbestos Gloves: ..." and the tab's three sentences before
 * its fitting were read twice, the price taken for the prize.
 */
export function givesWords(at: At, steps: readonly Step[]): string {
  const last = (s: Step): number => (s.do === "bill" ? 2 : costs(s) ? 1 : 0);
  return [...steps].sort((a, b) => last(a) - last(b)).map((s) => givesOf(at, s)).filter((x) => x !== "").join(" ");
}
/** The bill of sale it brings, on the cards it would go on now; null for none. The siding's goes on one she keeps. */
export function billOf(at: At, steps: readonly Step[]): Bill | null {
  const n = steps.reduce((sum, s) => sum + (s.do === "bill" ? s.n : s.do === "ask" && s.of === "siding" ? 1 : 0), 0);
  const cards = n === 0 ? [] : nextBilled(at.game, at.run, at.r, n);
  return cards.length === 0 ? null : billOn(at.game, at.run, cards);
}
/** What it is worth to the run, in health a fight. */
export const stepsWorth = (at: At, steps: readonly Step[]): number => steps.reduce((n, s) => n + worthOf(at, s), 0);

/** Does them, in order. */
export function takeSteps(sim: Sim, r: TrainRun, steps: readonly Step[], at: Omit<At, "game" | "run" | "r">): TrainRun {
  let out = r;
  for (const s of steps) out = rowOf(s).does(sim, out, s as never, { ...at, game: sim.game, run: sim.state.run, r: out });
  return out;
}
