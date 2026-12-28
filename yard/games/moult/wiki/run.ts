// What the wiki tells beside its cards, relics and foes (packages/wiki/src/own.ts `runParts`): the road, the jars, the
// three places and what happens in each, and last, behind a line that says so, how it ends. Every number is the pack's.

import type { EnemyDef, Game, MapStop, RunState } from "../../../packages/core/src/index.ts";
import { RACK, cardTextAt, newRun, seed } from "../../../packages/core/src/index.ts";
import type { OwnPart } from "../../../packages/wiki/src/own.ts";
import { describeEnemy, foeHealth, plainSentence, traitLines } from "../../../packages/wiki/src/behaviour.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { PEOPLE } from "../content/people.ts";
import { jarCards, jars } from "../content/potions.ts";
import type { Begins, RoomData } from "../mechanics/beasts.ts";
import { HITS_MORE, moreOf } from "../mechanics/beasts.ts";
import { CAST, DRESSED, LOYS, MAN, OFFER, OPEN, SHELLS, SQUIRE, YOU, isLoy, shellsOf } from "../mechanics/beasts/loy.ts";
import { counted, several } from "../mechanics/beasts/own.ts";
import { MOULT } from "../mechanics/kinds.ts";
import type { Cost, EventDef, Gain } from "../mechanics/road.ts";
import { tell } from "../mechanics/road.ts";
import { JARS } from "../mechanics/things.ts";
import { LEAVES, PLACES } from "./leaves.ts";
import { marksOf } from "./marks.ts";
import { asTold, called } from "./when.ts";

const { content } = game, { economy: eco } = content;
const list = (xs: readonly string[], and = "and"): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} ${and} ${xs.at(-1)!}`);
const range = (g: number | { readonly min: number; readonly max: number }): string => (typeof g === "number" ? `${g}` : `${g.min} to ${g.max}`);
const percent = (n: number): string => `${n / 100}%`;

/** What waits only at the end: the ways the last fight goes, and every shape Loy has in them. */
export const LAST = { fight: (id: string): boolean => (LOYS as readonly string[]).includes(id), is: isLoy } as const;

// ---- the road -------------------------------------------------------------------------------------------------------

const odds = (of: Readonly<Record<string, number>>): string => list(Object.entries(of).map(([rarity, n]) => `${percent(n)} ${rarity}`));
const ROAD: OwnPart = {
  title: "The road",
  lines: [
    `There are three acts: ${list(content.acts.map((a) => a.name))}. Each is a map of ${eco.daysPerAct - 1} rows of stops with a boss at the end. You see all of it from the start, and go from stop to stop along the lines.`,
    `You begin with ${eco.maxHp} health, ${eco.startGold} pearls and ten cards.`,
    `**A fight** pays ${range(eco.gold.normal)} pearls and one card of ${eco.offerSize}. **A hard fight** pays ${range(eco.gold.elite)} pearls, one card of ${eco.offerSize} and a relic. **A boss** pays ${range(eco.gold.boss)} pearls, one card of ${eco.offerSize} and one of three boss relics.`,
    `After a fight each card offered is ${odds(eco.offerOdds.normal)}; after a hard fight, ${odds(eco.offerOdds.elite)}. A rare gets likelier with every common card you are shown. A card comes upgraded ${percent(eco.upgradedOfferByAct[1]!)} of the time in the second act and ${percent(eco.upgradedOfferByAct[2]!)} in the third.`,
    `You heal ${eco.healAfterCase.regular} after a won fight on Regular, and nothing on Hard. When a boss falls you heal all you are missing on Regular, and ${percent(eco.bossHealMissing.hard)} of it on Hard.`,
    `**A rest** heals ${percent(eco.restHeal)} of your max health or upgrades a card. **An oyster** has three relics in it and shuts on the first you take.`,
    `**A shop** has ${eco.fence.cards} cards, ${eco.fence.relics} relics and ${JARS.shelf} jars. A card costs about ${eco.cardPrice.common} pearls, ${eco.cardPrice.uncommon} if it is uncommon and ${eco.cardPrice.rare} if it is rare; one is at half price. A relic costs about ${eco.relicPrice.common}, ${eco.relicPrice.uncommon} or ${eco.relicPrice.rare}. Taking a card out of your deck costs ${eco.removal.base}, and ${eco.removal.step} more each time.`,
  ],
};

const JAR_PART: OwnPart = {
  title: "Jars",
  lines: [
    `A jar is used once, on your turn, for no energy. You can carry ${RACK}. A fight has one in it ${percent(JARS.odds.normal)} of the time, a hard fight ${percent(JARS.odds.elite)}, and a boss always. A shop asks ${JARS.price.common} pearls for a common one, ${JARS.price.uncommon} for an uncommon and ${JARS.price.rare} for a rare.`,
    ...jars.map((j) => `**${j.name}** (${j.rarity}): ${cardTextAt({ game, combat: null }, jarCards.find((c) => c.name === j.name)!, 0)}`),
  ],
};

// ---- what happens on it ---------------------------------------------------------------------------------------------

const RUN: RunState = newRun(game, { seed: seed(1), difficulty: "regular" }).run;
const STOP = RUN.map!.stops[0]! as MapStop;
/** A thing of a choice in words, as its button has them; what a run finds there of its own is told by what kind it is. */
export function said(x: Cost | Gain, cost: boolean): string {
  if (!cost && "health" in x) return `Heal ${x.health}`;
  if ("draft" in x) return `Get ${x.draft === "uncommon" ? "an" : "a"} ${x.draft} card`;
  if ("find" in x) return x.find === "boss" ? "Get a boss relic you do not have, named on the button" : "Get a relic you do not have";
  if ("better" in x) return `Upgrade ${x.better === 1 ? "a card" : `${x.better} cards`} of your deck; the button names ${x.better === 1 ? "it" : "them"}`;
  return tell(game, RUN, STOP, x, cost).text;
}
/** An event's words and each choice's price and gain, a paragraph each. Whoever goes by her name there is not named here. */
const eventLines = (e: EventDef): string[] => [
  `**${e.name}**${e.who === undefined || e.who === "loy" ? "" : ` (${PEOPLE[e.who].name})`}: ${e.says}`,
  ...e.choices.map((c) => `“${c.label}”: ${[...c.pays.map((x) => said(x, true)), ...c.gets.map((x) => said(x, false))].join(". ")}.`),
];

const PLACE_IDS = ["wood", "hasp", "king"] as const;
const namesOf = (act: number, tier: string): string[] => [...new Set(Object.values(content.cases).filter((c) => c.act === act && c.tier === tier && !LAST.fight(c.id as string)).map((c) => c.name))];
/** Into which of its rooms somebody more comes, on Hard, and from which stop on (content/foes/kit.ts `late`). */
function laterIn(act: number): readonly string[] {
  const rooms = Object.values(content.cases).filter((c) => c.act === act && c.hardWaves !== undefined);
  if (rooms.length === 0) return [];
  const from = (c: (typeof rooms)[number]): number => (c.mech?.[MOULT] as unknown as RoomData).late!.from;
  const who = (c: (typeof rooms)[number]): string => { const all = c.hardWaves!.flatMap((w) => w.enemies.map((e) => content.enemies[e.enemy]!.name)); return list([...new Set(all)].map((name) => several(all.filter((x) => x === name).length, name))); };
  return [...new Set(rooms.map(from))].sort((a, b) => a - b).flatMap((stop) => [2, 3, 4].flatMap((turn) => {
    const those = rooms.filter((c) => from(c) === stop && c.hardWaves!.some((w) => w.turn === turn));
    return those.length === 0 ? [] : [`On Hard, ${stop === 1 ? "" : `from stop ${stop} on, `}more come into these fights when turn ${turn - 1} ends, even if everything else is dead by then: ${those.map((c) => `${c.name} (${who(c)})`).join(", ")}.`];
  }));
}
const placeOf = (act: 1 | 2 | 3): OwnPart => {
  const fights = namesOf(act, "normal"), hard = namesOf(act, "elite"), bosses = namesOf(act, "boss");
  return {
    title: content.acts[act - 1]!.name, act,
    lines: [...(PLACES[PLACE_IDS[act - 1]!] ?? []), `Fights: ${fights.join(", ")}.`, ...laterIn(act), `Hard fights: ${hard.join(", ")}.`, ...(bosses.length === 0 ? [] : [`The boss is one of these: ${bosses.join(", ")}.`])],
  };
};
const eventsOf = (act: 1 | 2 | 3): OwnPart => ({ title: `Events in ${act === 3 ? "the King" : content.acts[act - 1]!.name}`, act, lines: ["You can always walk on, and it costs nothing.", ...EVENTS.filter((e) => e.act === act).flatMap(eventLines)] });

// ---- how it ends ----------------------------------------------------------------------------------------------------

/** One of his shells: its health, what it does and its rules. The game itself is asked, since the site's has none of them. */
function shell(whole: Game, id: string): string[] {
  const d = asTold(whole.content.enemies)[id as never]!, { regular, hard } = foeHealth(whole, d);
  return [
    `**${d.name}**, ${regular} health${hard === null ? "" : `, ${hard} on Hard`}.`,
    ...(LEAVES[id] ?? []),
    describeEnemy(whole, d, called).sentences.map(plainSentence).join(" "),
    ...traitLines(game, d), ...moreOf(d).map((m) => `**${m.name}**: ${m.says}`), ...marksOf(id),
  ];
}
const OFFERED = content.cards[OFFER as never]!;
const end = (): OwnPart => ({
  title: "The last fight, which tells the end", act: 3,
  lines: [
    `At the end of the third act stands Perkin Loy. Loy fights in one of ${counted(LOYS.length, "way")}, and the map says which from the act’s first step: ${list(LOYS.map((id) => `“${content.cases[id as never]!.name}”`), "or")}.`,
    ...LEAVES[MAN]!,
    `**${content.cases[LOYS[0] as never]!.name}.** Loy is in the shells he has to hand: the King’s, then the boss you broke in the second act, then the one you broke in the first, then your own old one. Break one and he runs for the next.`,
    ...shell(game, SHELLS.king),
    "**Then the boss of your second act:** one of the next.", ...shellsOf(content, 2).flatMap((id) => shell(game, id)),
    "**Then the boss of your first act:** one of the next.", ...shellsOf(content, 1).flatMap((id) => shell(game, id)),
    "**Then yours.**", ...shell(game, SHELLS.hers),
    "**Between two shells** he is in the open.", ...shell(game, OPEN),
    "**If you have left an old shell** he takes that first.", ...shell(game, CAST),
    `**${content.cases[LOYS[1] as never]!.name}.** Loy is in your old shell from the start.`, ...shell(game, YOU),
    `**${content.cases[LOYS[2] as never]!.name}.** Loy begins with nothing on but an apron.`, ...shell(game, SQUIRE),
    `**${OFFERED.name}**, the card Loy puts into your hand: ${cardTextAt({ game, combat: null }, OFFERED, 0)}`,
    "**On turn five, or once a third of Loy’s health is gone,** Loy puts it all on.", ...shell(game, DRESSED),
  ],
});

export const runParts = (): readonly OwnPart[] => [ROAD, JAR_PART, placeOf(1), eventsOf(1), placeOf(2), eventsOf(2), placeOf(3), eventsOf(3), end()];

/** The fights that open in one of two ways, and what a foe begins with in each. */
function opensPart(id: string): readonly OwnPart[] {
  const foe = content.enemies[id as never] as EnemyDef | undefined;
  if (foe === undefined || foe.pattern.then.kind !== "cycle") return [];
  const { actions, opener, then } = foe.pattern, first = opener[0] ?? then.order[0]!;
  const begins = (b: Begins): string => `“${actions.find((a) => a.id === (b === 0 || b === null ? first : b))!.name}”${b === 0 ? " with nothing in the claw" : ""}`;
  const lines = Object.values(content.cases).flatMap((c) => {
    const or = (c.mech?.[MOULT] as unknown as RoomData | undefined)?.or;
    if (or === undefined) return [];
    const its = c.enemies.flatMap((e, i) => (e.enemy === foe.id ? [[begins(e.opensOn ?? null), begins(or[i]!)] as const] : []));
    const [one, other] = [0, 1].map((k) => list(its.map((x) => x[k]!)));
    return one === other ? [] : [`**${c.name}**: ${one}, or ${other}.`];
  });
  const late = Object.values(content.cases).flatMap((c) => {
    const l = (c.mech?.[MOULT] as unknown as RoomData | undefined)?.late;
    const all = c.enemies.filter((e) => e.enemy === foe.id).length, its = Object.entries(l?.opens ?? {}).filter(([i]) => c.enemies[Number(i)]!.enemy === foe.id).map(([, b]) => begins(b));
    const who = all === 1 ? "it begins" : its.length < all ? "one of them begins" : "they all begin";
    return [...new Set(its)].map((b) => `On Hard, ${l!.from === 1 ? "" : `from stop ${l!.from} on, `}${who} the fight with ${b} in **${c.name}**.`);
  });
  return lines.length + late.length === 0 ? [] : [{ title: "How it opens", lines: [...(lines.length === 0 ? [] : ["These fights open in one of two ways, by chance."]), ...lines, ...late] }];
}

/** What the site adds to a foe's page: its leaf at the head, how it opens where that is chance, and the marks it can wear at the foot. */
export function foeParts(id: string): readonly OwnPart[] {
  const marks = marksOf(id), foe = content.enemies[id as never] as EnemyDef | undefined, more = foe === undefined ? [] : moreOf(foe);
  // Its moves are written with the hits they have on Regular, and the numbers over it in a fight are those of the run.
  const often = foe !== undefined && foe.acts.some((act) => act >= HITS_MORE.act) && foe.pattern.actions.some((x) => x.effect.some((o) => o.op === "attack" && o.flags === undefined));
  return [...leafPart(id), ...(often ? [{ title: "On Hard", lines: [isLoy(id) ? `Loy's attacks hit once more each turn, up to ${HITS_MORE.loy} times more than this page says. One that hits twice here comes to 3 more, and one that hits once to 2 more, for two thirds as much each time.` : `From stop ${HITS_MORE.from[0]} on its attacks hit once more than this page says, and from stop ${HITS_MORE.from[1]} on twice more. One that hits once here hits for two thirds as much there each time.`] }] : []), ...(more.length === 0 ? [] : [{ title: "What else there is to it", lines: more.map((m) => `**${m.name}**: ${m.says}`) }]), ...opensPart(id), ...(marks.length === 0 ? [] : [{ title: "Marks under it", lines: ["The numbers are those of one moment in a fight.", ...marks] }])];
}
/** The leaf alone, as the page in the game has it too. */
export const leafPart = (id: string): readonly OwnPart[] => (LEAVES[id] === undefined ? [] : [{ title: "From the bestiary", lines: LEAVES[id], place: "first" }]);
