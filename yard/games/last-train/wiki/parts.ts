// What the wiki's pages show that the train keeps in its own data (packages/wiki/src/own.ts): where a
// foe stands and what that does, a boss's own way with the train, the mark a fight has on the map, and the run between
// fights: the map with its kinds of stop, what a fight pays, the shop and Hard.
//
// - 2026-12-13, LN216 and LN217: the owner's words, "carriage" and "activate", as in terms.ts.
// - Every figure is read from the pack: the economy, the map, the train's tuning, each foe's data.
// - A foe or a fight first met in Act 3 has its parts too: the wiki holds its page back until a run has come that far
//   (packages/wiki/src/ask.ts `foldsFrom`). No other line here names one.

import { goldRange, pluralOf } from "../../../packages/core/src/index.ts";
import type { MapRules, StopKindDef } from "../../../packages/core/src/index.ts";
import { UNDER } from "../content/events/wreck.ts";
import { ROOMS, fightsOf, markOf } from "../content/fights.ts";
import type { Foe } from "../content/foes.ts";
import { FOES, HARD } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { ActNo, FightKey, FoeKey } from "../content/keys.ts";
import type { FightKind } from "../content/fights/rows.ts";
import { FIGHTS, fight } from "../content/keys.ts";
import { LEAN } from "../content/lean.ts";
import { CHART } from "../content/map.ts";
import type { FoeTrait } from "../mechanics/train/foe-words/rows.ts";
import { foeTraitSays, foeTraitsTell, traitsOf } from "../mechanics/train/foe-words/table.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { numberWord } from "../mechanics/train/say.ts";
import type { CaseData, FoeData, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

/**
 * own.ts's `OwnPart` and `OwnStop`, which wiki/index.ts hands these to. Written out, since the client reads this file
 * through terms.ts, and own.ts's types bring the site builder's Node files into its typecheck.
 */
type OwnPart = { readonly title: string; readonly lines: readonly string[]; readonly act?: number };
type OwnStop = { readonly id: string; readonly name: string; readonly line: string; readonly said: readonly string[] };

const t = trainTuning(game);
const eco = game.content.economy;
const MAP: MapRules = CHART;

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
/** What a rest at a station heals, as a share of full health: "a third", as the Station term says it. */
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
/** A foe's sentence with each number that Hard has another for followed by it: "with 15 (18 on Hard) health". The two say the same words. */
const onBoth = (regular: string, hard: string): string => {
  const theirs = hard.match(/\d+/g) ?? [];
  let i = 0;
  return regular.replace(/\d+/g, (n) => {
    const h = theirs[i++];
    return h === undefined || h === n ? n : `${n} (${h} on Hard)`;
  });
};
/** A sentence of what is so on Hard alone. */
const onHardAlone = (x: string): string => `On Hard, ${x.charAt(0).toLowerCase()}${x.slice(1)}`;
/** The rule of a thing a foe has of its own, as its badge says it in the first line, with Hard's numbers beside Regular's. */
export const traitOnBoth = (foe: FoeKey, t: FoeTrait): string => {
  const says = (all: typeof HARD): string => foeTraitSays(all[foe].data, t, (k) => one(FOES[k as FoeKey].name)).split("\n")[0]!;
  return traitsOf(FOES[foe].data).includes(t) ? onBoth(says(FOES), says(HARD)) : onHardAlone(says(HARD));
};
/** What a foe's place does to the train, and a boss's own way with it. */
export function foeParts(id: string): OwnPart[] {
  const both = FOES[id as FoeKey]?.data;
  if (both === undefined) return [];
  const [shared, alone] = split(HARD[id as FoeKey].data, both);
  const [regular, hard] = [partsOf(id, FOES), partsOf(id, { ...HARD, [id]: { ...HARD[id as FoeKey], data: shared } })];
  const onHard = foeTraitsTell({ at: both.at, ...alone }, String).map(onHardAlone);
  return regular.map((p, i) => ({ ...p, lines: [...p.lines.map((x, j) => onBoth(x, hard[i]!.lines[j]!)), ...(i === 0 ? onHard : [])] }));
}
/** What a foe has of its own on Hard: what Regular's has too, and what it has there alone. */
function split(hard: FoeData, regular: FoeData): readonly [FoeData, Partial<FoeData>] {
  const parted = (alone: boolean) => Object.fromEntries(Object.entries(hard).filter(([k]) => Object.hasOwn(regular, k) !== alone));
  return [parted(false) as FoeData, parted(true)];
}
function partsOf(id: string, FOES: Readonly<Record<FoeKey, Foe>>): OwnPart[] {
  const foe = FOES[id as FoeKey];
  if (foe === undefined) return [];
  const d = foe.data;
  const lines = [
    // The Riverboat Queen is a she, and nobody says "it" of her.
    `${d.bets === undefined ? "It" : foe.name} ${STANDS[d.at]}.`,
    ...(d.at === "aboard" ? ["The carriage it stands on sits out every pass and every Highball until you beat it."] : []),
    ...foeTraitsTell(d, (k) => one(FOES[k as FoeKey].name)),
  ];
  if (d.bets !== undefined) {
    lines.push(`Each turn she names a number, ${d.bets.first} to begin with. It is how much damage she bets you can't deal her before she moves.`);
    lines.push("Deal her that much, and she loses that much more health, doesn't hit you, and names double the number next turn.");
    lines.push(`Deal her less, and she hits you once for the number. Then she starts again, ${d.bets.step} above where she last started, and by more each time late in a long fight.`);
    lines.push("At two thirds of her health a bet you haven't met is off, and from then on she bets on your Block. Have as much as she names when your turn ends, and she loses that much health and doesn't hit you.", "If she gets there while your turn is ending, she does nothing that turn.");
  }
  if (d.town !== undefined) {
    const model = FOES[d.town.model as FoeKey].name;
    lines.push(`Each turn it builds ${one(model)} while it has the health for it, until ${numberWord(t.townModels)} stand. The first has ${d.town.hp} health, and each after it has ${d.town.step} more.${d.throws === undefined ? "" : " It builds none while the house it throws is on its way or on the line."}`);
    lines.push("It pays for each out of its own health, as much as the model has. So every model you beat brings it nearer its fall.");
    lines.push(`Whether it builds or not, it hits you and your back carriage for ${d.town.shell} each.`);
    lines.push(`When ${inside(foe.name)} falls, its models go with it${d.throws === undefined ? " and the fight is won" : ", and the fight is won once its house is gone too"}.`);
  }
  const town = Object.values(FOES).find((f) => f.data.town?.model === id);
  if (town?.data.town !== undefined) lines.push(`${town.name} builds it out of its own health. The first has ${town.data.town.hp} health, and each after it has ${town.data.town.step} more.`);
  const thrower = Object.values(FOES).find((f) => f.data.throws?.foe === id);
  if (thrower !== undefined) lines.push(`${thrower.name} throws it at half its health, and pays its ${thrower.data.throws!.hp} health.`, "Damage and Block count the same against it.");
  if (d.role === "hook") {
    lines.push(`Each card its hook holds gives ${inside(FOES.hangman.name)} ${t.hangmanStep} Strength.`);
    lines.push("Beat it, and every card it holds drops into your discard pile.");
    lines.push(`When ${inside(FOES.hangman.name)} falls, it goes too and the fight is won.`);
  }
  const before = Object.values(FOES).find((f) => f.data.then?.foe === id);
  if (before !== undefined) lines.push(`It comes when ${inside(before.name)} falls, and the fight goes on.`);
  if (d.role === "hangman") {
    const hook = FOES.hook_car.name;
    lines.push(`${foe.name} takes your back carriage as you come to day ${rowOf("a1-late")} of Act ${foe.act}, and the map shows where. Beat it, and that carriage comes home.`);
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
  const more = (FIGHTS[id as FightKey].onHard ?? []).map((x) => `On Hard ${one(FOES[x.foe].name)} ${STANDS[FOES[x.foe].data.at]} too.`);
  return [
    {
      title: "On the line",
      lines: [
        ...(data === undefined || c.tier === "boss" ? [] : [`The map marks this fight “${markOf(data.trouble)}”.`]),
        ...who,
        ...more,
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
/** The row a scene that acts on the train plays on, counted from 1. */
const rowOf = (scene: string): number => {
  const s = MAP.scenes?.find((x) => x.id === scene);
  if (s === undefined) throw new Error(`wiki/parts.ts: the map has no scene ${scene}`);
  return s.row + 1;
};
const HARD_ACTS = kind("hard").acts ?? [];

/** The map's kinds of stop, each with what it holds: the key the glossary shows, and the front page's links to it. */
export const STOPS: readonly OwnStop[] = [
  { id: "fight", name: kind("fight").word, line: `A fight. It pays ${pays("normal")} money and a card.`, said: [] },
  { id: "hard-fight", name: kind("hard").word, line: `A harder fight. It pays ${pays("elite")} money, a card and a fitting.`, said: [] },
  { id: "pick-up", name: kind("pickup").word, line: "Two riders wait, and you can stop for one.", said: [] },
  { id: "wreck", name: kind("find").word, line: "A loose fitting, there for the taking. Or go under for a better one, for some of your health.", said: [] },
  { id: "water", name: kind("water").word, line: "Heal, or upgrade a card.", said: [] },
  { id: "shop", name: kind("shop").word, line: "It sells cards and fittings. For a price it also takes a card out of your deck, and it buys one from you at half its price, but none you started with.", said: [] },
  { id: "unknown", name: MAP.unknown ?? "Unknown", line: "You see what it is when you reach it, and then you choose what to do. None comes twice in a run, but for the Devil with an offer.", said: ["Unknown"] },
];

/** What core keeps out of a reward and the shop (CardDef `onlyMakes`). */
const ONLY_HEAT = "A card that only generates Heat comes once you hold a card that spends Heat, or beside one.";

const fittings = Object.values(game.content.relics);
const cards = Object.values(game.content.cards);
/** How many there are of each rarity, of the ones asked for: "17 common, 15 uncommon and 5 rare". */
const many = (of: readonly { readonly rarity: string }[], ...rarities: readonly string[]): string => and(rarities.map((r) => `${of.filter((x) => x.rarity === r).length} ${r}`));
/** The fittings a run is offered only from a later act on, by that act. */
const LATER = [2, 3].flatMap((act) => {
  const then = fittings.filter((d) => d.acts?.[0] === act).map((d) => d.name);
  return then.length === 0 ? [] : [`${and(then)} ${then.length === 1 ? "is" : "are"} offered only from Act ${act} on.`];
});

/** The kinds of stop drawn by their weights: every one but those an act holds a set number of, and the act's first. */
const DRAWN = Object.entries(MAP.kinds).filter(([id, k]) => k.weight > 0 && MAP.counts?.[id] === undefined);
const ALL_WEIGHT = DRAWN.reduce((sum, [, k]) => sum + k.weight, 0);
const drawnAt = (id: string): string => `${pct((10000 * kind(id).weight) / ALL_WEIGHT)}`;
/** The first day a kind of stop can stand on, by the map's spacing. */
const dayFrom = (id: string): number => (MAP.spacing?.from?.[id] ?? 0) + 1;

/** How often a stop of each kind stands on an act's map and what holds for it there, by the id it is listed under (`STOPS`). */
export function stopSays(id: string): readonly string[] {
  const often = (k: string): string => `${drawnAt(k)} of the stops the map draws are one.`;
  switch (id) {
    case "fight":
      return [`${drawnAt("fight")} of the stops the map draws are a fight, and an act's first stop always is.`, "The map shows where its foes will be: ahead, alongside or aboard."];
    case "hard-fight":
      return [`${HARD_ACTS.length === 3 ? "Every act has" : `Acts ${and(HARD_ACTS.map(String))} each have`} ${counted("hard")}, none before day ${dayFrom("hard")}.`];
    case "pick-up":
      return [`Every act has ${counted("pickup")}. The rider you leave at the first stands again at the second.`];
    case "wreck":
      return [often("find")];
    case "water":
      return [`${often("water")} None stands before day ${dayFrom("water")}, and the last stop before the boss always is one.`];
    case "shop":
      return [often("shop")];
    case "unknown":
      return [often("unknown"), "The map does not say what stands there, unless Ezra is aboard."];
    default:
      return [];
  }
}

/** The run between fights, a section each. */
export function runParts(): OwnPart[] {
  const rows = MAP.rows;
  const odds = (o: Readonly<Record<string, number>>): string => and(Object.entries(o).map(([r, n]) => `${pct(n)} ${r}`));
  const better = eco.upgradedOfferByAct.flatMap((n, i) => (n > 0 ? [`${pct(n)} in Act ${i + 1}`] : []));
  return [
    {
      title: "The map",
      lines: [
        `Each act is a map of ${rows} rows of stops, a row for each day, and its boss stands past the last. You take one stop a day, and the lines from it show which stops you can take next.`,
        "You see what each stop is before you choose, but not an Unknown. A fight also shows where its foes will be: ahead, alongside or aboard.",
        `The first day is always a fight. The last before the boss is always a station.`,
        `Each act has ${counted("pickup")} Pick-ups. ${HARD_ACTS.length === 3 ? "Every act has" : `Acts ${and(HARD_ACTS.map(String))} have`} ${counted("hard")} hard fights${HARD_ACTS.length === 3 ? "" : " each"}.`,
        `On day ${rowOf("a1-switch")} of Act 1, before your first fight, Buck climbs aboard with a carriage of his own. He brings three cards, and you may keep one. You start that fight with it in your hand.`,
        `${bossNames(1).length > 1 ? `If ${inside(FOES.hangman.name)} is Act 1's boss, it takes your back carriage on day ${rowOf("a1-late")}, where the map has a sign for it.` : `On day ${rowOf("a1-late")} of Act 1 ${inside(FOES.hangman.name)} takes your back carriage, where the map has a sign for it.`} Your train is one carriage short until you beat it.`,
      ],
    },
    {
      title: "After a fight",
      lines: [
        `Win a fight, and you heal ${eco.healAfterCase.regular} health (${eco.healAfterCase.hard} on Hard). When you beat an act's boss you heal ${eco.bossHealMissing.regular === 10000 ? "all you have lost" : `${pct(eco.bossHealMissing.regular)} of the health you have lost`} (${pct(eco.bossHealMissing.hard)} of it on Hard).`,
        `A fight pays ${pays("normal")} money, a hard fight ${pays("elite")} and a boss ${pays("boss")}. The last boss pays nothing, for the run is won.`,
        `You are offered ${numberWord(eco.offerSize ?? 0)} cards. Take one, or skip them.`,
        `A hard fight also offers ${numberWord(eco.eliteRelicOffer)} fittings, and a boss ${numberWord(eco.offerSize ?? 0)} of its own. You can take one, or leave them.`,
      ],
    },
    {
      title: "Which cards you are offered",
      lines: [
        `Each card after a fight is ${odds(eco.offerOdds.normal)}. After a hard fight it is ${odds(eco.offerOdds.elite)}. A boss offers only rare cards.`,
        `There are ${many(cards, "common", "uncommon", "rare")} cards. Until you have found ${numberWord(LEAN.from)}, one is as likely as another of its rarity.`,
        `After that, the cards of the ${numberWord(LEAN.builds)} builds you hold most of come up ${LEAN.weight / LEAN.other} times as often as others of their rarity.`,
        "After your first fight, no card you are offered works only with something your deck has none of, like Heat or cows.",
        "A sign on an offered card shows what it works with: Heat, cows, extra cards or a Flagged foe. A full sign means your deck has the other half of that. An empty one in dashes means it has not, and the card does little until it has.",
        ONLY_HEAT,
        `Some are offered already upgraded: ${and(better)}.`,
        `The shop's cards are ${odds(eco.offerOdds[eco.fence.odds ?? "normal"])}, whatever you hold.`,
      ],
    },
    {
      title: "Which fittings you are offered",
      lines: [
        `A hard fight's fittings and the shop's are drawn from ${many(fittings, "common", "uncommon", "rare")} ones. One is as likely as another, and you are never offered one you have.`,
        `A boss's ${numberWord(eco.offerSize ?? 0)} are drawn from ${fittings.filter((d) => d.rarity === "boss").length} that nothing else gives.`,
        `At a Wreck the loose fitting is a common one. Go under, and you choose from ${numberWord(UNDER.of)} that are uncommon or rare.`,
        ...LATER,
      ],
    },
    {
      title: "What a stop can be",
      lines: [
        `The map sets the first day, the last station, the Pick-ups and the hard fights. Every other stop is drawn: ${and(DRAWN.map(([id, k]) => `${drawnAt(id)} ${k.word}`))}.`,
        `No hard fight stands before day ${dayFrom("hard")}, and no station before day ${dayFrom("water")}.`,
        "But for a fight, the same kind never comes twice running, and two stops you can choose between differ where they can. So the rarer kinds come up a little more often than that.",
      ],
    },
    {
      title: "CowTrain station",
      lines: [`A station gives you one of two things. Take on water, and you heal ${REST} of your full health. Or have the engine shed upgrade ${eco.studyUpgrades === 1 ? "a card" : `${numberWord(eco.studyUpgrades)} cards`}, for the rest of the run.`],
    },
    {
      title: "The shop",
      lines: [
        `The shop sells ${numberWord(eco.fence.cards)} cards and ${numberWord(eco.fence.relics)} fittings.${(eco.fence.attacks ?? 0) > 0 ? " At least one of the cards is an attack." : ""}`,
        `A common card costs ${eco.cardPrice.common} money, an uncommon one ${eco.cardPrice.uncommon} and a rare one ${eco.cardPrice.rare}.`,
        `A common fitting costs ${eco.relicPrice.common}, an uncommon one ${eco.relicPrice.uncommon} and a rare one ${eco.relicPrice.rare}. One of the ${numberWord(eco.fence.relics)} is always a common one for ${eco.fence.cheapRelic}.`,
        ONLY_HEAT,
        `Taking a card out of your deck costs ${eco.removal.base} money the first time, and ${eco.removal.step} more each time after. The shop takes one card a visit.`,
        "The shop also buys one card from you a visit, at half its price, but none you started with.",
      ],
    },
    {
      title: "Hard",
      lines: [
        `After a fight you heal ${eco.healAfterCase.hard}, not ${eco.healAfterCase.regular}. Between acts you heal ${pct(eco.bossHealMissing.hard)} of the health you have lost.`,
        "Nearly every hit does more, and in Acts 1 and 2 the foes have more health. From Act 2 on some fights bring more foes.",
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

/** Who stands in a fight, by their names: "two Rodeo Clowns and a Bronc Rider". */
export function whoIn(k: FightKey): string {
  const names = ROOMS[k].map((f) => FOES[f].name);
  const several = (n: number, name: string): string => `${numberWord(n)} ${/^Her /.test(name) ? `of ${name}` : pluralOf(name)}`;
  return and([...new Set(names)].map((name) => ((n) => (n > 1 ? several(n, name) : one(name)))(names.filter((x) => x === name).length)));
}

/** Who can wait at the end of an act, by name: in Act 3 the Devil alone, however many ways he fights. */
export const bossNames = (act: ActNo): readonly string[] => [...new Set(fightsOf(act, "boss").map((k) => FOES[ROOMS[k][0]].name))];
/** The start of a sentence on the back carriage, which the Hangman Express alone takes. */
export const HOOKED = bossNames(1).length > 1 ? `Late in Act 1, if ${inside(FOES.hangman.name)} is its boss, it` : `Late in Act 1 ${inside(FOES.hangman.name)}`;
/** What an act with several boss fights does with them; nothing while each act has one. */
export const ONE_WAITS: readonly string[] = ([1, 2, 3] as const).some((act) => fightsOf(act, "boss").length > 1) ? ["An act has several boss fights, and a run has one of them. The map shows which one from the act's first day. It is never the one you met last."] : [];

/** Said where one foe has several boss fights in an act: the Devil in Act 3. */
const ways = (act: ActNo): string => ((n) => (bossNames(act).length === 1 && n > 1 ? ` There are ${numberWord(n)} ways this foe fights, and the map shows which one you get from the act's first day.` : ""))(fightsOf(act, "boss").length);

/** The fights an act can hold: its first, its plain ones, its hard ones and its boss, each with who stands there and the first day it can. */
export function actFights(act: ActNo): readonly string[] {
  const said = (k: FightKey, first: number): string => {
    const day = (MAP.caseRows?.[fight(k)] ?? 0) + 1;
    return `${game.content.cases[fight(k)]!.name} (${whoIn(k)}${day > first ? `, from day ${day}` : ""})`;
  };
  const line = (opens: string, kind: FightKind, first: number): string[] => ((of) => (of.length === 0 ? [] : [`${opens} ${and(of.map((k) => said(k, first)))}.`]))(fightsOf(act, kind));
  return [
    ...line(fightsOf(act, "open").length > 1 ? "The first fight is one of these:" : "The first fight is", "open", 1),
    ...line("Fights after that:", "plain", 2),
    ...line(`Hard fights, from day ${dayFrom("hard")}:`, "hard", dayFrom("hard")),
    `The boss is ${bossNames(act).length > 1 ? "one of these: " : ""}${and(bossNames(act).map(inside))}.${ways(act)}`,
    "Each is as likely as another of its kind, and a map deals them all once before one comes again. What you met last run comes last.",
  ];
}
