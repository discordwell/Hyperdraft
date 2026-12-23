// What the wiki tells beside its cards, relics and foes (packages/wiki/src/own.ts `runParts`): the road, the jars, the
// three places and what happens in each, and last, behind a line that says so, how it ends. Every number is the pack's.

import { existsSync } from "node:fs";
import type { Game, MapStop, RunState } from "../../../packages/core/src/index.ts";
import { RACK, cardTextAt, newRun, seed } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { describeEnemy, foeHealth, plainSentence, traitLines } from "../../../packages/wiki/src/behaviour.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { PEOPLE } from "../content/people.ts";
import { jarCards, jars } from "../content/potions.ts";
import { CAST, OPEN, SHELLS } from "../mechanics/beasts/loy.ts";
import type { Cost, EventDef, Gain } from "../mechanics/road.ts";
import { tell } from "../mechanics/road.ts";
import { JARS } from "../mechanics/things.ts";
import { marksOf } from "./marks.ts";

// The writer's leaves of the bestiary, a paragraph a string: by a beast's id, and for the places and the moult.
type Leaves = { readonly LEAVES: Readonly<Record<string, readonly string[]>>; readonly PLACES: Readonly<Record<string, readonly string[]>> };
const at = new URL("./leaves.ts", import.meta.url);
export const { LEAVES, PLACES }: Leaves = existsSync(at) ? ((await import(at.href)) as Leaves) : { LEAVES: {}, PLACES: {} };

const { content } = game, { economy: eco } = content;
const list = (xs: readonly string[], and = "and"): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${and} ${xs.at(-1)!}`);
const range = (g: number | { readonly min: number; readonly max: number }): string => (typeof g === "number" ? `${g}` : `${g.min} to ${g.max}`);
const percent = (n: number): string => `${n / 100}%`;

/** Who waits only at the end: the last fight, and every shape he has in it. */
export const LAST = { fight: "a3_loy", is: (foe: string): boolean => foe === "loy" || foe.startsWith("loy_") } as const;

// ---- the road -------------------------------------------------------------------------------------------------------

const odds = (of: Readonly<Record<string, number>>): string => list(Object.entries(of).map(([rarity, n]) => `${percent(n)} ${rarity}`));
const ROAD: OwnPart = {
  title: "The road",
  lines: [
    `There are three acts: ${list(content.acts.map((a) => a.name))}. Each is a map of ${eco.daysPerAct - 1} rows of stops with a boss at the end. You see all of it from the start, and go from stop to stop along the lines.`,
    `You begin with ${eco.maxHp} health, ${eco.startGold} gold and ten cards.`,
    `**A fight** pays ${range(eco.gold.normal)} gold and one card of ${eco.offerSize}. **A hard fight** pays ${range(eco.gold.elite)} gold, one card of ${eco.offerSize} and a relic. **A boss** pays ${range(eco.gold.boss)} gold, one card of ${eco.offerSize} and one of three boss relics.`,
    `After a fight each card offered is ${odds(eco.offerOdds.normal)}; after a hard fight, ${odds(eco.offerOdds.elite)}. A rare gets likelier with every common card you are shown. A card comes upgraded ${percent(eco.upgradedOfferByAct[1]!)} of the time in the second act and ${percent(eco.upgradedOfferByAct[2]!)} in the third.`,
    `You heal ${eco.healAfterCase.regular} after a won fight on Regular, and nothing on Hard. When a boss falls you heal all you are missing on Regular, and ${percent(eco.bossHealMissing.hard)} of it on Hard.`,
    `**A rest** heals ${percent(eco.restHeal)} of your max health or upgrades a card. **A chest** is one relic of three.`,
    `**A shop** has ${eco.fence.cards} cards, ${eco.fence.relics} relics and ${JARS.shelf} jars. A card costs about ${eco.cardPrice.common} gold, ${eco.cardPrice.uncommon} if it is uncommon and ${eco.cardPrice.rare} if it is rare; one is at half price. A relic costs about ${eco.relicPrice.common}, ${eco.relicPrice.uncommon} or ${eco.relicPrice.rare}. Taking a card out of your deck costs ${eco.removal.base}, and ${eco.removal.step} more each time.`,
  ],
};

const JAR_PART: OwnPart = {
  title: "Jars",
  lines: [
    `A jar is used once, on your turn, for no energy. You can carry ${RACK}. A fight has one in it ${percent(JARS.odds.normal)} of the time, a hard fight ${percent(JARS.odds.elite)}, and a boss always. A shop asks ${JARS.price.common} gold for a common one, ${JARS.price.uncommon} for an uncommon and ${JARS.price.rare} for a rare.`,
    ...jars.map((j) => `**${j.name}** (${j.rarity}): ${cardTextAt({ game, combat: null }, jarCards.find((c) => c.name === j.name)!, 0)}`),
  ],
};

// ---- what happens on it ---------------------------------------------------------------------------------------------

const RUN: RunState = newRun(game, { seed: seed(1), difficulty: "regular" }).run;
const STOP = RUN.map!.stops[0]! as MapStop;
/** A thing of a choice in words, as its button has them; what a run finds there of its own is told by what kind it is. */
function said(x: Cost | Gain, cost: boolean): string {
  if (!cost && "health" in x) return `Heal ${x.health}`;
  if ("draft" in x) return `Get ${x.draft === "uncommon" ? "an" : "a"} ${x.draft} card`;
  if ("find" in x) return "Get a relic you do not have";
  if ("better" in x) return `Upgrade ${x.better === 1 ? "a card" : `${x.better} cards`} of your deck; the button names ${x.better === 1 ? "it" : "them"}`;
  return tell(game, RUN, STOP, x, cost).text;
}
/** An event's words and each choice's price and gain, a paragraph each. Whoever goes by her name there is not named here. */
const eventLines = (e: EventDef): string[] => [
  `**${e.name}**${e.who === undefined || e.who === "loy" ? "" : ` (${PEOPLE[e.who].name})`}: ${typeof e.says === "string" ? e.says : e.says[0]}`,
  ...e.choices.map((c) => `“${c.label}”: ${[...c.pays.map((x) => said(x, true)), ...c.gets.map((x) => said(x, false))].join(". ")}.`),
];

const PLACE_IDS = ["wood", "hasp", "king"] as const;
const namesOf = (act: number, tier: string): string[] => [...new Set(Object.values(content.cases).filter((c) => c.act === act && c.tier === tier && (c.id as string) !== LAST.fight).map((c) => c.name))];
const placeOf = (act: 1 | 2 | 3): OwnPart => {
  const fights = namesOf(act, "normal"), hard = namesOf(act, "elite"), bosses = namesOf(act, "boss");
  return {
    title: content.acts[act - 1]!.name, act,
    lines: [...(PLACES[PLACE_IDS[act - 1]!] ?? []), `Fights: ${fights.join(", ")}.`, `Hard fights: ${hard.join(", ")}.`, ...(bosses.length === 0 ? [] : [`The boss is one of these: ${bosses.join(", ")}.`])],
  };
};
const eventsOf = (act: 1 | 2 | 3): OwnPart => ({ title: `Events in ${act === 3 ? "the King" : content.acts[act - 1]!.name}`, act, lines: ["You can always walk on, and it costs nothing.", ...EVENTS.filter((e) => e.act === act).flatMap(eventLines)] });

// ---- how it ends ----------------------------------------------------------------------------------------------------

/** One of his shells: its health, what it does and its rules. The game itself is asked, since the site's has none of them. */
function shell(whole: Game, id: string): string[] {
  const d = whole.content.enemies[id as never]!, { regular, hard } = foeHealth(whole, d);
  return [
    `**${d.name}**, ${regular} health${hard === null ? "" : `, ${hard} on Hard`}.`,
    ...(LEAVES[id] ?? []),
    describeEnemy(whole, d).sentences.map(plainSentence).join(" "),
    ...traitLines(d), ...marksOf(id),
  ];
}
const end = (): OwnPart => ({
  title: "The last fight, which tells the end", act: 3,
  lines: [
    "At the end of the third act stands Perkin Loy, in the shells he has to hand: the King’s, then the boss you broke in the second act, then the one you broke in the first, then your own old one. Break one and he runs for the next.",
    ...shell(game, SHELLS.king),
    "**Then the boss of your second act:** one of the next three.", ...SHELLS.second.flatMap((id) => shell(game, `loy_${id}`)),
    "**Then the boss of your first act:** one of the next three.", ...SHELLS.first.flatMap((id) => shell(game, `loy_${id}`)),
    "**Then yours.**", ...shell(game, SHELLS.hers),
    "**Between two shells** he is in the open.", ...shell(game, OPEN),
    "**If you have left a cast** he takes that first.", ...shell(game, CAST),
  ],
});

export const runParts = (): readonly OwnPart[] => [ROAD, JAR_PART, placeOf(1), eventsOf(1), placeOf(2), eventsOf(2), placeOf(3), eventsOf(3), end()];

/** What the site adds to a foe's page: its leaf at the head, and the marks it can wear at the foot. */
export function foeParts(id: string): readonly OwnPart[] {
  const marks = marksOf(id);
  return [...leafPart(id), ...(marks.length === 0 ? [] : [{ title: "Marks under it", lines: ["The numbers are those of one moment in a fight.", ...marks] }])];
}
/** The leaf alone, as the page in the game has it too. */
export const leafPart = (id: string): readonly OwnPart[] => (LEAVES[id] === undefined ? [] : [{ title: "From the bestiary", lines: LEAVES[id], place: "first" }]);
