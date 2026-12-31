// The rules of the game in sentences, a page each, and what one line says of somebody, a room or a city. Every number and
// every name is read from where the rules read it. book.ts makes the wiki of them. Nothing here is worked out as the file loads:
// the game's pack leads to it (ask.ts), and the page of the game would carry it along.

import type { Address } from "../../../packages/wiki/src/entries.ts";
import { CITIES } from "../content/cities.ts";
import { PATIENCE } from "../content/index.ts";
import { RARITIES, SLOT_NAMES, STOPS } from "../content/words.ts";
import { HERO, PARTNER, RIVAL } from "../content/who.ts";
import { LETTER, THINGS, thingOn } from "../fight/act4.ts";
import { BUILDS } from "../fight/act4b.ts";
import { CHAIRS } from "../fight/along.ts";
import { JOBS } from "../fight/jobs.ts";
import { ON_CHAIRS, PERSONS, TUNE, cardOfWho, inWords, longAs, seatsTaken, starters } from "../fight/joins.ts";
import { BOSS_HANDS, BUILDINGS, ME, PEOPLE, amid, bearing, bossWeek, isOwner, readWho, worksOf } from "../fight/people.ts";
import type { Fight, Man } from "../fight/rules.ts";
import { DESKS, LATE, MOVING, NIGHT, TOP } from "../fight/rules.ts";
import { jobOf } from "../fight/says.ts";
import { SILENT } from "../fight/survey.ts";
import { forWhom } from "../fight/yours.ts";

/** `met`: it is told to nobody before this has stood in front of them. */
export type RulePage = { readonly id: string; readonly name: string; readonly lines: readonly string[]; readonly pic?: string; readonly asks?: readonly string[]; readonly met?: string };

/** The head the rules stand under at the end of how it goes. */
export const RULES = "The rules, one by one";
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** So many percent longer a week is on Hard, in this act. */
const longer = (act: number): number => Math.round(100 * (TUNE.hard.size[act - 1]! - 1));

export function rulePages(): readonly RulePage[] {
  const [one, two] = [TUNE.takes.white, TUNE.takes.executive].map(inWords), firstOf = TUNE.certain, more = TUNE.certain * TUNE.oneOf + 1;
  return [
    { id: "win", name: "How you win a fight", pic: "how/boss", asks: ["lose", "game over", "beat a fight"], lines: [
      "Fill the week of the boss: hand him hours until none is free. The others in the room need not be full.",
      "Whoever else gets a full week signs. They sit down in your row at once, and from then on they work for you.",
      "You lose when your patience is at 0. The run is over then."] },
    { id: "boss", name: "The boss's week", pic: "e:rival", asks: ["when does the boss come down", "second week", "upstairs"], lines: [
      "Most bosses are upstairs at first. They come down on a day you are told, or when nobody else is left up there. Only then can you hand them anything.",
      `A boss costs you patience from up there already: the red number is in his window under UPSTAIRS. One whose job only helps the others hands you some hours as well. For each step he is on it is ${BOSS_HANDS[0]} in the first act, and then ${BOSS_HANDS.slice(1, -1).join(", ")} and ${BOSS_HANDS.at(-1)}.`,
      `After the first act most bosses go up a step every morning. ${RIVAL} does so in the first.`,
      "A fight can end a day early. When END TURN alone would fill the boss's last week tomorrow, whatever comes until then, the boss signs this evening, after everybody up there has worked. The button says so before you press it.",
      "Some bosses have more than one week. When the first is full they begin the next one, most of them a step higher, and two new people come in with it if there is room."] },
    { id: "fight", name: "A turn", pic: "how/end", lines: [
      "You play cards for energy. Then you press END TURN: everybody in your row works once, from left to right, and then everybody up there in the room does.",
      "Your row hands its hours to whoever goes first in the room. That is the one at the left, until you press somebody else up there. What is too much for one goes on to the next, from left to right. When nobody in the room has a free hour left, the next one comes down from upstairs at once, and your row goes on with them.",
      "Both buttons say beforehand how many hours your row will hand over and how much patience the room will cost you. END TURN also says what the next turn will cost, or that it wins, if you play nothing in it.",
      "In the morning your hand is put away and you draw five new cards. When the pile is empty, all the cards you have used are shuffled into a new one."] },
    { id: "night", name: "When to press OVERTIME", pic: "how/night", asks: ["asleep", "why are they sleeping", "wake up", "rounds"], lines: [
      "Everybody works once, and then once more for every can they have. Whoever is out of cans is asleep at the desk, and nobody can have them work.",
      `After that first time it goes on for as many rounds as the most cans anybody has who works in it, ${NIGHT} at most. They are counted when you press the button, so cans handed out during Overtime don't make it longer. While ${HERO} sits, his cans don't count.`,
      "Whoever sat down today has no can of their own yet. They work once, and no more tonight.",
      "Whoever has no can left sleeps all of the next day too, and gets no can that morning. So your row stands still while the room goes on.",
      "If the boss's week gets full on the way, the room costs you nothing: the fight is over."] },
    { id: "chairs", name: "Your people are cards", pic: "how/full", asks: ["day off", "who starts", "who comes along", "start of a fight", "grey", "take somebody along"], lines: [
      "After a fight one of those who signed in it can go on your list.",
      `As a fight begins up to ${inWords(TUNE.most)} of your people come up, and you choose ${inWords(firstOf)} who start, for nothing. From ${inWords(more)} people on you choose ${inWords(starters(more))}, and one more for every ${inWords(TUNE.oneOf)} after that. The others go back, and may come another morning.`,
      "Whoever started the last fight has the day off: they lie there grey and can't start this one. On Hard, from the third act on, so has everybody else of yours who sat down in it. Nobody has it twice in a row: whoever is off today and comes up on a later morning may start the next fight.",
      `If that leaves too few to start, only those have it who did the most hours. So of three people the best one rests and the two others start, and of two one starts while the other rests. Whoever is alone starts every fight.`,
      "Every morning after that one more comes up, besides your five cards. They cost energy, and work as you set them down.",
      "Whoever sits down stays until the fight is over. Underlined, somebody begins on step 2.",
      "Most owners can go on your list too."] },
    { id: "desks", name: "Seats", pic: "how/seats", asks: ["seat", "seats", "desk", "send home", "full row", "goes home", "no seat"], lines: [
      `Your row has ${TUNE.seats[0]} seats in the first act, and one more in every act after it. ${HERO} takes ${one}, and so does everybody who is white collar. Executives and owners take ${two}. You see the empty chairs in your row.`,
      "Whoever signs needs a seat too. When none is free, an Intern goes home and makes room. When there is no Intern either, whoever has just signed works for you once and goes home. After the fight you can still put them on your list.",
      `You can send anybody home but ${HERO}, and it costs nothing: drag them onto your cards. Those from your list come up again on a later morning. You can also drop somebody new onto one who is sitting there, and that one goes home.`] },
    { id: "relocate", name: "Who sits where", pic: "glyph:before", asks: ["move somebody", "change places", "order", "swap", "position"], lines: [
      "A row works from left to right, so it matters who sits before whom. An Accountability Partner makes whoever sits before him work again, and a Lawyer is worth more once the emails are written.",
      `Everybody is open to relocation. Drag somebody of your row to another place in it, ${HERO} too, for ${MOVING} energy. While you hold them, every number shows the turn as it would be.`,
      "The people in the room can be relocated the same way: an Accountability Partner with nobody before him has nobody to make work again. The boss stays where he is.",
      "Whoever signs sits down at the end of your row."] },
    { id: "doug", name: `${HERO} himself`, pic: `e:${ME}`, asks: ["sit down", "doug loses patience", "why do i lose patience"], lines: [`${HERO} works too, and loses patience by it every time, but not on the evening you win. No shrug helps against that. Press him and he sits down, and does nothing more until you press him again.`] },
    { id: "later", name: "What comes later", pic: "glyph:later", asks: ["tomorrow", "every evening", "loan", "due"], lines: [
      "Some of them have something for a later day. The day and the number are written on them, and END TURN counts it when that day comes.",
      "If they sign before that day, it is off. It is the same with yours: if they go home, nothing more comes of it."] },
    { id: "asked", name: "When somebody asks you something", pic: "glyph:morning", asks: ["question", "answer", "gnome", "no thanks", "refuse"], lines: [
      "Some of them ask you something in the morning. What you answer happens at once, or on the day it says. While the pointer is on an answer, every number shows what would come of it.",
      `Where somebody small stands beside one of the answers, or it says "${SILENT}", that is the one that counts if you give none.`,
      "What you are only offered is off if you say nothing."] },
    { id: "late", name: "If it takes long", pic: "glyph:step", asks: ["too long", "slow", "day 10"], lines: [`From day ${LATE} on everybody in the room goes up a step every morning, past step ${TOP} too, and whoever only helped the others until then hands you an hour for each step as well.`] },
    { id: "hard", name: "What Hard adds", pic: "glyph:boss", asks: ["difficulty", "hard mode", "regular"], lines: [
      `You have ${PATIENCE.hard} patience, and ${PATIENCE.regular} on Regular. UNDO goes less far back. In the first act everybody up there has a shorter week, by ${-longer(1)}%, and in the second nothing else is different.`,
      `From the third act on everybody up there has a longer week: ${longer(3)}% more hours in that act, and ${longer(4)}% in the last.`,
      "Most bosses begin a step higher from then on, or hand you more hours besides, and in most rooms one more of their people is there on the first morning, but not in the first room of the last act nor in the last one.",
      "Whoever up there puts off until tomorrow what you hand over does it from upstairs already, before they come down.",
      `Everybody of yours who sat down in a fight has the day off in the next one, and not only those who started it. If fewer than ${inWords(firstOf)} would be left to start, only as many rest as can be spared, whoever did the most hours first. Nobody has it twice in a row.`] },
    { id: "gear", name: "What you wear", pic: "r:robe", asks: ["clothes", "bag", "mirror", "equip"], lines: [
      `You can wear one thing in each of five places: ${Object.values(SLOT_NAMES).map((s) => s.toLowerCase()).join(", ").replace(/, ([^,]+)$/, " and $1")}. Each does one small thing while you wear it.`,
      "Drag it onto yourself to put it on. What you wore there goes into the bag.", "Press yourself on the map to change."] },
    { id: "rarity", name: "White collar, executive, owner", pic: "glyph:step", asks: ["rarity", "rare", "common"], lines: [
      "Every card and everybody you meet is one of the three. A card has a sign for it in its corner: a collar, a tie or a key. Your own first cards have none.",
      `Most cards you are offered are ${RARITIES["common"]!.toLowerCase()}, fewer are ${RARITIES["uncommon"]!.toLowerCase()}, and ${RARITIES["rare"]!.toLowerCase()} is the fewest.`, "In a luxury apartment you are offered more of the last two."] },
    { id: "bus", name: "The night bus", pic: "glyph:bus", asks: ["tess", "horn", "girlfriend"], lines: [
      `Once in every act the night bus is parked outside a fight. ${PARTNER} fights that one beside you.`, "Once in that fight she can lean on the horn: nobody costs you any patience that turn.",
      `Between two acts she drives you on, and you get all your patience back.`] },
    { id: "random", name: "Random encounters", pic: "glyph:unknown", asks: ["event", "events", "question mark"], lines: [
      `${STOPS.unknown.name}: somebody in an elevator has something to say about your list or your money.`, `${STOPS.ride.name}: people who come along or go home, clothes, a fight, another street.`,
      "Every city after the first has some of its own, and one of them comes first there.", "None comes twice in a run, and those you have not met yet come first.", "UNDO can't take back what luck has decided there."] },
    { id: "chairs-before", name: "A run with three chairs", met: ON_CHAIRS, lines: [
      `A run begun before 30 December 2026 goes on as it began. After a fight one of those who signed in it may come along, on step 1. There are ${CHAIRS} chairs, and whoever sits there works for you from the first day of every fight.`,
      `They are hard to bear: each costs you ${bearing("intern")} patience as a fight begins, and whoever is higher up ${bearing("vest")}. A chair may stay empty.`,
      `Your row has ${DESKS} desks, and everybody takes one. Before any stop on the map you can change the order of your three, or send one of them home. Of the owners only ${RIVAL} comes along.`] },
  ];
}

// ---- somebody --------------------------------------------------------------------------------------------------------

const RUNGS = { white: "common", executive: "uncommon", owner: "rare" } as const;
/** What they do up there and what in his row, a line each; one line where it is the same. */
export function doing(who: string): string {
  const yours = jobOf(who, 1, 0), theirs = jobOf(who, 1, 1);
  if (who === ME) return yours;
  if (PERSONS[cardOfWho(who)] === undefined) return `Up there: ${theirs}`;
  return yours === theirs ? `Up there and in your row: ${yours}` : `Up there: ${theirs}\nIn your row: ${yours}`;
}
/** Whom their work in his row is for, where it is for somebody else's. */
export function forOthers(who: string): readonly string[] {
  const whom = who === ME || PERSONS[cardOfWho(who)] === undefined ? null : forWhom(who);
  return whom === null ? [] : [whom];
}
/** Their rung, and what it takes to have them: where they are cards of his list. */
export function having(who: string): string {
  const rung = { white: "White collar", executive: "An executive", owner: "An owner" }[PEOPLE[who]!.rung], card = PERSONS[cardOfWho(who)], seats = seatsTaken(who), many = PEOPLE[who]!.several;
  if (card === undefined) return `${rung}. Does not go on your list.`;
  return `${rung}. On your list, as a card: costs ${card.cost} energy and takes ${["no seat", "one seat", "two seats", "three seats"][seats]}.${many === undefined ? "" : ` ${cap(inWords(many))} of them come at once, on the same seat.`}`;
}

/** What The One-Thing Man does on each of his days, as his own note says it, with nothing handed to him yet; `hits`: more than 1 is Hard (content/index.ts). */
function hisDays(): readonly string[] {
  const b = BUILDINGS["hundredzeros"]!, { again = 0 } = b;
  const on = (day: number, hits: number): readonly [string, string] => {
    const week = Math.round(bossWeek(b, hits > 1) * longAs(b, hits > 1)), f = { day, rules: { foeHits: hits } } as unknown as Fight;
    return [thingOn(f).word, JOBS["onething"]!.notes!(f, { free: week, more: again, week } as Man, 1)[0]!.replace(/^Today: /, "")];
  };
  return [...THINGS.map((_, i) => (([word, regular], [, hard]) => `Day ${i + 1}, ${word}: ${regular}${hard === regular ? "" : ` On Hard, ${hard}`}`)(on(i + 1, 1), on(i + 1, 2))), `On day ${THINGS.length + 1} he begins with the first again.`];
}
/** What else holds for somebody, to the letter, where what they do does not say it. test/wiki.test.ts plays it. */
export function moreOf(who: string): readonly string[] {
  switch (who) {
    case "onething": return hisDays();
    // "Sign" was read as joining the row (players/notes/open-range-hard.md), so here they put a name under it.
    case "cameback": return [
      `Under his letter is the name of everybody who is still up there, upstairs too, and the first time of everybody in your row but ${HERO}. Where several stand on one place, as Assistants do, each of them is a name. A name is ${LETTER} hours on Hard too.`,
      "Nobody changes sides by that: they stay where they are. When there is nobody left to put a name there, you have won.",
      "Whoever signed with you in this fight and has gone home since comes back with him, against you, the first time. Nobody does who came from your own list. On Hard they work that same evening, as he does, and on Regular they begin the day after."];
    case "worried": return [
      `Every morning he asks you: "${BUILDS["stop"]!.asks}" You can say "${BUILDS["stop"]!.answers.map((a) => a.word).join('", or "')}".`,
      "If you say nothing, that is a yes on the first morning, and a no on every one after it.",
      ((brings) => `He has ${brings.length + 1} weeks. The evening one is full the people for the next come in and work at once, on Hard ${brings.map((x) => inWords(x.length)).join(" and then ")} of them, on Regular ${brings.map((x) => inWords(Math.ceil(x.length / 2))).join(" and then ")}. You can leave his week open for a day if you are not ready for them.`)(BUILDINGS["bigtree"]!.brings!)];
    // "I could not work out which two he meant" (players/notes/careful-hard.md).
    case "yesman": return ["The two are those right before this one, and any other Yes-Man is passed over. It counts what each of them handed over the last time they worked, and whoever only writes emails or makes calls hands over nothing."];
    default: return [];
  }
}

// ---- where -----------------------------------------------------------------------------------------------------------

/** The rooms a new run can come to: those only an older run still stands in are told to nobody. */
export const ROOMS: readonly string[] = /* @__PURE__ */ Object.keys(BUILDINGS).filter((id) => BUILDINGS[id]!.past !== true);
/** And the cities. */
export const PLACES: readonly string[] = /* @__PURE__ */ Object.keys(CITIES).filter((id) => CITIES[id]!.past !== true);
export const nameOfCity = (id: string): string => CITIES[id]!.name.split(",")[0]!;
/** Everybody in a room but for the boss, each once, in the order they are named in. */
export const guests = (room: string): readonly string[] => [...new Set(BUILDINGS[room]!.who.flat().map((x) => readWho(x)[0]))].filter((who) => who !== readWho(BUILDINGS[room]!.top[0])[0]);
export const topOf = (room: string): string => readWho(BUILDINGS[room]!.top[0])[0];
export const inRoom = (room: string, who: string): boolean => topOf(room) === who || guests(room).includes(who);
/** When whoever sits at the top comes down. */
export function comesDown(room: string): string {
  const [, day] = BUILDINGS[room]!.top, many = worksOf(topOf(room)) === "work";
  if (day === 1) return `${many ? "are" : "is"} there from the first day`;
  return `${many ? "come" : "comes"} down ${day === 0 ? "when nobody else is left upstairs" : `on day ${day}`}`;
}
/** The cities a room of its act stands in. */
export const citiesOf = (room: string): readonly string[] => ((b) => (b.city === undefined ? PLACES.filter((c) => CITIES[c]!.act === b.act) : [b.city]))(BUILDINGS[room]!);

/** Where one of them waits: from act `act` on, and in `met` only once he has been there. */
export type Held = { readonly act: number; readonly met?: readonly string[] };
/** What of a city is held back, and until when: what lies ahead until its act, and the places of the last act each until he has been in it. */
export const heldAt = (city: string): Held | undefined => ((c) => (c.act === 1 ? undefined : c.land === undefined ? { act: c.act } : { act: c.act, met: [placed(city)] }))(CITIES[city]!);
/** By this name the wiki is told that he has been in a city, as it is told whom he has met (client/seen.ts). */
export const placed = (city: string): string => `in-${city}`;
/** Whoever stands in one place of the last act alone waits for it; everybody else for the act they are first met in. */
export function heldOf(who: string): Held | undefined {
  const rooms = ROOMS.filter((r) => inRoom(r, who)), act = Math.min(...rooms.map((r) => BUILDINGS[r]!.act)), first = [...new Set(rooms.filter((r) => BUILDINGS[r]!.act === act).flatMap(citiesOf))];
  return who === ME ? undefined : first.length === 1 ? heldAt(first[0]!) : act === 1 ? undefined : { act };
}
export const actOf = (who: string): number => (who === ME ? 1 : Math.min(...ROOMS.filter((r) => inRoom(r, who)).map((r) => BUILDINGS[r]!.act)));

/** Where one meets them first: the cities by name where it is not every one of the act. A later act is not told of before its time. */
export function where(who: string): string {
  const act = actOf(who), rooms = ROOMS.filter((r) => inRoom(r, who) && BUILDINGS[r]!.act === act), cities = [...new Set(rooms.flatMap(citiesOf))], all = PLACES.filter((c) => CITIES[c]!.act === act), again = ROOMS.some((r) => inRoom(r, who) && BUILDINGS[r]!.act > act);
  return `${cities.length === all.length ? `In every ${act === 1 ? "town" : "city"} of act ${act}` : `In ${cities.map((c) => `[v:${c}]`).join(" and in ")}`}${again ? ", and in later acts too" : ""}.`;
}
/** The rooms of an act he sits at the top of, with the hours of his week. */
export const tops = (who: string): readonly string[] => ROOMS.filter((r) => topOf(r) === who && BUILDINGS[r]!.act === actOf(who));
export const to = (who: string): Address => `e:${who}`;
/** Two whose names no sentence has an article before. */
const BARE: ReadonlySet<string> = new Set(["survey", "retired"]);
/** Somebody in the middle of a sentence, with the way to them. */
export const called = (who: string): string => `[[${to(who)}|${BARE.has(who) ? PEOPLE[who]!.name : amid(who)}]]`;
export const isBoss = (who: string): boolean => isOwner(who) && ROOMS.some((r) => topOf(r) === who && BUILDINGS[r]!.rank === "boss");
