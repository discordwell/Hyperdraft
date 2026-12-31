// The wiki's data for Delve! (stage W1), on what the game declares (packages/wiki/src/pack.ts `packWiki`): its cards,
// keepsakes, foes and fights from its pack, its rules from its two modules (the course's, the noise's), each status of its
// table, and its words. This file adds what only a person writes, in the game's own words: what is true now, and no
// strategy.
//
// - `differ`: the front page, for a player who knows the genre: what is standard, then what is different, each with the
//   rules that give it in full. Its figures are read from the game's tuning and content.
// - `sectionTitles`: the two modules' sections by the player's words.
// - `examples`: the rules' executable examples (examples/), each shown with the rules bible/rules.json says it shows.
// - `drawn`, `pictures`: the client draws every picture in code (client/art.tsx `art.standIn`), so the wiki draws them
//   with it; the picture table names the drawing of each key the wiki names otherwise.
// - `own.caseParts`: what a fight's own data sets, on its page: its place, its seam, a chosen Fight's ore, what its noise
//   wakes.
// - `own.enemyParts`: what a foe's own course data sets, on its page: whether it snaps and for what, whether it is a night
//   thing.
// - `own.runParts`, `own.stops`: the run between fights, from the map, the events, the economy and the offers' tiers.
// - `exampleWords`, `exampleStyle`: the examples in the game's words (./examples.ts).
// - `glyphs`, `partGlyphs`: the words of the intent chips' glyphs; their drawings are the client's (client/glyphs.tsx).
// - `credits`: the client's own list (../audio/credits.ts), the same the game's credits page draws.
// - The glossary's terms are the game's registry (./terms.ts), read by the wiki's loader beside this module.

import { fileURLToPath } from "node:url";
import type { ModuleExample } from "../../../packages/core/src/index.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { packBook } from "../../../packages/wiki/src/pack.ts";
import type { RunState } from "../../../packages/core/src/index.ts";
import type { Manual, ManualBlock } from "../../../packages/wiki/src/manual.ts";
import { packManual } from "../../../packages/wiki/src/manual.ts";
import type { Model } from "../../../packages/wiki/src/model.ts";
import type { OwnPart, Was } from "../../../packages/wiki/src/own.ts";
import { CREDIT_PARTS } from "../audio/credits.ts";
import rulesFile from "../bible/rules.json" with { type: "json" };
import type { EventDef } from "../content/events.ts";
import { EVENTS, betOf, walksOn } from "../content/events.ts";
import type { DigDef } from "../content/digs.ts";
import { DIGS, SWING_NOISE } from "../content/digs.ts";
import type { Change } from "../content/events.ts";
import { foeId } from "../content/foes.ts";
import { getWord } from "../mechanics/course/changes.ts";
import { siteOf } from "../mechanics/course/digsite.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { game } from "../content/index.ts";
import { examples } from "../examples/index.ts";
import { plainPay, plainPayWords } from "../mechanics/course/forge.ts";
import { behindSays, holeIn, partWord } from "../mechanics/course/behind.ts";
import { caseData, isNight, placeOf, snapsOf } from "../mechanics/course/data.ts";
import { getsWords, priceWords } from "../mechanics/course/events.ts";
import { DRAW_PER_FOUND } from "../mechanics/course/index.ts";
import { CALLED, type Called, IT, calledOf } from "../mechanics/course/foes/called.ts";
import { ruleOf, snapsPast } from "../mechanics/course/foes/index.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { sizes } from "../mechanics/course/who.ts";
import { PLACE_NAMES, digNeeds, levelName, tierName } from "../mechanics/course/words.ts";
import { wakingWords } from "../mechanics/noise/index.ts";
import { NOISE_TUNING, noiseTuning } from "../mechanics/noise/tuning.ts";
import type { Place } from "../mechanics/types.ts";
import { PLACES } from "../mechanics/types.ts";
import { exampleStyle, exampleWords } from "./examples.ts";
import { called } from "./called.ts";
import { roomsOf } from "./foes.ts";
import { turnsOf } from "./king.ts";
import { letters } from "./letters.ts";
import { READINGS, STRONG_DECK } from "./readings.ts";
import { BOSS_HEALS, FIGHT_HEALS, ON_EVERY_PATH, STOPS, listed, pct, said } from "./run.ts";

/** The rule sections by the player's words: the course's rules, and the noise's. */
const SECTION_TITLES: Readonly<Record<string, string>> = { course: "The blocks", noise: "Noise" };

/** Each rule's number in the wiki's rule book, by its id (`course.width`). */
const numberOf: ReadonlyMap<string, number> = new Map(packBook(game, SECTION_TITLES).rules.flatMap((r) => (r.id === undefined ? [] : [[r.id, r.n] as const])));

/** The rules an example shows, by their numbers: those bible/rules.json lists it under. */
function taught(id: string): number[] {
  const rows = (rulesFile as { readonly rules: readonly { readonly id: string; readonly examples?: readonly string[] }[] }).rules;
  return rows.filter((r) => r.examples?.includes(id) === true).flatMap((r) => (numberOf.has(r.id) ? [numberOf.get(r.id)!] : []));
}

/** The rules' examples, each naming the rules it shows by their numbers in the wiki's book. */
const EXAMPLES: readonly ModuleExample[] = examples.map((e) => (e.teaches.length > 0 ? e : { ...e, teaches: taught(e.id) }));

/** The rule numbers a front-page item cites, by rule id. */
const rules = (...ids: string[]): number[] =>
  ids.map((id) => {
    const n = numberOf.get(id);
    if (n === undefined) throw new Error(`the front page cites ${id}, which is no rule of the game's`);
    return n;
  });

const COURSE = courseTuning(game);
const NOISE = noiseTuning(game);
const [MEADOW, CAVES, OLD_COUNTRY] = COURSE.lengths;
const STARTER = game.content.starterDeck.length;
const FIRST = game.content.firstChoice;
const ECO = game.content.economy;
const OFFER = ECO.offerSize;
const WALLS_COME = courseTuning(game).wallOffers;
const RUBBLE = game.content.cards[game.content.hardJunk as keyof typeof game.content.cards]?.name;
/** A plain fight's noise, and a harder one's, as the act's count adds it (rule noise.act-count). */
const CELL = NOISE.cell / NOISE.unit;
const CELL_HARDER = NOISE.cellHarder / NOISE.unit;

/**
 * Each place's plate, as the client draws a fight's place (client/art.tsx `PLATE`, the stage's backdrop by its key): the
 * meadow's night, the caves' stair, the King's Country's hall.
 */
const PLATE: Readonly<Record<Place, string>> = { fell: "bg/meadow/night", salt: "bg/caves/stair", hall: "bg/oldcountry/hall" };

/**
 * The picture table: each key the wiki names that the client draws by another. A foe by its figure (`enemy/<id>`), and a
 * fight by its place's plate. The tinker as his event draws him.
 */
const PICTURES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.keys(game.content.enemies).map((id) => [`char/${id}/idle`, `enemy/${id}`])),
  ...Object.fromEntries(Object.values(game.content.cases).map((c) => [c.place.plate, PLATE[placeOf(game, c.id, c.act)]])),
  "person/delve_tinker": "event/tinker",
};

/** The people a run meets, each with what the game says of them. 2026-12-23: a stop is a place, so only the tinker, who walks the road. */
const PEOPLE: NonNullable<PackWikiData["people"]> = [
  { id: "delve_tinker", name: "The tinker", also: [], line: "He walks the road with a pack of odd things. He sells one, swaps one for a card of yours, or plays you at cups for one." },
];

/**
 * The intent chips' glyphs by the client's names (client/glyphs.tsx `glyphs`), each with what it means on a foe's intent,
 * and the glyph each part of an intent draws: a foe's block is its Guard, and a foe it calls in arrives.
 */
// Each line says "the number beside it", never a bare letter for it (W1 r1 p1, looker-screen 8: "for N").
const GLYPHS: NonNullable<PackWikiData["glyphs"]> = {
  hit: { title: "Hit", line: "It hits Wren for the number beside it. Her Guard takes the hit first, then her walls." },
  guard: { title: "Guard", line: "It gains the number beside it in Guard. A hit on it takes its Guard before its health." },
  // As asked (2026-12-23): each sign by the name it has in the game, a horn with how many come and the heart for all health.
  arrive: { title: "Calls", line: "It calls as many more foes into the fight as the number beside it." },
  // A foe's mend too, drawn as the fight screen draws it (client/table.tsx `partsOf`).
  health: { title: "Health", line: "As a foe's move: it gets back that much health, never above its most. Beside a foe that sleeps, waits or is on its way: the health it comes with." },
  // Over a foe its line says he, she or it, so no one line is every foe's (packages/wiki build-entries.ts `signsOf`).
  waits: { title: "Just in", line: "It just came in, so it does nothing this turn." },
};
const PART_GLYPHS: Readonly<Record<string, string>> = { hit: "hit", block: "guard", arrives: "arrive", heal: "health" };

/**
 * What a fight's own data sets, on its page (L84: what makes the fight what it is): its place, with the course's length
 * there and the place's dark; the seam it opens with; and the ore a Fight chosen on the map pays as it is won (mechanics/course
 * forge.ts `plainPay`; rules course.face, course.plain-pay, light.fell, light.salt, light.hall).
 */
function fightParts(caseId: string): { readonly title: string; readonly lines: readonly string[] }[] {
  const c = game.content.cases[caseId as keyof typeof game.content.cases];
  if (c === undefined) return [];
  const place = placeOf(game, caseId, c.act);
  const at = PLACES.indexOf(place);
  const seam = caseData(game, caseId)?.seam ?? { metal: COURSE.seamMetal[at]!, ore: COURSE.seamOre[at]! };
  const where = `${PLACE_NAMES[place].charAt(0).toUpperCase()}${PLACE_NAMES[place].slice(1)}`;
  // W1 r1 p1 (looker-rules F9): what the noise wakes here, the case's `mech.noise.sends` (rule noise.bill: "one thing of the
  // place comes in").
  const sends = (c as { readonly mech?: { readonly noise?: { readonly sends?: string } } }).mech?.noise?.sends;
  const pay = plainPay(game, caseId);
  const hole = holeIn(game, c.id, COURSE);
  const woken = sends === undefined ? undefined : game.content.enemies[sends as keyof typeof game.content.enemies]?.name;
  const lines = [
    `${where}: ${COURSE.lengths[at]} blocks. ${DARK[place]}`,
    seam.ore === 0 ? "The seam holds no ore." : `The seam opens with ${seam.ore} ${tierName(seam.metal)} ore.`,
    ...(pay === null ? [] : [`Won, it pays ${plainPayWords(pay)} beyond what was dug.`]),
    ...(hole === null ? [] : [`On Hard a boarded hole is in the rock behind Wren here. ${behindSays(hole.from, hole.part)}`]),
    ...(woken === undefined ? [] : [`${WAKES_AT[at]} the dark hears you here, ${oneOf(woken)} wakes and comes in.`]),
  ];
  return [{ title: "The place and its seam", lines }];
}

/** The time the dark hears her that wakes who sleeps by a fight's seam, act by act. */
const WAKES_AT = NOISE.wakesAt.map((k) => `The ${["", "first", "second", "third", "fourth", "fifth"][k]} time`);

/** A thing by its name with "a" or "an", or as it is where its name is "The ...". */
const oneOf = (name: string): string => (/^The /.test(name) ? name : `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`);

/** What being a night thing means in each place: a foe's own page says its own place's, and the manual says both once above its foes, where most are one. */
const NIGHT: Readonly<Record<Place, (w: Called) => string>> = {
  fell: ({ he, him, his }) => `On the meadow, in the dark, ${he} shies when a light first falls on ${him}, and loses ${his} next move.`,
  salt: ({ he, his }) => `In the caves, while unlit, ${he} is Ravenous ${COURSE.ravenous}: each of ${his} hits deals ${COURSE.ravenous} more.`,
  hall: () => "",
};
/** A night thing's line on its page: what the dark makes it where it is met. */
const nightLine = (acts: readonly number[], w: Called): string => [`${w.He} is a night thing.`, ...acts.map((a) => NIGHT[PLACES[a - 1]!](w))].filter((x) => x !== "").join(" ");

/** The game's manual: every pack's (packages/wiki/src/manual.ts), its foes' table saying once what a night thing is. Digging on stands in its rules, so what the run's page says of it is left out. */
function manual(model: Model): Manual {
  const whole = packManual(model), nights = CALLED.flatMap((w) => [NIGHT.fell(w), NIGHT.salt(w)]);
  const once = (b: ManualBlock): ManualBlock[] =>
    b.kind === "table" ? [{ kind: "p", text: `A night thing is marked so. ${NIGHT.fell(IT)} ${NIGHT.salt(IT)}` }, { ...b, rows: b.rows.map((r) => r.map((cell) => nights.reduce((said, line) => said.replace(` ${line}`, ""), cell))) }] : [b];
  const apart = (b: ManualBlock): boolean => b.kind !== "p" || b.text !== DIG_ON;
  return { ...whole, sections: whole.sections.map((s) => ({ ...s, blocks: s.id === "enemies-act-1" ? s.blocks.flatMap(once) : s.blocks.filter(apart) })) };
}

/**
 * What a foe's own course data sets, on its page (W1 r1 p1, looker-rules F6, F7): whether it snaps and for how much
 * (`snaps`, rule course.snaps), and whether it is a night thing, with what the dark makes it in each place (rules
 * light.fell-shy, light.salt; the caves' Ravenous from the tuning).
 */
function foeParts(enemyId: string): OwnPart[] {
  const id = enemyId as keyof typeof game.content.enemies;
  if (game.content.enemies[id] === undefined) return [];
  const lines: string[] = [...ruleOf(id)];
  const snaps = snapsOf(game, id), w = calledOf(id);
  if (snaps > 0 && !snapsPast(id)) lines.push(`${w.He} snaps: struck by a card laid this Work while no wall stands on the blocks, ${w.he} hits Wren back at once for ${snaps}.`);
  if (isNight(game, id)) lines.push(nightLine(game.content.enemies[id]!.acts, w));
  const turns = turnsOf(enemyId);
  const rest = lines.filter((line) => !turns.some((part) => part.lines.includes(line)));
  return [...turns, ...(rest.length === 0 ? [] : [{ title: "On the blocks", lines: rest }]), ...roomsOf(id)];
}

/** What a card only a stall sells costs, by its rarity: a card's price and the stall's markup on it. */
const ownPrice = (rarity: "uncommon" | "rare"): number => {
  const p = ECO.fence.secondShelf?.price;
  return ECO.cardPrice[rarity] + Math.floor((ECO.cardPrice[rarity] * (p !== undefined && "markup" in p ? p.markup : 0)) / 10000);
};

/** A run state at an act, for the event words (mechanics/course/events.ts), which read only the act, for its ore's metal, the deck: with no card in it, a card an event's keeper picks out is said by his rule; and her health, with room for all that is taken of it and given back. */
const atAct = (act: number): RunState => ({ act, deck: {}, hp: 1000, maxHp: Infinity }) as unknown as RunState;

/** A figure of each act, in a list: "10 in Act 1, 35 in Act 2 and 50 in Act 3". */
const byAct = (of: readonly number[]): string => listed(game.content.acts.map(({ act }) => `${of[act - 1]} in Act ${act}`));
/** What a dig on gives, and its price (rule course.dig-on), which neither the run's page nor the page a run is planned on said until 2026-12-22. */
const DIG_ON = `After a fight won, but not the act's boss's, you may dig on, at most ${said(COURSE.digOnMost)} times there. A dig gives ore of that fight's seam: ${byAct(COURSE.digOnOre)}. It gives who waits with the act's boss more health for each noise of that fight, your digs there counted: ${byAct(COURSE.digOnHealth)}. Where nobody waits yet, it wakes one who goes to wait there, with that health or his own, whichever is more. Each of his hits is one harder for every ${NOISE_TUNING.moreAHit} health he has gained so. Once you have taken or skipped all that is offered there, you leave the seam.`;
const ACTS_SAID = (acts: readonly number[]): string => (acts.length === 1 ? `Act ${acts[0]}` : `Acts ${listed(acts.map(String))}`);

/** The offers' tier in an act (core rewards.ts `actTier`): the act's tier, or one below at the act's share, never below stone. */
function tierSaid(act: number): string {
  const by = ECO.offerTierByAct;
  if (by === undefined) return "";
  const i = Math.min(act, by.tier.length) - 1;
  const floor = game.content.tuning.starterTier ?? 0;
  const top = Math.max(floor, by.tier[i]!);
  const low = Math.max(floor, by.tier[i]! - 1);
  const below = by.below[i]!;
  if (below >= 10000 || top === low) return `in Act ${act} at ${levelName(low)}`;
  if (below <= 0) return `in Act ${act} at ${levelName(top)}`;
  return below === 5000 ? `in Act ${act} half at ${levelName(top)} and half at ${levelName(low)}` : `in Act ${act} at ${levelName(top)}, or ${levelName(low)} about ${pct(below)} of the time`;
}

/** What a site holds and who sleeps in it (content/digs.ts), at the numbers of an act: the event's line where it is dug. */
function digLine(d: DigDef, act: number): string {
  const site = siteOf(d, d.faces[0]!);
  const { woken } = d;
  const foe = woken.k === "waits" ? game.content.enemies[foeId(woken.foe)]!.name : "";
  const swings = `${SWING_NOISE} noise a swing`;
  const next = "stands in your next fight from its first turn";
  const sleeper = woken.k === "waits" && woken.level > 1 ? `${oneOf(foe)} of size ${woken.level}` : oneOf(foe);
  const gives = (c: Change): string => (c.k === "card" ? oneOf(game.content.cards[kindId(c.kind)]!.name) : getWord(game, atAct(act), c));
  if (d.arrow !== undefined) {
    const looks = site.kinds.filter((k) => k === "mark").length;
    return `You dig, at ${swings}. The arrow is as likely true as not. If it is, ${gives(d.arrow.gives)} lies under it. If it is not, it is a den: it bites for ${d.arrow.bites} health, ${sleeper} ${next}, and ${gives(d.arrow.hoard.gives)} lies past it. ${cap(said(d.arrow.marks))} of the ${said(looks)} blocks round you ${d.arrow.marks === 1 ? "hides" : "hide"} a mark that says which. Walk on whenever you like.`;
  }
  const rows = site.kinds.flatMap((k, at) => (k === "gold" ? [Math.floor(at / site.w)] : []));
  const range = (row: number): string => { const [from, to] = d.gold!(row, act); return `${from} to ${to}`; };
  const [top, foot] = [Math.min(...rows), Math.max(...rows)];
  const gold = rows.length === 0 ? [] : [range(top) === range(foot) ? `A block of gold holds ${range(top)}` : `The first block of gold holds ${range(top)}, and the last ${range(foot)}`];
  const finds = [...site.finds.values()].map((f) => gives(f.gives));
  const all =
    finds.length === 1 ? `${cap(finds[0]!)} lies at the ${d.climb ? "bottom" : "far end"}`
    : `${cap(said(finds.length))} blocks hold one thing each: ${finds.slice(0, -1).join(", ")} and ${finds.at(-1)}`;
  const n = (k: number): string => (k === 1 ? "the first swing" : `swing ${k}`);
  const wakes =
    woken.k === "bites" ? `What sleeps in the walls wakes at ${n(d.wakes)} below it, and bites for ${woken.hp[act - 1]} health as you climb past`
    : d.hears === "turns" ? `Each swing wakes one more ${foe}. The first ${next}, and each after it makes that one ${sizes(woken.grows)} bigger`
    : d.hears === "all" ? `${cap(sleeper)} hears every swing, and at ${n(d.wakes)} it wakes and ${next}`
    : `Each ${foe} asleep in the rock wakes at ${n(d.wakes)} on a block that touches it, and ${next}. A second makes that one ${sizes(woken.grows)} bigger instead`;
  return `You dig, at ${swings}${d.climb ? ", and as much for each block of the climb out" : ""}. ${[...gold, all, ...(d.falls === undefined ? [] : [`A loose stone falls once the block under it is gone, and takes ${d.falls} health`]), wakes].join(". ")}. Walk on whenever you like.`;
}
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** An event with every choice as its button and the event's page say it (mechanics/course/events.ts `priceWords`, `getsWords`), at the numbers of an act; `when` stands after its name. */
export function eventLine(e: EventDef, act: number, when = ""): string {
  if (e.dig !== undefined) return `${e.name}${when}. ${digLine(DIGS[e.dig], act)}`;
  const choices = e.choices.filter((c) => !walksOn(c)).map((c) => {
    const pays = c.pays.length === 0 ? "" : `pay ${priceWords(game, atAct(act), c)}`;
    const gets = getsWords(game, atAct(act), c);
    if (betOf(c) !== null) return `${c.label}: ${pays === "" ? "" : `${pays}, then `}a gamble: ${gets}`;
    return `${c.label}: ${pays === "" ? gets : `${pays}${pays.includes(", ") ? "," : ""} for ${gets}`}`;
  });
  return `${e.name}${when}. ${choices.join(". ")}. Or walk on.`;
}

/**
 * The run between fights (W1 r1 p1, looker-rules F10, F11; L51, L54, L112): the map, the rests, the Trader, the rewards,
 * the offers' tiers, and every event with its choices, from the content's map, economy and events. A later act's events
 * are that act's part.
 */
function runParts(): OwnPart[] {
  const fence = ECO.fence;
  const odds = (o: Readonly<Record<string, number>>): string => listed(Object.entries(o).map(([r, n]) => `${r} ${pct(n)}`));
  const gold = (g: number | { readonly min: number; readonly max: number }): string => (typeof g === "number" ? String(g) : `${g.min} to ${g.max}`);
  // One that is dug holds more in a later act, so it is said in each of its acts.
  const eventLines = (act: number): string[] => EVENTS.filter((e) => (e.dig === undefined ? e.acts[0] === act : e.acts.some((a) => a === act))).map((e) => eventLine(e, act, ` (${ACTS_SAID(e.dig === undefined ? e.acts : [act])})`));
  const acts = game.content.acts.map((a) => a.act);
  return [
    {
      title: "The map",
      lines: [
        `Each act is a map of ${game.content.map?.rows ?? 0} rows of stops joined by paths, and you take one stop a row. ${ON_EVERY_PATH} The act's boss waits at the end.`,
        ...STOPS.map((x) => `${x.name}: ${x.line}`),
      ],
    },
    {
      title: "After a fight",
      lines: [
        `After a fight won you heal up to ${FIGHT_HEALS}, and can raise cards at the forge with the ore you dug.`,
        DIG_ON,
        `A fight pays ${gold(ECO.gold.normal)} gold, a Hard fight ${gold(ECO.gold.elite)} and a boss ${gold(ECO.gold.boss)}; the last boss pays none.`,
        `Then you take one of ${said(OFFER ?? 0)} cards, or skip them. After a fight each card is common, uncommon or rare at these odds: ${odds(ECO.offerOdds.normal)}. After a Hard fight: ${odds(ECO.offerOdds.elite)}. A boss offers rare cards only.${WALLS_COME === 1 ? "" : ` ${WALLS_COME === 2 ? "A wall comes twice" : `A wall comes ${said(WALLS_COME)} times`} as often as another card as rare as it is.`}`,
        "In the first act Landslide and Capstone come only to a deck with a Cairn in it, and Shatter and Brittle Ground to one that gives Cracks, or beside a card that does.",
        `Each common card shown adds ${pct(ECO.rarePity.perCommon)} to the chance that the next card is rare, and a rare shown takes that back to ${pct(ECO.rarePity.start)}.`,
        `A card offered by a reward or an event, or sold at a stall, comes ${acts.map(tierSaid).join("; ")}.`,
        `Between the acts you heal ${BOSS_HEALS}.`,
      ],
    },
    {
      title: "The Stall",
      lines: [
        `A stall has ${said(fence.cards)} cards a fight could give, and a card of yours pays for one of the same rarity. A starting card pays for a common, with ${fence.trade?.starter ?? 0} gold. What you get is at the level of the card you give.`,
        `For gold it sells ${said(fence.secondShelf?.cards ?? 0)} cards that no fight offers, and ${said(fence.relics)} keepsakes. An uncommon one of those cards costs ${ownPrice("uncommon")} gold and a rare ${ownPrice("rare")}. A common keepsake costs ${ECO.relicPrice.common}, an uncommon ${ECO.relicPrice.uncommon} and a rare ${ECO.relicPrice.rare}.`,
        `Its stone crusher takes a card out of your deck for ${ECO.removal.base} gold, once a visit, and ${ECO.removal.step} more for each card a crusher has taken before.`,
      ],
    },
    ...acts.map((act) => ({ title: `Events in Act ${act}`, act, lines: eventLines(act) })).filter((p) => p.lines.length > 0),
  ];
}

/** What each place's dark does, as its rule says it (light.fell, light.salt, light.hall). */
export const DARK: Readonly<Record<Place, string>> = {
  fell: "Foes behind the front foe hide their intents while unlit.",
  // W1 r1 p1 (looker-rules F6): the caves' Ravenous, as the tuning sets it.
  salt: `Every unlit night thing is Ravenous ${COURSE.ravenous}: each of its hits deals ${COURSE.ravenous} more.`,
  hall: "No foe's intent shows until a light stands.",
};

/** What the cards and keepsakes named again on 2026-12-24 and 2026-12-27 were called before, those still in the game: the search finds each by its old name too. */
const WAS: Was = {
  cards: {
    delve_adze: "Adze",
    delve_auger: "Auger",
    delve_bar: "Quarryman's Bar",
    delve_behindstones: "Stand Behind the Stones",
    delve_buttress: "Buttress",
    delve_claimcairn: "Claim Cairn",
    delve_commission: "Keld's Favour",
    delve_counterweight: "Counterweight",
    delve_digin: "Dig In",
    delve_dowsing: "Dowsing",
    delve_drill: "Plug Drill",
    delve_featherplug: "Feather and Plug",
    delve_fold: "Raise the Fold",
    delve_gad: "Hammer and Gad",
    delve_grain: "Read the Grain",
    delve_holdsplit: "Hold the Split",
    delve_hurdle: "Gate Hurdle",
    delve_kit: "Tinker's Kit",
    delve_mallet: "Burnished Mallet",
    delve_paydirt: "Pay Dirt",
    delve_runcrack: "Run the Crack",
    delve_salt: "Sand the Blocks",
    delve_sap: "Sap",
    delve_scoring: "Scoring Iron",
    delve_shim: "Shim",
    delve_sledge: "Sledge",
    delve_staggered: "Staggered Stones",
    delve_swing: "Swing Through",
    delve_tailings: "Tailings Heap",
    delve_throughstone: "Through-Stone",
    delve_heirloom: "Keld's Heirloom",
    delve_mark: "Keld's Mark",
    delve_waymark: "Waymark",
  },
  relics: {
    delve_bellows: "Bellows Chain",
    delve_coldchisel: "Cold Chisel",
    delve_crook: "Shepherd's Crook",
    delve_dovetail: "Dovetail Gauge",
    delve_file: "Keld's File",
    delve_hobnails: "Hobnail Boots",
    delve_masonplumb: "Mason's Plumb",
    delve_plumb: "Plumb Line",
    delve_oldapron: "Keld's Old Apron",
    delve_saltpouch: "Salt Pouch",
    delve_stamp: "Keld's Stamp",
  },
};

/** The game's wiki data, built on its pack (packages/wiki/bin/which-game.ts). */
export const wikiData: PackWikiData = {
  letters,
  differ: {
    // W1 r1 p1 (looker-first-timer F9): no line that the rest is familiar; nine ways it is not follow.
    lede: "Delve! is a roguelike deckbuilder. You play Wren, and you lay your cards on a row of blocks, which activates from left to right when you end your turn.",
    standard: [
      // looker-first-timer F4: Hard's junk card, as the run shows it before the first choice.
      `You start with a deck of ${said(STARTER)} cards${FIRST?.draw === undefined ? "" : `, and choose ${FIRST.partners === undefined ? `one more from ${said(FIRST.draw)}` : `two more from ${said(FIRST.draw)} pairs`}`}.${RUBBLE === undefined ? "" : ` On Hard the deck also holds a ${RUBBLE}, which does nothing and leaves the fight once you have laid it.`} Each turn you draw a hand, lay cards, then end your turn.`,
      // looker-first-timer F1: a fight's own later foes still come after the room is cleared.
      "Foes show what they will do before they act, unless the dark hides it. On Hard most foes have more health, and some hit harder; each foe's page says how much, and a hit it gives no number on Hard is the same there. Some fights bring more of their own foes on a later turn, or as soon as the room is cleared; each fight's page says when. Guard is this game's Block: it stops hits until your next turn starts.",
      // looker-first-timer F5: the heal after each fight.
      `After a fight you heal up to ${FIGHT_HEALS}, and take a card from ${OFFER === undefined ? "those offered" : said(OFFER)} or skip it. Three acts, each ending in a boss. Lose all your health and the run is over.`,
      "Each act is a map of stops: Fights, Hard fights, Events, Rests, and Stalls, where a card pays for a card and gold for keepsakes. Keepsakes are this game's relics.",
      // looker-first-timer F10: the statuses the first rewards name.
      "Cards put statuses on foes: Cracks, Undermined and Blinded. Each one's page says what it does.",
    ],
    different: [
      {
        title: "Width, not energy",
        // looker-first-timer F6: the found cards' draw, rule course.found-draw.
        text: `A card takes as many touching free blocks as its width. Width is its only cost: there is no energy. There are ${MEADOW} blocks on the meadow, ${CAVES} in the caves and ${OLD_COUNTRY} in the King's Country. Each turn you draw ${said(COURSE.drawOver)} more cards than there are blocks, and one more for every ${said(DRAW_PER_FOUND)} different cards you have found.`,
        rules: rules("course.width", "course.draw", "course.found-draw"),
      },
      {
        title: "The Work",
        text: "When you end your turn, the Work activates the cards on the blocks once, from left to right: each card you laid, and every thing built on the blocks. Then the foes act.",
        rules: rules("course.work-order"),
      },
      {
        title: "Order matters",
        // looker-first-timer F10: Edge, which five of the starter's cards say.
        text: "\"Next\" is the block just right of a card, and \"to the right\" is every block after it. No card changes a card to its left unless its words say so. A card activates at its level, raised by every level it gained to its left in this Work. A tool is a card like a Pick, a Chisel or a Sledgehammer, and some cards lift the tools to their right.",
        rules: rules("course.next", "course.tier", "course.temper-row"),
      },
      {
        title: "Things that stand",
        // looker-first-timer F10: Cairn, which the first choice's cards count.
        text: "A card that stays on its block is built when the Work comes to it, keeps its block for the fight and activates every turn. A Cairn is one, and some cards count the Cairns standing. When no block is free, a card may be laid over a thing that stands.",
        rules: rules("course.stands", "course.full", "course.count"),
      },
      {
        title: "Guard, then walls",
        text: "A hit on Wren meets her Guard first, then her walls, the one nearest the foes first, then her health. A battering hit strikes walls twice as hard, and a hit that reaches passes them.",
        rules: rules("course.wall-flat", "course.guard-first"),
      },
      {
        title: "From behind, on Hard",
        text: `On Hard, most fights of Acts 2 and 3 have a boarded hole in the rock behind Wren. From turn ${COURSE.behindFrom[1]} ${partWord(COURSE.behindPart[1]!)} of each blow comes out of it, where no wall stands, and her Guard meets that part first. The plan over a foe's head shows both numbers. A boss's fight has no such hole, and each fight's page says whether it has one.`,
        rules: rules("course.behind"),
      },
      {
        title: "Dig the seam, raise your cards",
        // looker-first-timer F8: the face's tier limit, as rule course.face states it.
        text: `While the fight's seam holds ore, a card that digs, laid on the last block, digs ore in place of the rest of its words, if its level is high enough: ${digNeeds(COURSE)}. Ore is paid when the fight is won, and after each fight the forge spends it to raise your cards a level at a time.`,
        rules: rules("course.face", "course.forge"),
      },
      {
        title: "Dig on, if you dare",
        text: `After a fight won, but not the act's boss's, you may dig on for more ore. What wakes waits with the act's boss. One waits at most, and each dig in the act gives it more health than the one before, and harder hits as it grows.`,
        rules: rules("course.dig-on"),
      },
      {
        title: "Events you dig",
        text: `At some Events you dig, a block at a time, for gold, ore, a card or a keepsake. Each swing makes ${SWING_NOISE} noise, which goes on to the act's count, and things sleep in the rock. You see what each block holds and what a swing at it wakes before you press, and you can walk on after any swing.`,
        rules: rules("course.dig-event"),
      },
      {
        title: "The dark",
        text: "Each place's dark does one thing. On the meadow, the foes behind the front foe hide their intents while unlit. In the caves, every unlit night thing is Ravenous. In the King's Country, no intent shows until a light stands. A light lights every foe.",
        rules: rules("light.fell", "light.salt", "light.hall"),
      },
      {
        title: "Noise brings more",
        text: `Each ore dug and each ring makes noise. At every ${NOISE.mark} noise the dark hears you, and what sleeps in the rock by the seam stirs, or wakes. It wakes ${wakingWords(NOISE)}. It steps in front of the other foes as that Work ends, and strikes the turn after. Nothing more wakes in that fight.`,
        rules: rules("noise.heard", "noise.mark", "noise.bill", "noise.level", "noise.won", "noise.waits"),
      },
      {
        title: "The act remembers",
        // looker-first-timer F7: the fights' own noise, as rule noise.act-count states them.
        text: `Everything heard goes on to the act's count, each swing at an Event you dig at too, and each fight won adds ${CELL} more, a harder fight ${CELL_HARDER}. In each later fight of the act what wakes comes one size bigger for every ${NOISE.actStep} noise of it. The count starts again at each new act.`,
        rules: rules("noise.act-count"),
      },
    ],
  },
  sectionTitles: SECTION_TITLES,
  examples: EXAMPLES,
  // The rules that have an example: the floor the build never drops below (`pnpm wiki:check --game delve --raise-baseline`).
  baseline: fileURLToPath(new URL("./coverage.json", import.meta.url)),
  drawn: "client",
  pictures: PICTURES,
  people: PEOPLE,
  glyphs: GLYPHS,
  partGlyphs: PART_GLYPHS,
  // The King's mend is the course's own part of his moves (mechanics/course/index.ts `enemyOp`), drawn as any mend.
  mechChips: (op) => (op.ev === "mends" && typeof op.n === "number" ? [{ glyph: PART_GLYPHS["heal"]!, n: String(op.n), family: "self" }] : []),
  // What the game takes from elsewhere, the same list its credits page draws (../audio/credits.ts).
  credits: CREDIT_PARTS,
  exampleWords,
  exampleStyle,
  own: {
    manual,
    readings: READINGS,
    strongDeck: STRONG_DECK,
    caseParts: fightParts,
    enemyParts: foeParts,
    runParts: runParts(),
    stops: STOPS,
    was: WAS,
    // W1 r1 p1 (looker-screen 3; LN672): the title is drawn as written, "Delve!", not in the display face's capitals.
    titleAsWritten: true,
    // W1 r1 p1 (looker-rules F14): the kit's pieces by whom they are taken from, not the engine's flags. 2026-12-22: the
    // title stands in the open, and the King is told behind a press.
    // W1 r1 p1 (looker-rules F20, LN370): no story pages, so the page is who you meet, not "the people of the story".
    lines: { called, tiers: "Levels", flags: "Taken from the keepers", people: "Who you meet on the way.", examples: "Fights played move by move, every random result stated, each showing a few of the rules." },
  },
};
