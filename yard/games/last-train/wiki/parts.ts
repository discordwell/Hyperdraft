// What the wiki's pages show that the train keeps in its own data (packages/wiki/src/own.ts): where a
// foe stands and what that does, a boss's own way with the train, the mark a fight has on the map, and the run between
// fights: the map with its kinds of stop, what a fight pays, the shop and Hard.
//
// - 2026-12-13, LN216 and LN217: the owner's words, "carriage" and "activate", as in terms.ts.
// - Every figure is read from the pack: the economy, the map, the train's tuning, each foe's data.
// - No foe first met in Act 3 is named here (packages/wiki/src/left-out.ts leaves them out of the site), so a fight or a
//   foe of that act is never asked for.

import { goldRange } from "../../../packages/core/src/index.ts";
import type { MapRules, StopKindDef } from "../../../packages/core/src/index.ts";
import { ROOMS, markOf } from "../content/fights.ts";
import { FOES } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { FightKey, FoeKey } from "../content/keys.ts";
import { CHART } from "../content/map.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { numberWord } from "../mechanics/train/words.ts";
import type { CaseData, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

/**
 * own.ts's `OwnPart` and `OwnStop`, which wiki/index.ts hands these to. Written out, since the client reads this file
 * through terms.ts, and own.ts's types bring the site builder's Node files into its typecheck.
 */
type OwnPart = { readonly title: string; readonly lines: readonly string[] };
type OwnStop = { readonly id: string; readonly name: string; readonly line: string; readonly said: readonly string[] };

const t = trainTuning(game);
const eco = game.content.economy;
const MAP: MapRules = CHART;

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
/** What a rest at Water heals, as a share of full health: "a third", as the Water term says it. */
const REST = Math.round(10000 / eco.restHeal) === 3 ? "a third" : `${Math.round(eco.restHeal / 100)}%`;
const pct = (bps: number): string => `${Math.round(bps / 100)}%`;
/** A foe's name inside a sentence, where its article is no capital: "the Company Town". */
const inside = (name: string): string => name.replace(/^The /, "the ");
/** "a Heeler", "the Rail Gang". */
const one = (name: string): string => (/^The /.test(name) ? inside(name) : `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`);
/** What a fight pays, as its least and most: "10 to 20". */
const pays = (tier: "normal" | "elite" | "boss"): string => {
  const { lo, hi } = goldRange(eco, tier);
  return lo === hi ? String(lo) : `${lo} to ${hi}`;
};

// ---- a foe and a fight ------------------------------------------------------------------------------------------------

/** Where a foe stands, as a sentence says it of one. */
const STANDS: Readonly<Record<Trouble, string>> = { ahead: "stands ahead, on the line", alongside: "rides alongside", aboard: "climbs aboard, onto one of your carriages" };
/** What a foe's place does to the train, and a boss's own way with it. */
export function foeParts(id: string): OwnPart[] {
  const foe = FOES[id as FoeKey];
  if (foe === undefined) return [];
  const d = foe.data;
  const lines = [
    `It ${STANDS[d.at]}.`,
    ...(d.inWay === true ? ["It stands in the way: your carriages hit it before any other foe. A card you play can reach past it."] : []),
    ...(d.at === "aboard" ? ["The carriage it stands on sits out every pass and every Highball until you beat it."] : []),
    ...(d.smoke === true ? ["It rides in the smoke: its next move is hidden until something hits it that turn."] : []),
  ];
  if (d.town !== undefined) {
    const model = FOES[d.town.model as FoeKey].name;
    lines.push(`Each turn it builds ${one(model)}, until ${numberWord(t.townModels)} stand. The first has ${d.town.hp} health, and each after it has ${d.town.step} more.`);
    lines.push("It pays for each out of its own health, as much as the model has. So every model you beat brings it nearer its fall.");
    lines.push(`With ${numberWord(t.townModels)} standing, or too little health left for the next, it hits you and your back carriage for ${d.town.shell} each instead.`);
    lines.push(`When ${inside(foe.name)} falls, its models go with it and the fight is won.`);
  }
  const town = Object.values(FOES).find((f) => f.data.town?.model === id);
  if (town?.data.town !== undefined) lines.push(`${town.name} builds it out of its own health. The first has ${town.data.town.hp} health, and each after it has ${town.data.town.step} more.`);
  if (d.role === "hook") {
    lines.push(`Each card its hook holds gives ${inside(FOES.hangman.name)} ${t.hangmanStep} Strength.`);
    lines.push("Beat it, and every card it holds drops into your discard pile.");
    lines.push(`When ${inside(FOES.hangman.name)} falls, it goes too and the fight is won.`);
  }
  if (d.role === "hangman") {
    const hook = FOES.hook_car.name;
    lines.push(`${foe.name} takes your back carriage late in Act ${foe.act}. Beat it, and that carriage comes home.`);
    lines.push(`Each carriage the ${hook} takes off your train gives ${inside(foe.name)} ${t.hangmanStep} Strength, until you beat the ${hook}.`);
  }
  return [{ title: "On the line", lines }];
}

/** What the map shows of a fight before you choose it, who stands where, and what winning it does for the train. */
export function fightParts(id: string): OwnPart[] {
  const room = ROOMS[id as FightKey];
  const c = Object.values(game.content.cases).find((x) => x.id === id);
  if (room === undefined || c === undefined) return [];
  const data = c.mech?.[TRAIN] as CaseData | undefined;
  const who = [...new Set(room)].map((k) => {
    const n = room.filter((x) => x === k).length;
    const name = FOES[k].name;
    return `${n > 1 ? `Each ${name}` : name} ${STANDS[FOES[k].data.at]}.`;
  });
  return [
    {
      title: "On the line",
      lines: [
        ...(data === undefined || c.tier === "boss" ? [] : [`The map marks this fight “${markOf(data.trouble)}”.`]),
        ...who,
        ...(data?.bringsBackCar === true ? ["Win, and the carriage it took comes home."] : []),
      ],
    },
  ];
}

// ---- the run between fights -------------------------------------------------------------------------------------------

const kind = (id: string): StopKindDef => {
  const k = MAP.kinds[id];
  if (k === undefined) throw new Error(`wiki/parts.ts: the map has no kind of stop ${id}`);
  return k;
};
/** The kinds counted in each act: how many of each an act's map holds. */
const counted = (id: string): string => numberWord(MAP.counts?.[id]?.most ?? 0);
const FITTINGS_FOUND = ((): number => {
  const d = kind("find").does;
  return d.does === "prize" ? (d.relics ?? 0) : 0;
})();
/** The row a scene that acts on the train plays on, counted from 1. */
const rowOf = (scene: string): number => {
  const s = MAP.scenes?.find((x) => x.id === scene);
  if (s === undefined) throw new Error(`wiki/parts.ts: the map has no scene ${scene}`);
  return s.row + 1;
};
const HARD_ACTS = kind("hard").acts ?? [];
const OFFER_ACT = kind("deal").acts?.[0];

/** The map's kinds of stop, each with what it holds: the key the glossary shows, and the front page's links to it. */
export const STOPS: readonly OwnStop[] = [
  { id: "fight", name: kind("fight").word, line: `A fight. It pays ${pays("normal")} money and a card.`, said: [] },
  { id: "hard-fight", name: kind("hard").word, line: `A harder fight. It pays ${pays("elite")} money, a card and a fitting.`, said: [] },
  { id: "pick-up", name: kind("pickup").word, line: "One more carriage for your train.", said: [] },
  { id: "find", name: kind("find").word, line: `${cap(numberWord(FITTINGS_FOUND))} fittings. You take one, or leave both.`, said: [] },
  { id: "water", name: kind("water").word, line: "Heal, or make a card better.", said: [] },
  { id: "shop", name: kind("shop").word, line: "It sells cards and fittings. For a price it also takes a card out of your deck.", said: [] },
  { id: "unknown", name: MAP.unknown ?? "Unknown", line: `You see what it is when you reach it. In Act ${OFFER_ACT} it is ${inside(kind("deal").word)}.`, said: ["Unknown"] },
];

/** What core keeps out of a reward and the shop (CardDef `onlyMakes`). */
const ONLY_HEAT = "A card that only makes Heat comes once you hold a card that spends Heat, or beside one.";

/** The run between fights, a section each. */
export function runParts(): OwnPart[] {
  const rows = MAP.rows;
  const odds = (o: Readonly<Record<string, number>>): string => and(Object.entries(o).map(([r, n]) => `${pct(n)} ${r}`));
  const better = eco.upgradedOfferByAct.flatMap((n, i) => (n > 0 ? [`${pct(n)} in Act ${i + 1}`] : []));
  return [
    {
      title: "The map",
      lines: [
        `Each act is a map of ${rows} rows of stops, and its boss stands past the last. You take one stop a row, and the lines from it show which stops you can take next.`,
        "You see what each stop is before you choose, but not an Unknown. A fight also shows where its foes will be: ahead, alongside or aboard.",
        `The first row is always a fight. The last is always Water.`,
        `Each act has ${counted("pickup")} Pick-ups. Acts ${and(HARD_ACTS.map(String))} have ${counted("hard")} hard fights each. Act ${OFFER_ACT} has The Offer.`,
        `On row ${rowOf("a1-switch")} of Act 1, before your first fight, Buck climbs aboard with a carriage of his own. He brings three cards, and you may keep one. You start that fight with it in your hand.`,
        `On row ${rowOf("a1-late")} of Act 1 ${inside(FOES.hangman.name)} takes your back carriage. Your train is one carriage short until you beat it.`,
      ],
    },
    {
      title: "After a fight",
      lines: [
        `Win a fight, and you heal ${eco.healAfterCase.regular} health. When you beat an act's boss you heal ${eco.bossHealMissing.regular === 10000 ? "all you have lost" : `${pct(eco.bossHealMissing.regular)} of the health you have lost`}.`,
        `A fight pays ${pays("normal")} money, a hard fight ${pays("elite")} and a boss ${pays("boss")}. The last boss pays nothing, for the run is won.`,
        `You are offered ${numberWord(eco.offerSize ?? 0)} cards. Take one, or skip them.`,
        `Each card after a fight is ${odds(eco.offerOdds.normal)}. After a hard fight it is ${odds(eco.offerOdds.elite)}. A boss offers only rare cards.`,
        ONLY_HEAT,
        `Some cards you are offered are already better ones, marked +: ${and(better)}.`,
        `A hard fight also offers ${numberWord(eco.eliteRelicOffer)} fittings, and you take one.`,
      ],
    },
    {
      title: "Water",
      lines: [`Water gives you one of two things. Take on water, and you heal ${REST} of your full health. Or work on ${eco.studyUpgrades === 1 ? "a card" : `${numberWord(eco.studyUpgrades)} cards`} in the engine shed, and it is better for the rest of the run.`],
    },
    {
      title: "The shop",
      lines: [
        `The shop sells ${numberWord(eco.fence.cards)} cards and ${numberWord(eco.fence.relics)} fittings.${(eco.fence.attacks ?? 0) > 0 ? " At least one of the cards is an attack." : ""}`,
        `A common card costs ${eco.cardPrice.common} money, an uncommon one ${eco.cardPrice.uncommon} and a rare one ${eco.cardPrice.rare}.`,
        `A common fitting costs ${eco.relicPrice.common}, an uncommon one ${eco.relicPrice.uncommon} and a rare one ${eco.relicPrice.rare}.`,
        ONLY_HEAT,
        `Taking a card out of your deck costs ${eco.removal.base} money the first time, and ${eco.removal.step} more each time after. The shop takes one card a visit.`,
      ],
    },
    {
      title: "Hard",
      lines: [
        `After a fight you heal ${eco.healAfterCase.hard}, not ${eco.healAfterCase.regular}. Between acts you heal ${pct(eco.bossHealMissing.hard)} of the health you have lost.`,
        "Every foe has more health, and each of its hits does 1 more.",
        `Your deck also holds ${one(game.content.cards[game.content.hardJunk]?.name ?? "")}, which never leaves it.`,
      ],
    },
  ];
}

/** The lines of one of those sections, for the page of the word it explains (terms.ts). */
export function runLines(title: string): readonly string[] {
  const part = runParts().find((p) => p.title === title);
  if (part === undefined) throw new Error(`wiki/parts.ts: the run has no part ${title}`);
  return part.lines;
}
