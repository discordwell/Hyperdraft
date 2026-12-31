// The whole wiki as one file (packages/wiki/src/entries.ts `Entries`), out of the rules and the words of the game: what the frame
// draws, in the game (client/skin-wiki.tsx) and on its own page (client/wiki-page.tsx). build.ts writes it. It is no entries.ts by name:
// that file tells the kit's build to make the entries out of a pack of core's, and this game's rules are its own.
//
// A new card, piece, person, room, city or story has its place in it the day it is written. By hand are only plain.ts, hints.ts,
// questions.ts, the rules in pages.ts, and the few words below.
//
// What it does not say, for the game never does: that Doug himself changes, what the clothes and the card that are good for anybody go
// with, what the last act is about, and what luck will decide.

import type { Address, CardEntry, Entries, EventEntry, FightEntry, FoeEntry, Marked, RelicEntry, Step, StopEntry, Tier, Waits, Way, WordEntry } from "../../../packages/wiki/src/entries.ts";
import { UNDOES, noEntries, runs } from "../../../packages/wiki/src/entries.ts";
import { mistakeOf } from "../../../packages/wiki/src/hints.ts";
import type { Marker, Named } from "../../../packages/wiki/src/made/mark.ts";
import { foeGoal, markerOf, nameGoal, wordGoal } from "../../../packages/wiki/src/made/mark.ts";
import { CITIES } from "../content/cities.ts";
import { EVENTS } from "../content/events.ts";
import { GEAR } from "../content/gear.ts";
import { book } from "../content/index.ts";
import type { Drawn, Kind, Told, Uses } from "../content/story.ts";
import { HERO, PARTNER, RIVAL } from "../content/who.ts";
import { GOES, GROUP_NAMES, ONE_LINE, RARITIES, RESTS, REST_SAYS, SLOT_NAMES, STOPS, WAY, words } from "../content/words.ts";
import { CARDS, STARTER, dropOn } from "../fight/cards.ts";
import { PERSONS, TUNE, inWords, longAs, whoOf } from "../fight/joins.ts";
import { noteOf } from "../fight/notes.ts";
import { JOBS } from "../fight/jobs.ts";
import { BUILDINGS, ME, PEOPLE, amid, bossWeek, inSentence, readWho } from "../fight/people.ts";
import { LATE } from "../fight/rules.ts";
import { jobOf } from "../fight/says.ts";
import { hints } from "./hints.ts";
import { numbers } from "./numbers.ts";
import { AMONG, SIGNS, plains } from "./plain.ts";
import type { Held } from "./pages.ts";
import { actOf, called, citiesOf, comesDown, doing, forOthers, guests, having, heldAt, heldOf, inRoom, isBoss, moreOf, nameOfCity, PLACES, ROOMS, rulePages, RULES, to, topOf, tops, where } from "./pages.ts";
import { questions } from "./questions.ts";
import { TITLE, terms } from "./terms.ts";

const HOOK = "Give the people who love to work more than they can do, and they come and work for you.";
/** What each act is called before and after one has been there. The last one keeps its own name for whoever comes to it. */
const ACTS = ["a small town", "the second city", "the third city", "the end of the road"] as const;
/** With a capital, also where it opens on a link. */
const cap = (s: string): string => s.replace(/^(\[\[[^|]+\|)?(.)/, (_, link: string | undefined, first: string) => `${link ?? ""}${first.toUpperCase()}`);
const listed = (xs: readonly string[]): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);
const held = (h: Held | undefined): { readonly waits?: Waits } => (h === undefined ? {} : { waits: h });

// ---- words that lead somewhere ---------------------------------------------------------------------------------------

/** Each place once in a text: the first time it is named it leads there, and after that it is only read. */
function once(text: Marked): Marked {
  const had = new Set<string>();
  return runs(text).map((r) => (r.to === undefined || had.has(r.to) ? r.text : (had.add(r.to), `[[${r.to}|${r.text}]]`))).join("");
}
/** Whom the wiki tells of. */
const people = (): readonly string[] => [ME, ...Object.keys(PEOPLE).filter((who) => who !== ME && ROOMS.some((r) => inRoom(r, who)))];
function markers(): Marker {
  const cards = Object.keys(CARDS), named: readonly Named[] = [...cards.map((id) => ({ to: `c:${id}` as const, name: words.name(id), act: 1 })), ...Object.keys(GEAR).map((id) => ({ to: `r:${id}` as const, name: words.name(id), act: 1 }))];
  const all = people(), names = new Set(all.map((who) => PEOPLE[who]!.name));
  const byName = new Map<string, Named>([...named, ...all.map((who): Named => ({ to: to(who), name: PEOPLE[who]!.name, act: heldOf(who)?.act ?? 1 }))].flatMap((x) => [[x.name, x], [x.to, x]] as const));
  for (const c of PLACES) byName.set(`v:${c}`, { to: `v:${c}`, name: nameOfCity(c), act: CITIES[c]!.act });
  return markerOf(
    // Doug is in nearly every sentence.
    [...terms.terms.map((t) => wordGoal(`t:${t.id}`, t.forms ?? [t.name], TITLE)), ...named.map((n) => nameGoal(n.to, n.name, TITLE)), ...all.filter((who) => who !== ME).map((who) => foeGoal(to(who), PEOPLE[who]!.name, TITLE, names, heldOf(who)?.act ?? 1))],
    byName,
    // A card that is called by one word is not meant where that word opens a sentence: "Shrug him off".
    new Set(named.filter((n) => !n.name.includes(" ")).map((n) => n.to)),
  );
}

// ---- cards and clothes -----------------------------------------------------------------------------------------------

/** What a card does, by what its sentence says: the list of cards is cut down by it. */
const DOES: readonly (readonly [string, RegExp])[] = [["hours", /\b[Hh]ands? (?:over|somebody)|hour more|hours (?:count|, )|as hours/], ["shrug", /[Ss]hrug/], ["work", /\bworks?\b|does everything|last jobs/], ["steps", /\bsteps?\b|highest/], ["people", /Intern|\bsigns?\b|seat|goes home/], ["emails", /emails?\b/], ["calls", /\bcalls?\b/], ["cans", /\bcans?\b/], ["outdo", /outdo/], ["draw", /\b[Dd]raw/], ["energy", /\benergy\b/], ["sleep", /[Ss]leep/]];
function cardOf(id: string, { mark, words: used }: Marker): CardEntry {
  const levels = [0, ...(words.more(id, 0) ? [1] : [])].map((level) => words.card(id, level)), { rarity } = CARDS[id]!, starts = STARTER.filter((x) => x === id).length;
  const tiers = levels.map((c, level): Tier => ({ name: `${c.name}${"+".repeat(level)}`, ...(c.cost === null ? {} : { cost: String(c.cost) }), text: [{ text: once(mark(c.text, `c:${id}`)) }] }));
  const said = levels.map((c) => c.text), note = noteOf(id), price = numbers().shop.card[rarity];
  return {
    id, name: words.name(id), kind: cap(GOES[dropOn(id)]), rarity, tiers: tiers as unknown as CardEntry["tiers"],
    does: DOES.filter(([, says]) => says.test(said.join(" "))).map(([what]) => what), words: used(...said), art: `card/${id}`,
    ...(note === "" ? {} : { exact: [once(mark(note, `c:${id}`))] }), ...(starts === 0 ? {} : { starts }), ...(price === undefined ? {} : { price: `About $${price}` }),
  };
}
function thingOf(id: string, { mark, words: used }: Marker): RelicEntry {
  const { slot, tier } = GEAR[id]!, text = words.artifactWords(id);
  return { id, name: words.name(id), text: once(mark(`${SLOT_NAMES[slot]}. ${text}`, `r:${id}`)), rarity: tier, words: used(text), asks: [SLOT_NAMES[slot].toLowerCase()] };
}

// ---- people ----------------------------------------------------------------------------------------------------------

const count = (n: number): string => n.toLocaleString("en-US");
type Difficulty = "regular" | "hard";

/** The hours in somebody's week in the rooms of the act they are first met in, from the least to the most: as `start` of fight/rules.ts reckons them, and test/wiki.test.ts holds them to it. */
function weeksOf(who: string, on: Difficulty): string {
  const size = (b: (typeof BUILDINGS)[string]): number => longAs(b, on === "hard"), rooms = ROOMS.map((r) => BUILDINGS[r]!).filter((b) => b.act === actOf(who));
  const plain = rooms.flatMap((b) => b.who.flatMap((group, i) => (group.some((x) => x.split(/[* ]/)[0] === who) ? [Math.round(PEOPLE[who]!.week * (b.weeks[i] ?? 1) * size(b))] : [])));
  const top = rooms.flatMap((b) => (b.top[0].split("*")[0] === who ? [Math.round(bossWeek(b, on === "hard") * size(b))] : [])), all = plain.length > 0 ? plain : top;
  const [least, most] = [Math.min(...all), Math.max(...all)].map(count);
  return least === most ? least! : `${least} to ${most}`;
}
/** The hours in the week of whoever sits at the top of a building. */
const weekOf = (b: (typeof BUILDINGS)[string], on: Difficulty): string => count(Math.round(bossWeek(b, on === "hard") * longAs(b, on === "hard")));
/** What a room is, for whoever goes in: who has to be filled there and when he comes down. */
const bossIn = (room: string): string => ((b) => {
  const [regular, hard] = (["regular", "hard"] as const).map((on) => weekOf(b, on));
  return `${cap(called(topOf(room)))} ${comesDown(room)}, with ${regular} hours in ${b.again === undefined ? "the week" : ((n) => (JOBS[PEOPLE[readWho(b.top[0])[0]]!.does]?.doubles === true ? `the first of ${n} weeks` : `each of ${n} weeks`))(b.again === 1 ? "two" : "three")}${hard === regular ? "" : `, and ${hard} on Hard`}${JOBS[PEOPLE[readWho(b.top[0])[0]]!.does]?.doubles === true ? ". Each of his weeks is twice as long as the one before" : ""}.`;
})(BUILDINGS[room]!);
const ROLES = { white: "plain", executive: "hard", owner: "hard" } as const;
function personOf(who: string, { mark, words: used }: Marker): FoeEntry {
  const p = PEOPLE[who]!, self = to(who), boss = isBoss(who), help = hints().helps[who], says = doing(who), told = (l: string): Marked => once(mark(l, self));
  if (who === ME) return { id: who, name: p.name, act: 1, role: "plain", health: { regular: "" }, rule: `That is you. ${says}`, exact: [told("You stand first in your row, until you relocate yourself."), told("Press yourself to sit down: then you do not work, and lose no patience by it.")], fights: [], alone: { regular: { turns: [] } }, words: used(says), asks: ["me", "hero"] };
  const [regular, hard] = [weeksOf(who, "regular"), weeksOf(who, "hard")], led = tops(who);
  return {
    id: who, name: p.name, act: actOf(who), role: boss ? "boss" : ROLES[p.rung], health: { regular, ...(hard === regular ? {} : { hard }) }, rule: says, ...held(heldOf(who)),
    ...(help === undefined ? {} : { hint: told(help) }), looks: p.at.replace(/\.$/, ""),
    exact: [...forOthers(who), ...moreOf(who), ...(hard === regular ? [] : [`A week of ${regular} hours on Regular has ${hard} on Hard.`]), having(who), where(who), ...(boss || led.length === 0 ? [] : [`The boss of ${listed(led.map((r) => GROUP_NAMES[r]!))}, and with a longer week there: ${((all) => all.join(", or "))([...new Set(led.map((r) => ((b) => `${weekOf(b, "regular")} hours, ${weekOf(b, "hard")} on Hard`)(BUILDINGS[r]!)))])}.`])].map(told),
    fights: boss ? [who] : [], ...(boss ? {} : { alone: { regular: { turns: [] } } }), words: used(says),
  };
}
/** Whoever waits at the end of a city, with what is to say of that fight. */
function lastFight(who: string, { mark }: Marker): FightEntry {
  const [room] = tops(who).filter((r) => BUILDINGS[r]!.rank === "boss"), b = BUILDINGS[room!]!, [city] = citiesOf(room!);
  return { id: who, name: GROUP_NAMES[room!]!, act: b.act, kind: "boss", ...held(heldOf(who)), ...(b.city === undefined ? {} : { where: `in ${nameOfCity(city!)}` }), rows: [{ foe: who, regular: { turns: [] } }], lines: [b.again === undefined ? `${cap(called(topOf(room!)))} ${comesDown(room!)}.` : bossIn(room!), `These come down one after another: ${listed(guests(room!).map(called))}.`].map((l) => once(mark(l, to(who)))) };
}

// ---- where it goes ---------------------------------------------------------------------------------------------------

const RANKS = { fight: STOPS.fight.name, hard: STOPS.hard.name, boss: STOPS.boss.name } as const;
/** What the boss of a city does, in one line. Written by hand where the rules take more than that to say it (test/wiki.test.ts holds the numbers to them). */
const IN_A_LINE: Readonly<Record<string, string>> = {
  founder: "His money lasts for three days, and then half of his week is free again.",
  carwash: "There are two of him and more every third day, and all of them have to be full on the same day.",
  survey: "She asks you five questions, each worse than the one before, and signs when all of them are answered.",
  cameback: "When his week is full he is let go, everybody signs a letter, and the same evening he is back.",
  onething: "He does one thing a day, and you see what it is today and on the next two days.",
  worried: "Every morning he makes everything larger, on your side too, if you don't stop him, and each week of his is twice the last one.",
};
const inALine = (who: string): string => IN_A_LINE[who] ?? jobOf(who, 1, 1);
const roomIn = (room: string, m: Marker): Way => ({
  name: GROUP_NAMES[room]!, asks: RANKS[BUILDINGS[room]!.rank], gives: once(m.mark(bossIn(room))), leads: [to(topOf(room)), ...guests(room).map(to)],
});
const RANKED = ["boss", "hard", "fight"];
const roomsIn = (city: string): readonly string[] => ROOMS.filter((r) => citiesOf(r).includes(city)).sort((a, b) => RANKED.indexOf(BUILDINGS[a]!.rank) - RANKED.indexOf(BUILDINGS[b]!.rank));
/** The towns of the first act differ in their street alone: what holds for all of them stands once. */
const TOWN = "town";
function towns(m: Marker): readonly EventEntry[] {
  const all = PLACES.filter((c) => CITIES[c]!.act === 1), rooms = roomsIn(all[0]!), boss = topOf(rooms[0]!);
  return [
    { id: TOWN, name: "Any small town", kind: "city", act: 1, pic: "opens/1", text: once(m.mark(`The first act is in one of ${inWords(all.length)} towns. They differ in their street and in nothing else. At the end waits ${called(boss)}: ${inALine(boss)}`)), ways: rooms.map((r) => roomIn(r, m)) },
    ...all.map((c): EventEntry => ({ id: c, name: CITIES[c]!.name, kind: "city", act: 1, pic: `place/${c}`, ...(CITIES[c]!.sight === undefined ? {} : { says: { text: CITIES[c]!.sight! } }), text: `The rooms and the people are the same as in [[v:${TOWN}|any small town]].` })),
  ];
}
function cityOf(city: string, m: Marker): EventEntry {
  const { act, sight, land } = CITIES[city]!, rooms = roomsIn(city), boss = topOf(rooms[0]!);
  return {
    id: city, name: nameOfCity(city), kind: "city", act, pic: `place/${city}`, ...held(heldAt(city)), ...(sight === undefined ? {} : { says: { text: sight } }), ...(land === undefined ? {} : { asks: [land.name] }),
    text: once(m.mark(`${land === undefined ? "" : `One of the places of ${land.name}. `}At the end waits ${called(boss)}: ${inALine(boss)}`)), ways: rooms.map((r) => roomIn(r, m)),
  };
}

// ---- elevators and buses ---------------------------------------------------------------------------------------------

/**
 * Whoever and whatever luck draws for a story, told as somebody and something. `drawn`: with whom it is asked to tell itself; `read`: how those names are
 * read then. A story that is about one person names them.
 */
const SOMEBODY = "intern", ANOTHER = "vest", OTHER = "banker";
const LOT: Readonly<Record<string, { readonly drawn: Drawn; readonly read?: readonly (readonly [string, string])[] }>> = {
  seat: { drawn: { who: SOMEBODY }, read: [[inSentence(SOMEBODY), "Somebody"]] },
  better: { drawn: { who: SOMEBODY, other: ANOTHER }, read: [[inSentence(SOMEBODY), "Somebody of yours"], [inSentence(ANOTHER), "Somebody higher up"]] },
  shoulder: { drawn: { who: ANOTHER }, read: [[`It is ${amid(ANOTHER)}`, "It is somebody higher up"], [inSentence(ANOTHER), "They"], ["They signs and goes", "They sign and go"]] },
  barbecue: { drawn: { who: SOMEBODY, other: OTHER }, read: [[inSentence(SOMEBODY), "Somebody"], [inSentence(OTHER), "Somebody"]] },
  outfit: { drawn: { mine: "visor", his: "beret" }, read: [["Lose the Golf Visor", "Lose what he looks at"], ["Get the Red Beret", "Get what he wears"]] },
  committee: { drawn: { who: SOMEBODY }, read: [[inSentence(SOMEBODY), "Somebody of yours"], [amid(SOMEBODY), "somebody of yours"]] },
  tuesday: { drawn: { line: { uid: "", id: "hedge", level: 0 } }, read: [["The Hedge", "A line you have crossed off"]] },
  staffcards: { drawn: { n: 10 }, read: [["10 staff cards", "many staff cards"]] },
  race: { drawn: { who: "rival" }, read: [[`on ${amid("rival")}`, "on the runner"], [inSentence("rival"), "Somebody"]] },
  microphones: { drawn: { who: "podcast" } }, nearhere: { drawn: { who: "valedictorian" } }, rowers: { drawn: { who: "coach" } }, members: { drawn: { who: "lobbyist" } }, strangers: { drawn: { who: "press" } }, right: { drawn: { who: "yesman" } },
};
/** Where the painting of a story lies (stills.ts). */
const FOLDER = { lift: "elevator", ride: "ride" } as const;
const LUCK = "Luck decides. The button shows both ways it can go, with their odds.";
const LEAVE = { lift: "WAIT IT OUT", ride: "GET OFF" } as const;
function storyOf(id: string, m: Marker, pictures: Pictures): EventEntry {
  const e = EVENTS[id]!, { drawn = {}, read = [] } = LOT[id] ?? {}, tell = (more: Drawn): Told => e.tells({ ...drawn, ...more, times: 0 }), told = tell({}), full = tell({ full: true });
  const plain = (s: string): string => read.reduce((t, [from, by]) => t.replaceAll(from, by), s), said = (uses: Uses): string => plain(words.words(uses));
  const ways = told.options.map((o): Way => ({ name: plain(o.word), ...(o.price.length === 0 ? {} : { asks: once(m.mark(said(o.price))) }), gives: o.gain.some((u) => u.v === "chance") ? LUCK : o.gain.length === 0 ? "Nothing at once." : once(m.mark(said(o.gain))) }));
  const other = JSON.stringify(full.options) !== JSON.stringify(told.options), pic = `${FOLDER[e.kind]}/${id}`;
  return {
    id, name: words.name(id), kind: e.kind, ...(e.city === undefined ? {} : { act: CITIES[e.city]!.act, beside: nameOfCity(e.city), ...held(heldAt(e.city)) }), ...(pictures?.has(pic) === false ? {} : { pic }), says: { text: plain(told.says) }, ways,
    note: `Or press ${told.leave ?? LEAVE[e.kind]}: that costs nothing.${other ? " With nearly all your patience you are offered something else there." : ""}${e.city === undefined ? "" : ` Only in ${nameOfCity(e.city)}.`}`,
  };
}

// ---- the stops, the words, how it goes -------------------------------------------------------------------------------

function stops({ mark }: Marker): readonly StopEntry[] {
  const { offer, pays: { fight, hard }, shop: { shelf, card, vary, sale, removal } } = numbers(), all = shelf.common + shelf.uncommon + shelf.rare;
  const more: Readonly<Record<keyof typeof STOPS, readonly string[]>> = {
    fight: [`Gives $${fight[0]} to $${fight[1]}, and one card of ${inWords(offer)}, if you want one. Now and then something to wear lies there too.`],
    hard: [`Gives $${hard[0]} to $${hard[1]}, something to wear, and one card of ${inWords(offer)} with more executives and owners among them.`, "Where no sale comes after it any more, two lines of your list get better besides."],
    shop: [`${cap(inWords(all))} cards: ${inWords(shelf.common)} white collar for about $${card["common"]}, ${inWords(shelf.uncommon)} executive for about $${card["uncommon"]} and ${inWords(shelf.rare)} owner for about $${card["rare"]}, each ${vary}% more or less. One of them costs ${sale}% of that.`, `Crossing a line off costs $${removal.price}, and $${removal.more} more each time. ${ONE_LINE}`],
    rest: (book.rest ?? []).map((r) => `${RESTS[r.id]}: ${words.words(r.does as Uses)}${r.only === "whole" ? " Only if you have all your patience." : ""}${REST_SAYS[r.id] === undefined ? "" : ` ${REST_SAYS[r.id]}`}`),
    unknown: ["Somebody in an elevator has something to say about your list or your money. You take what they offer, or you don't."], ride: ["On a bus there are people who come along or go home, clothes, a fight, another street."],
    boss: ["Every act ends here. You see from its first day on who it is.", `After it ${PARTNER} drives you to the next city, and you get all your patience back.`],
  };
  return (Object.keys(STOPS) as (keyof typeof STOPS)[]).map((id) => ({ id, name: STOPS[id].name, line: id === "unknown" || id === "ride" ? "A random encounter: a short story and a choice." : STOPS[id].says, pic: `glyph:${id}`, text: more[id].map((l) => once(mark(l, `s:${id}`))) }));
}
const wordsIn = ({ mark }: Marker): readonly WordEntry[] => ((of) => terms.terms.map((t): WordEntry => ({ id: t.id, name: t.name, ...of[t.id]!, short: once(mark(t.short, `t:${t.id}`)), exact: t.page.slice(1).map((l) => once(mark(l, `t:${t.id}`))) })))(plains());

/** How a turn goes, in the order one does it, and what a run is made of. */
function how({ mark }: Marker): NonNullable<Entries["how"]> {
  const step = (head: string, text: string, ...shows: readonly NonNullable<Step["shows"]>[number][]): Step => ({ head, text: once(mark(text)), ...(shows.length === 0 ? {} : { shows }) }), seen = (head: string, text: string, scene: string): Step => ({ head, text: once(mark(text)), scene });
  const intern = PEOPLE["intern"]!;
  return {
    line: `You are ${HERO}, and you have work to give away. Six steps, and you can start.`,
    turn: [
      seen("Hand somebody work", `Everybody in the room above your row has so many hours free this week. Drag a card onto one of them, and it takes some. Every turn you get ${inWords(numbers().cards)} cards, and ${numbers().energy} energy to pay for them.`, "how/hand"),
      seen("Fill the week", `When no hour is free any more, they sign: from now on they sit in your row and work for you. The Intern who cost you ${intern.n} patience a turn now hands ${intern.n} hours a turn to the others up there.`, "how/full"),
      seen("Mind the red numbers", `The red number over somebody is the patience they cost you when the turn ends: one for each hour they hand you. A shrug takes some of it off. At 0 patience you have lost.`, "how/costs"),
      seen("END TURN", `Everybody in your row works once, ${HERO} too. Their hours go to the first one up there, or to whoever you press. Then the red numbers come off your patience, and the day is over. The button shows both sums.`, "how/end"),
      seen("Or OVERTIME", `Everybody in your row gets a can each morning, a drink they can save. Press OVERTIME, and they work once more for each: an Intern with two does ${3 * intern.n} hours, not ${intern.n}. Whoever has none left sleeps through the next day.`, "how/night"),
      seen("Fill the boss", "Fill the boss's week, and the fight is won. Nobody else has to be full. Then one of those who signed can go on your list, as a card of yours.", "how/boss"),
    ],
    hard: [
      step("The boss starts upstairs", "Most bosses come down into the room later. Until then you see him under UPSTAIRS, on the right. You can't hand him anything there, and he costs you patience all the same. Some later ones have more than one week.", "glyph:boss"),
      step("More of them come", "Every morning somebody else may come down, until there are six in the room. When nobody in it has a free hour left, the next one comes down at once.", "glyph:person"),
      step("They do more every day", `${RIVAL}, the first boss, goes up a step every morning, and after the first act most bosses do. On step 2 somebody does twice as much as on step 1. From day ${LATE} on everybody up there goes up.`, "glyph:step"),
      step("Seats run out", `Your row has ${TUNE.seats[0]} seats in the first act, and one more in every act after it. Whoever is higher up takes ${inWords(TUNE.takes.executive)}. When no seat is free and somebody signs, somebody has to go home.`, "e:vest"),
      step("Your row can cost you", "Some bosses take somebody out of it, who then works against you again. Others cost you more for everybody who sits there.", "glyph:rival"),
      step("A day without anybody", "After OVERTIME whoever has no can left sleeps for a day, and that is nearly everybody of yours. The people up there go on as before.", "glyph:rest"),
    ],
    run: [
      seen("Four acts", `First a small town, then two cities, and then the end of the road. The boss of each act waits in its last building. Before it all you choose Regular, or [[u:hard|Hard]] with less patience.`, "opens/2"),
      seen("The calendar", `Your way through a city is a calendar. Each stop on it has its time of day, and you see who is there before you go. Where two are at the same time, you choose one. Two kinds of stops are left to chance, ${STOPS.unknown.name} and ${STOPS.ride.name}: you see who it is once you are in.`, "opens/3"),
      step("After a fight", `You are shown ${inWords(numbers().offer)} cards and can take one of them. Then one of those who signed can go on your list, and will be there in later fights.`, "c:hedge", "e:banker"),
      seen("A bed", "Lie down and get patience back. Or underline one of your cards, and it is better for good.", "place/bed"),
      seen(`${PARTNER}'s bus`, `Between two acts ${PARTNER} drives you on, and you get all your patience back. Once in every act her bus is parked outside a fight, and she fights that one beside you.`, "ride/dayshift"),
      { ...UNDOES, text: ([["a shop or an event", "a sale or an encounter"], ["a foe's turn", "a turn you have ended"]] as const).reduce((t, [kit, ours]) => t.replace(kit, ours), `${UNDOES.text} It can't take back what luck has decided in an elevator or on a bus.`) },
    ],
  };
}

/** What players of other games say, each by the word this game has for it. */
const SAME: Readonly<Record<string, string>> = {
  enemy: "people", enemies: "people", monster: "people", monsters: "people", foe: "people", foes: "people", opponent: "people", character: "people", ally: "people", minion: "people",
  block: "shrug", armor: "shrug", armour: "shrug", shield: "shrug", defense: "shrug", defence: "shrug", hp: "patience", health: "patience", life: "patience", lives: "patience", heart: "patience", hearts: "patience", heal: "patience", healing: "patience",
  mana: "energy", damage: "hours", attack: "hours", dmg: "hours", relic: "wear", relics: "wear", artifact: "wear", artifacts: "wear", trinket: "wear", item: "wear", items: "wear", gear: "wear", equipment: "wear", clothing: "wear", clothes: "wear",
  gold: "money", cash: "money", coin: "money", coins: "money", dollars: "money", upgrade: "underline", upgraded: "underline", improve: "underline", remove: "cross", delete: "cross", trash: "cross", deck: "list",
  shop: "sale", store: "sale", merchant: "sale", vendor: "sale", campfire: "bed", rest: "bed", elite: "apartment", miniboss: "apartment", map: "calendar", level: "step", rank: "step", promote: "step",
};

// ---- all of it -------------------------------------------------------------------------------------------------------

/** Beside each mistake whoever or whatever it is about, in the order of hints.ts. */
const ABOUT: readonly `${string}`[] = ["e:rival", "e:doug", "e:intern", "e:night", "e:banker", "glyph:can", "e:growth", "c:duck", "e:partner", "e:lawyer", "place/bed", "place/shop"];

/** The names of the pictures the build has made; left out, each story is taken to have its own. */
type Pictures = ReadonlySet<string> | undefined;
let made: Entries | null = null;
export const entries = (pictures?: Pictures): Entries => (made ??= make(pictures));
function make(pictures: Pictures): Entries {
  const m = markers(), { mark } = m, all = people(), bosses = all.filter((who) => who !== ME && isBoss(who)), { ways, mistakes } = hints();
  const stories = Object.keys(EVENTS), kind = (id: Kind, stop: "unknown" | "ride", line: string) => ({ id, name: `${STOPS[stop].name}: who you meet`, line, stop });
  return {
    ...noEntries({ id: terms.game, title: TITLE, hook: HOOK }),
    say: {
      relic: ["thing to wear", "things to wear"], upgraded: "Underlined", money: "", health: "hours free", over: "Over somebody",
      acts: ACTS.map((name, i) => ({ name, ground: `opens/${Math.min(3, i + 1)}` })),
      rarities: { ...RARITIES, opening: "In your room", event: "On the way" },
      relicHow: { opening: "Three of these lie there before the first stop, and you take one. The others can be found later.", event: "From every luxury apartment, now and then from an office, and from some encounters." },
      helper: { name: PARTNER, pic: "who/tess" }, examples: ["how do I win a fight", "who is asleep", "Intern", "how do I get patience back", "a hat", "what is a can"],
    },
    sections: {
      how: { name: "How it goes", pic: `e:${ME}` }, cards: { name: "Cards", pic: "c:lawn" },
      foes: { name: "People", pic: "e:intern", line: "Whoever you meet, and what they do on either side." },
      relics: { name: "Things to wear", short: "To wear", pic: "r:beret", line: "One in each of five places. Each does its small thing while you wear it." },
      events: { name: "Where it goes", short: "Where", pic: "place/dayton", line: `What lies at each sign of ${WAY.name.toLowerCase()}, the towns and cities, and who is met in elevators and on buses.` },
      words: { name: "Words", pic: "glyph:hours", line: "The ones you need first, in plain words." },
      hints: { name: "Hints", pic: "e:partner", line: "What others have found out. What goes with what is mostly left to you." },
    },
    how: how(m),
    cards: Object.keys(CARDS).map((id) => cardOf(id, m)), relics: Object.keys(GEAR).sort((a, b) => Number(GEAR[b]!.tier === "opening") - Number(GEAR[a]!.tier === "opening")).map((id) => thingOf(id, m)),
    foes: all.map((who) => personOf(who, m)), fights: bosses.map((who) => lastFight(who, m)),
    stops: stops(m),
    eventKinds: [{ id: "city", name: "The cities", line: "Each with its street, its rooms and whoever waits at its end." }, kind("lift", "unknown", "In an elevator. None comes twice in a run."), kind("ride", "ride", "On a bus. None comes twice in a run.")],
    events: [...towns(m), ...PLACES.filter((c) => CITIES[c]!.act > 1).map((c) => cityOf(c, m)), ...stories.map((id) => storyOf(id, m, pictures))],
    words: wordsIn(m), wordGroups: Object.entries(AMONG).map(([id, name]) => ({ id, name })), signs: SIGNS,
    pages: rulePages().map((p) => ({ id: p.id, name: p.name, text: p.lines.map((l) => once(mark(l, `u:${p.id}`))), under: RULES, ...(p.pic === undefined ? {} : { pic: p.pic }), ...(p.asks === undefined ? {} : { asks: p.asks }), ...(p.met === undefined ? {} : { waits: { met: [p.met], unsaid: true } }) })),
    // Somebody of his is a card of his list, and is told where everybody is.
    moved: Object.fromEntries(Object.keys(PERSONS).filter((id) => all.includes(whoOf(id)!)).map((id): readonly [Address, Address] => [`c:${id}`, to(whoOf(id)!)])),
    same: SAME, asks: questions().map((a) => ({ ...a, a: once(mark(a.a, a.on)) })),
    plans: ways.map((w) => ({ name: w.name, text: w.lines.map((l) => once(mark(l))), begins: [...(w.cards ?? []).map((c): Address => `c:${c}`), ...w.people.map(to)] })),
    mistakes: mistakes.map((l, i) => (({ wrong, instead }) => ({ head: wrong, text: once(mark(instead)), pic: ABOUT[i]! }))(mistakeOf(l))),
  };
}
