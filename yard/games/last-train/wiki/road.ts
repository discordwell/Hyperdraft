// What stands at the stops of the road between fights, as the wiki has it: each happening of the Unknown stops, the Devil's
// offers, a Wreck and each act's Pick-ups, once each. Data first (`HAPPENINGS`), for whatever lays a page out: its key, name,
// act, picture, what is said there, and its choices as rows; its words as today's panel shows them are pages.ts's.
//
// - What a choice costs and gives is the road's own words for it (mechanics/road/steps.ts), the ones its page in the run and
//   the map say, read of no particular run: no fitting or card the seed picks is named (`At.stop` null).
// - The page of one is `v:<key>` (pages.ts `eventPage`): the map leads there from a stop Ezra has told of.
//
// 2026-12-24, the owner: "if I had the cow who reveals unknown events, to actually be able to look up what those are in the wiki!"

import type { RunState } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import type { CastFight } from "../content/events/cast.ts";
import { CAST_FIGHTS, CAST_FOES } from "../content/events/cast.ts";
import type { EventKey } from "../content/events/index.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import { DEALS, MOST_DEALS, OFFERS, OFFER_KEYS } from "../content/events/offers.ts";
import type { Choice, Step, StepOf } from "../content/events/rows.ts";
import { WRECK } from "../content/events/wreck.ts";
import { game } from "../content/index.ts";
import type { ActNo } from "../content/keys.ts";
import { fight } from "../content/keys.ts";
import type { RiderKey } from "../content/riders.ts";
import { OWED, RIDERS, RIDER_KEYS } from "../content/riders.ts";
import { STOP_SCENES } from "../content/seams.ts";
import { rowOfScene } from "../mechanics/road/chart.ts";
import type { At } from "../mechanics/road/steps.ts";
import { asksWords, givesWords } from "../mechanics/road/steps.ts";
import { ownersName, riderWords } from "../mechanics/road/terms.ts";
import { takesPlainPlace } from "../mechanics/train/carriages.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import type { TrainRun } from "../mechanics/types.ts";
import { whoIn } from "./parts.ts";

/** One way through it: what it costs, "" for nothing, and what it gives. `when`: only in a run that has done this. `meets`: the fight it leads to and who stands in it. `leads`: the pages of those, and of a rider who climbs aboard. */
export type HappeningWay = { readonly name: string; readonly costs: string; readonly gives: string; readonly when?: string; readonly meets?: string; readonly leads: readonly string[] };
/**
 * One thing that can stand at a stop. `act`: the first it can stand in. `picture`: the name its art goes by, its scene's.
 * `where`: at which stop, from which day, and how often. `says`: what is said there, and by whom. `note`: what holds
 * beside its choices. `asks`: what a player who has none of its words looks for it by: what one gets there, and who stands there.
 */
export type Happening = { readonly key: string; readonly name: string; readonly act: ActNo; readonly picture: string | null; readonly where: string; readonly says: { readonly by: string; readonly text: string } | null; readonly ways: readonly HappeningWay[]; readonly note: string; readonly asks: readonly string[] };

const t = trainTuning(game);
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** Where a choice is read for the wiki: an act, of no run, with the train every run starts with and no fitting on it. Its words ask nothing else of one. */
const reading = (act: ActNo): At => ({ game, run: { act, relics: [] as RunState["relics"], deck: {} } as RunState, r: { flatcars: t.startFlatcars } as TrainRun, stop: null, choice: "" });

const sceneOf = (key: string) => {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`wiki/road.ts: the story has no scene ${key}`);
  return s;
};

/** The first line said at one of its scenes, or null where nothing is. */
function saidAt(...ids: readonly string[]): Happening["says"] {
  for (const id of ids) {
    const slot = STOP_SCENES[id]?.[0];
    const panel = (Array.isArray(slot) ? slot.at(-1) : slot) as { readonly says: readonly { readonly who: { readonly person?: string }; readonly says: string }[] } | undefined;
    const line = panel?.says[0];
    if (line === undefined) continue;
    const who = line.who.person === undefined ? "villain" : line.who.person;
    return { by: cap(story.cast.find((c) => c.id === who)?.name ?? ""), text: line.says };
  }
  return null;
}

const meetsIn = (who: CastFight): string => `${game.content.cases[fight(CAST_FIGHTS[who])]!.name}: ${whoIn(CAST_FIGHTS[who])}.`;
/** The fights a choice leads to: the one it starts or puts ahead, and the one a debt brings. */
const fightsOf = (steps: readonly Step[]): readonly CastFight[] => steps.flatMap((s) => (s.do === "fight" || s.do === "ahead" ? [s.who] : s.do === "tab" ? ["repossession" as const] : []));
const foesIn = (who: CastFight): readonly string[] => game.content.cases[fight(CAST_FIGHTS[who])]!.enemies.map((e) => `e:${e.enemy}`);
/** The foe who joins a fight over what is owed. */
const joinsOf = (steps: readonly Step[]): readonly string[] => steps.flatMap((s) => { const by = s.do === "owe" ? OWED[s.what].joins : undefined; return by === undefined ? [] : [`e:${CAST_FOES[by]}`]; });

const way = (act: ActNo, c: Pick<Choice, "name" | "steps">, when?: string): HappeningWay => {
  const fights = fightsOf(c.steps);
  return {
    name: c.name, costs: asksWords(reading(act), c.steps), gives: givesWords(reading(act), c.steps), leads: [...new Set([...fights.flatMap(foesIn), ...joinsOf(c.steps)])],
    ...(when === undefined ? {} : { when }), ...(fights.length === 0 ? {} : { meets: fights.map(meetsIn).join(" ") }),
  };
};

/** What each thing a choice does is looked for by, in the words of a player who has none of the game's. */
const SOUGHT: { readonly [K in Step["do"]]?: (s: StepOf<K>) => readonly string[] } = {
  heal: () => ["heal", "rest"],
  grow: () => ["more health"],
  money: () => ["get money"],
  carriage: () => ["another carriage", "longer train"],
  cards: (s) => [`${s.of} card`, "new card"],
  fitting: (s) => [...s.of.map((r) => `${r} fitting`), "fitting", "relic"],
  work: (s) => (s.work === "remove" ? ["remove a card", "take a card out of your deck"] : ["upgrade a card", "better card"]),
  ask: (s) => ({ siding: ["sell a card"], repent: ["remove a card", "take a card out of your deck"], sell: ["sell a card", "sell a fitting"], favour: ["cheat death", "extra life"] })[s.of],
  fight: () => ["fight"],
  ahead: () => ["hard fight"],
  jump: () => ["skip a day"],
  bill: () => ["bill of sale"],
};
const sought = (steps: readonly Step[]): readonly string[] => steps.flatMap((s) => [...((SOUGHT[s.do] as ((s: Step) => readonly string[]) | undefined)?.(s) ?? []), ...(s.do === "fight" ? sought(s.won) : [])]);
/** What a player types for something to find it: what is chosen there, what one gets there, and who stands there. */
const asksFor = (choices: readonly Pick<Choice, "name" | "steps">[], who: readonly string[] = []): readonly string[] => [...new Set([...choices.map((c) => c.name), ...who, ...choices.flatMap((c) => sought(c.steps))])];

/** What a choice's `was` and `not` turn on, as a sentence opens with it: what she did there, or who she left. */
function whenOf(key: string, c: Choice): string | undefined {
  const on = (what: string): string => {
    const [where, how] = what.split("/") as [string, string];
    if (where === "left") return `you left ${cap(RIDERS[how as keyof typeof RIDERS].name).replace(/^The /, "the ")} at their Pick-up`;
    return `you chose "${EVENTS[where as EventKey].choices.find((x) => x.key === how)!.name}" at ${sceneOf(where).title}`;
  };
  // A choice with another in its place is said by when that one stands: the one that stands without it needs no word.
  return c.was === undefined ? undefined : `If ${on(c.was)}`;
}

const KEEP = "You can always keep rolling.";

/** The riders have carriages of their own (`TrainTuning.ridersCarriages`), and the wiki says what those do. */
export const OWN = t.ridersCarriages;
/** Which of a train's carriages is whose, where they do. */
export const STANDS = "Your plain carriages stand first, then your riders' in the order they came aboard, and Buck's is the last of them.";
/** What Buck's is, where they do. */
export const BUCKS_TOO = "In your first run Buck's carriage is a plain one. From your second run on it has the rule of one rider's carriage, and you are told which as he climbs aboard.";
/** What a rider brings, and a full train gets for it. */
export const bringsSaid = (k: RiderKey): string =>
  OWN ? `One more carriage. If your train has ${t.cap} already, ${takesPlainPlace(ownersName(RIDERS[k].name), `${t.pickUpAtCap} money`)}` : `One more carriage, or ${t.pickUpAtCap} money if your train has ${t.cap} already.`;

/** The page of a rider, by who it is. */
export const riderPage = (k: RiderKey): string => `rider-${k.replace(/_/g, "-")}`;

function happening(key: EventKey): Happening {
  const { act, after, boss, choices } = EVENTS[key];
  const { title } = sceneOf(key);
  const where =
    after === undefined
      ? `At an Unknown stop in Act ${act}, from day ${rowOfScene(key) + 1} on. Never twice in a run.`
      : `At an Unknown stop in Act ${act}, the next one you come to after ${sceneOf(after).title}, from day ${rowOfScene(key) + 1} on. Never twice in a run.`;
  const only = boss === undefined ? "" : ` Only in a run whose Act ${act} ends on ${game.content.cases[fight(boss)]!.name.replace(/^The /, "the ")}.`;
  const who = (sceneOf(key).meets ?? []).map((m) => story.cast.find((c) => c.id === m.person)!.name);
  return { key, name: title, act, picture: `panel/${key.replace(/-/g, "_")}`, where: `${where}${only}`, says: saidAt(key, ...choices.map((c) => `${key}/${c.key}`)), ways: choices.map((c) => way(act, c, whenOf(key, c))), note: KEEP, asks: asksFor(choices, who) };
}

const DEAL_ACTS = Object.keys(DEALS).map(Number) as ActNo[];
const deal: Happening = {
  key: "deal", name: sceneOf(DEALS[1].scene).title, act: 1, picture: `panel/${DEALS[1].scene.replace(/-/g, "_")}`,
  where: `At an Unknown stop, from day ${rowOfScene(DEALS[1].scene) + 1} of Act ${DEAL_ACTS[0]} to the end of Act ${DEAL_ACTS.at(-1)}. ${cap(numberWord(MOST_DEALS))} times a run at most.`,
  says: saidAt("deal/price"),
  ways: OFFER_KEYS.map((k) => way(1, OFFERS[k])),
  note: "The Devil makes two of these at a time, and you can say no to both. As Act 3 starts he takes the card his bill of sale is on, and a carriage.",
  asks: asksFor(OFFER_KEYS.map((k) => OFFERS[k]), ["the Devil", "the Devil's offer"]),
};

const wreck: Happening = {
  key: "wreck", name: game.content.map!.kinds["find"]!.word, act: 1, picture: null,
  where: "At a Wreck, which the map shows.", says: null, ways: WRECK.map((c) => way(1, c)), note: KEEP, asks: asksFor(WRECK),
};

/** The riders of an act: two wait at each of its Pick-ups. */
const pickup = (act: ActNo): Happening => ({
  key: `pickup-${act}`, name: `${game.content.map!.kinds["pickup"]!.word}, Act ${act}`, act, picture: null,
  where: `At a Pick-up in Act ${act}, which the map shows. Two of these wait there, and the one you leave is at the act's next Pick-up.`,
  says: null,
  ways: RIDER_KEYS.filter((k) => RIDERS[k].act === act).map((k) => ({ name: cap(RIDERS[k].name), costs: RIDERS[k].health === undefined ? "" : `${RIDERS[k].health} health`, gives: `${riderWords(game, k)} ${bringsSaid(k)}`, leads: [`u:${riderPage(k)}`] })),
  note: KEEP,
  asks: [...RIDER_KEYS.filter((k) => RIDERS[k].act === act).map((k) => RIDERS[k].name), "riders", "another carriage", "longer train"],
});

/** Everything that can stand at a stop of the road, in the order of the acts. */
export const HAPPENINGS: readonly Happening[] = [...EVENT_KEYS.map(happening), deal, wreck, ...([1, 2, 3] as const).map(pickup)];

/** A choice in a line: "Haul a carriage out (9 health): One more carriage." */
export const wayLine = (w: HappeningWay): string => `${w.when === undefined ? "" : `${w.when}: `}${w.name}${w.costs === "" ? "" : ` (${w.costs})`}: ${w.gives}${w.meets === undefined ? "" : ` ${w.meets}`}`;

/** The same as the page a run is planned from lists it, a line each, without what turns on what the run has done. */
const lines = (all: readonly Happening[], opens: (h: Happening) => string = () => ""): string[] => all.flatMap((h) => h.ways.filter((w) => w.when === undefined).map((w) => `${opens(h)}${wayLine(w)}`));
const of = (key: string): readonly Happening[] => HAPPENINGS.filter((h) => h.key === key);
export const ridersSaid = (): string[] => RIDER_KEYS.map((k) => `Act ${RIDERS[k].act}. ${RIDERS[k].name}${RIDERS[k].health === undefined ? "" : ` (${RIDERS[k].health} health)`}: ${riderWords(game, k)}`);
export const wreckSaid = (): string[] => lines(of("wreck"));
export const offersSaid = (): string[] => lines(of("deal"));
export const unknownsSaid = (): string[] => lines(HAPPENINGS.filter((h) => Object.hasOwn(EVENTS, h.key)), (h) => `Act ${h.act}. ${h.name}. `);
