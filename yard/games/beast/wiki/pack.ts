// What the wiki's own words read from the pack: the numbers, shares and names that its terms (terms.ts) and its answered
// questions (questions.ts) both say. Nothing here is typed that the game's content or its mechanics' tuning holds, so a
// tuned number changes the page and the answer together, and test/wiki-questions.test.ts plays the answer again.

import type { CaseDef } from "../../../packages/core/src/index.ts";
import { goldText, relicText } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { freeCards } from "../mechanics/cage/bag.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { hardBlowIn, hardPushIn } from "../mechanics/cage/port.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { cellPay } from "../mechanics/cage/value.ts";
import { numberWord } from "../mechanics/cage/words.ts";
import { dareTuning } from "../mechanics/dare/tuning.ts";
import type { TrophyKey } from "../mechanics/types.ts";

export { numberWord };

export const cage = cageTuning(game);
export const dare = dareTuning(game);
const { content } = game;
const eco = content.economy;

/** A share of ten thousand as a person says it: "half", "a quarter", "a tenth", "nine tenths"; a percent where tenths don't say it. */
export function share(bps: number): string {
  if (bps === 5000) return "half";
  if (bps === 2500) return "a quarter";
  if (bps === 1000) return "a tenth";
  return bps % 1000 === 0 ? `${numberWord(bps / 1000)} tenths` : `${bps / 100}%`;
}
const listed = (xs: readonly string[], word: "and" | "or"): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${word} ${xs.at(-1)}`);
export const listedAnd = (xs: readonly string[]): string => listed(xs, "and");
export const listedOr = (xs: readonly string[]): string => listed(xs, "or");

// ---- the cage and the dare ---------------------------------------------------------------------------------------------

export const doorPrice = cage.doorPrice;
/** What a burst leaves a thing of its nerve. */
export const burstShare = share(cage.burstBps);
/** How many cards the last boss lets in free. */
export const bagFree = freeCards(game)!;
/** What a cell of so many things pays (the cage's own `cellPay`). */
export const cellOf = (heads: number): number => cellPay({ heads });
/** The sizes of dare the pack's cards bet on, each once, the least first. */
export const dareSizes: readonly number[] = [
  ...new Set(
    Object.values(content.cards).flatMap((def) =>
      def.type === "junk" ? [] : [def.base, def.upgraded].flatMap((f) => f.effect.flatMap((o) => ((o as { readonly id?: string; readonly ev?: string }).id === "dare" && (o as { readonly ev?: string }).ev === "bet" ? [(o as { readonly n: number }).n] : []))),
    ),
  ),
].sort((a, b) => a - b);

// ---- the cards an answer names -----------------------------------------------------------------------------------------

/** A card's name, and the number a face of it gives a word it says to the cage, the unraised one's or the better one's. A card that says no such word throws. */
export const cardName = (k: KindKey): string => content.cards[kindId(k)]!.name;
export function cardSays(k: KindKey, ev: string, on: "base" | "upgraded" = "base"): number {
  const def = content.cards[kindId(k)]!;
  const op = def.type === "junk" ? undefined : def[on].effect.find((o) => (o as { readonly ev?: string }).ev === ev);
  if (op === undefined) throw new Error(`${def.name} does not say ${ev} to the cage`);
  return (op as unknown as { readonly n: number }).n;
}

/** A card's Loud number, and what a card that frightens once says on its face: its own Fright and its Loud. */
export const loud = (k: KindKey, on: "base" | "upgraded" = "base"): number => cardSays(k, "loud", on);
export const face = (k: KindKey, ev = "scare", on: "base" | "upgraded" = "base"): number => cardSays(k, ev, on) + loud(k, on);
/** The Block a better card gives by its words, before it counts anything. */
export function betterBlock(k: KindKey): number {
  const def = content.cards[kindId(k)]!;
  const op = def.type === "junk" ? undefined : def.upgraded.effect.find((o) => o.op === "block");
  if (op?.op !== "block" || typeof op.amount !== "number") throw new Error(`${cardName(k)}+ gives no Block`);
  return op.amount;
}
/** The cards that say one of these words to the cage, by name, in the pack's order. */
export const saying = (...evs: readonly string[]): readonly string[] =>
  Object.values(content.cards).flatMap((c) => (c.type !== "junk" && c.base.effect.some((o) => o.op === "mech" && evs.includes(o.ev)) ? [c.name] : []));
/** `n` with a card's percent more, rounded down, as the bars are. */
export const more = (n: number, pct: number): number => n + Math.floor((n * pct) / 100);
/** A number a trophy's words say, by the words round it. */
export function trophySays(k: TrophyKey, at: RegExp): number {
  const relic = content.relics[trophyId(k)]!;
  const n = at.exec(relicText({ game, combat: null }, relic))?.[1];
  if (n === undefined) throw new Error(`${relic.name} no longer says ${String(at)}`);
  return Number(n);
}

// ---- the things an answer takes its example from -----------------------------------------------------------------------

/** The nerve of the lead of an Act 1 Hard room: the example a thing's line is read by. */
export const exampleNerve: number = content.enemies[content.cases[pieceCaseId({ key: "room_096" })]!.enemies[0]!.enemy]!.hp as number;
/** A move of several hits, and how its sign says it (client/turn.tsx): the first Act 1's boss has. */
export const manyHits: { readonly times: number; readonly amount: number } = (() => {
  const boss = content.enemies[content.cases[content.acts[0]!.boss.fallback]!.enemies[0]!.enemy]!;
  for (const a of boss.pattern.actions) for (const o of a.effect) if (o.op === "attack" && typeof o.amount === "number" && typeof o.times === "number" && o.times > 1) return { times: o.times, amount: o.amount };
  throw new Error("the first act's boss has no move of several hits");
})();

// ---- the run -----------------------------------------------------------------------------------------------------------

/** What a Rest stop gives, from the pack's economy: the share of full health a rest heals, and the cards a Read makes better. */
export const restHeals = `${eco.restHeal / 100}%`;
export const readMakes = eco.studyUpgrades;
/** What the boss of an act heals of missing health, on each setting: "all", "nine tenths of". */
export const bossHeals = (on: "regular" | "hard"): string => (eco.bossHealMissing[on] === 10000 ? "all" : `${share(eco.bossHealMissing[on])} of`);
/** How much more nerve a boss and a Hard fight's big thing have on Hard. */
export const hardNerve = share(eco.hard.eliteBossHp - 10000);
/** How many hundredths more nerve the things of Acts 2 and 3 have on Hard that have more by their own data (content/hard.ts `hardNerveOf`), before the big ones' share. */
const nerveMore = Math.max(0, ...Object.values(content.enemies).map((e) => Math.round((100 * (e.hardBaseHp ?? e.hp)) / e.hp - 100)));
/** What Hard adds over the nerve, the card and the healing: a harder push, a harder blow, and one more at the door (content/hard.ts). The run's page, the glossary and an answer say it. */
export const hardMore: readonly string[] = (() => {
  const cases = Object.values(content.cases);
  const acts = (of: readonly CaseDef[]): string => { const all = [...new Set(of.map((c) => c.act))].sort(); return `${all.length === 1 ? "Act" : "Acts"} ${listedAnd(all.map(String))}`; };
  // What a room adds of its own is on the page of who stands there.
  const pushes = [...new Set(cases.filter((c) => caseDataOf(game, c.id).push === undefined).map((c) => hardPushIn(game, c, 1)))].filter((n) => n > 0).sort();
  const blowsIn = (c: CaseDef): readonly number[] => [c.enemies[0]!.enemy, caseDataOf(game, c.id).gate?.risen].flatMap((e) => (e === undefined ? [] : [hardBlowIn(game, c, e, 1, 2)])).filter((n) => n > 0);
  const harder = cases.filter((c) => blowsIn(c).length > 0);
  const blows = [...new Set(harder.flatMap(blowsIn))].sort((a, b) => a - b).map(String);
  const doors = cases.filter((c) => c.hardWaves !== undefined);
  return [
    ...(nerveMore === 0 ? [] : [`Many things of Acts 2 and 3 take more Fright to break too, up to ${nerveMore}% more.`]),
    ...pushes.map((n) => `In the fights of ${acts(cases.filter((c) => hardPushIn(game, c, 1) === n))}, each thing that pushes the bars pushes ${n} harder. It doesn't at the front gate, or in a room one hand long.`),
    ...(harder.length === 0 ? [] : [`In most fights of ${acts(harder)}, each move that hits you hits harder from turn two on, by ${blows.length > 3 ? `${blows[0]} to ${blows.at(-1)}` : listedOr(blows)}, shared out over its hits. At the front gate only the Doorman's do.`]),
    ...(doors.length === 0 ? [] : [`In some fights of ${acts(doors)} one more stands at the door from turn one, with what it first hits for over it. It comes in as turn two starts, or as soon as the others are shut in.`]),
  ];
})();
/** The card a deck starts with on Hard. */
export const hardCard = content.cards[content.hardJunk]!.name;
export const removal = eco.removal;
/** The trophy that heals as a fight is won. */
export const healsAFight: string = Object.values(content.relics).find((r) => r.passives.triggers.some((t) => t.on === "caseClosed" && t.effect.some((o) => o.op === "heal")))!.name;
/** What a Hard fight and an act's boss pay on top of the cells. */
export const hardPays = goldText(eco.gold.elite);
export const bossPays = goldText(eco.gold.boss);
/** How many trophies a Hard fight offers, one to take. */
export const hardTrophies = numberWord(eco.eliteRelicOffer);

/** How many acts a run has, how many bosses are not the run's last, and the acts the wiki may name: it keeps the last to itself. */
export const acts = numberWord(content.acts.length);
export const bossesBefore = numberWord(content.acts.length - 1);
export const actsNamed: readonly string[] = content.acts.slice(0, -1).map((a) => a.name.replace(/^The /, "the "));

const kinds = content.map!.kinds;
/** How many Hard fights an act's map has, and how many trophies a Lockers room offers. */
export const hardAnAct = numberWord(content.map!.counts!["hard"]!.most!);
export const storesOffer = numberWord((kinds["stores"]!.does as { readonly relics: number }).relics);

/** The trophies met in some acts alone (content/relics.ts), each with those acts said. */
export const inSomeActs = Object.values(content.relics).flatMap((r) => (r.acts === undefined ? [] : [{ id: r.id, name: r.name, from: r.acts.length === 1 ? "only in the last act" : `from Act ${Math.min(...r.acts)} on` }]));

/** What the Shop asks for a card and for a trophy, the common one's price first, and how much more for a card only it sells. */
const byRarity = (p: { readonly common: number; readonly uncommon: number; readonly rare: number }): string => listedOr([p.common, p.uncommon, p.rare].map(String));
export const cardPrices = byRarity(eco.cardPrice);
export const trophyPrices = byRarity(eco.relicPrice);
export const ownMarkup = `${(eco.fence.secondShelf?.price?.markup ?? 0) / 100}%`;
