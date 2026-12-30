// The wiki's pages, made from the data the rules read: a new card, piece or person has its page the day it is written.
// The build writes them beside the page (wiki/ask.json), where RULES finds them, and build.ts makes the wiki's own page.

import type { AskFile, AskKind, AskPage, MetPage } from "../../../packages/wiki/src/registry.ts";
import { GEAR } from "../content/gear.ts";
import { NAMES, RARITIES, SLOT_NAMES, STOPS, WAY, words } from "../content/words.ts";
import { HERO, PARTNER, RIVAL } from "../content/who.ts";
import { CARDS } from "../fight/cards.ts";
import { CHAIRS } from "../fight/along.ts";
import { ON_CHAIRS, PERSONS, TUNE, cardOfWho, inWords, seatsTaken } from "../fight/joins.ts";
import { HIGHER_TODAY, ME, PEOPLE, bearing } from "../fight/people.ts";
import { DESKS, LATE, MOVING, NIGHT, TOP } from "../fight/rules.ts";
import { JOBS } from "../fight/jobs.ts";
import { jobOf } from "../fight/says.ts";
import { forWhom } from "../fight/yours.ts";
import { terms } from "./terms.ts";

const page = (kind: AskKind, id: string, title: string, lines: readonly string[]): AskPage => {
  const text = lines.join("\n");
  const links = kind === "term" ? [] : terms.terms.filter((t) => (t.forms ?? [t.name]).some((f) => new RegExp(`\\b${f}\\b`).test(text))).map((t) => `t:${t.id}`);
  return { id, kind, title, text, links, ...(kind === "term" ? { short: lines[0] ?? "" } : {}) };
};

const costs = (cost: number | null): string => (cost === null ? "" : `Costs ${cost} energy. `);
const RUNGS = { white: RARITIES["common"]!, executive: RARITIES["uncommon"]!, owner: RARITIES["rare"]! } as const;

const [ONE, TWO] = [TUNE.takes.white, TUNE.takes.executive].map(inWords);
const pages: readonly AskPage[] = [
  page("rule", "u:win", "How you win a fight", ["Fill the week of the boss: hand over hours until no hour of it is free. The others in the room need not be full.", "Whoever else gets a full week signs, sits down in your row at once and does for you what they did to you.", "The boss is upstairs at first and comes down on a day you are told, or when nobody else is left. He costs you patience from up there already: his number stands on his door. Some bosses have more than one week.", "After the first city most bosses go up a step every morning.", "The fight is lost, and the run with it, when your patience is at 0."]),
  page("rule", "u:fight", "A turn", ["You play cards for energy. Then you press END TURN: everybody in your row works once, from left to right, and then everybody in the room does.", "Your row works for whoever goes first in the room. Press somebody else up there, and they go first. What is too much for one goes on to the next, from left to right.", "Both buttons say beforehand how many hours your row will hand over and how much patience the room will cost you. END TURN also says what tomorrow evening costs, or that it wins, if you play nothing until then.", "In the morning your hand is put away and you draw five new cards. When the pile is empty, all the cards you have used are shuffled into a new one."]),
  page("rule", "u:relocate", "Who sits where", ["A row works from left to right, so it matters who sits before whom. An Accountability Partner makes whoever sits before him work again, and a Lawyer is worth more once the emails are written.", `Everybody is open to relocation. Drag somebody of your row to another place in it, ${HERO} too, for ${MOVING} energy. While you hold them, every number shows the turn as it would be.`, "The people in the room can be relocated the same way: an Accountability Partner with nobody before him has nobody to make work again. The boss stays where he is.", "Whoever signs sits down at the end of your row.", "Four cards make something of it. With Relocation Package out whoever you relocate works at once. With Corner Office the last place in your row counts twice, with Micromanager whoever sits after Doug works for every card that costs you energy. With Exit Interview you can drag one of yours out of the row, onto your cards: they work first, and go home."]),
  page("rule", "u:night", "When to press OVERTIME", ["Everybody works once, and then once more for every can they have. Whoever is out of cans is asleep at the desk, and nobody can have them work.", `The night has as many rounds as the most cans anybody has who works in it, ${NIGHT} at most. They are counted when you press the button, so cans handed out during Overtime don't make it longer. While ${HERO} sits, his cans don't count.`, "Whoever has no can left sleeps the next day too, so your row stands still while the room goes on. On the day somebody sits down they have none yet.", "A night in which the boss's week gets full costs you nothing: the fight is over."]),
  { ...page("rule", "u:desks", "Seats", [`Your row has ${TUNE.seats[0]} seats in the first city, and one more in each after it. ${HERO} takes ${ONE} and so does white collar, everybody higher up ${TWO}. The empty ones stand in your row.`, "Your own people and whoever signs sit on the same seats. When none is free an Intern goes home for whoever signs, and without an Intern they work once for you and go home. You can still take them after the fight.", `Anybody but ${HERO} can be sent home, for nothing: drag them onto your cards. Your own come again later. You can also set somebody down on another one, who goes home for them.`]), asks: ["seat", "seats", "desk", "send home", "full row"] },
  page("rule", "u:doug", `${HERO} himself`, [`${HERO} works too, and loses patience by it every time, but not on the evening you win. Press him and he sits down, and does nothing more until you press him again.`]),
  page("rule", "u:late", "If it takes long", [`From day ${LATE} on everybody in the room goes up a step every morning, past step ${TOP} too, and whoever only helped the others until then hands you an hour a step besides.`]),
  { ...page("rule", "u:chairs", "Your people are cards", ["After a fight one of those who signed in it can go on your list.", `As a fight begins some of your people come up, and you choose ${inWords(TUNE.certain)} who start, for nothing. From ${inWords(TUNE.certain * TUNE.oneOf + 1)} people on you choose one more. Once you have ${inWords(2 * TUNE.certain)}, whoever started the last fight has the day off, and on Hard, from the third city on, whoever worked in it at all. The others go back, and may come another morning.`, "Every morning after that one more comes up, besides your five cards. They cost energy, and work as you set them down.", "Whoever sits down stays until the fight is over. Underlined, somebody begins on step 2.", "Most owners can go on your list too."]), asks: ["who comes along", "lot", "start of a fight", "people"] },
  { ...page("rule", "u:later", "What comes later", ["Some of them have something for a later evening. It stands on them with its day and its number, and END TURN counts it on the day it comes.", "If they sign before that day, it is off. It is the same with yours: if they go home, nothing more comes of it."]), asks: ["tomorrow", "every evening", "day", "loan"] },
  { ...page("rule", "u:asked", "When somebody asks you something", ["Some of them ask you something in the morning. What you answer happens at once, or on the day it says. While the pointer is on an answer, every number shows what would come of it.", "What Surveygirl asks is always answered: if you don't, her gnome does, and in Overtime he does it at once. He stands beside his answer from the start.", "A loan or a lunch you say nothing to is off."]), asks: ["question", "answer", "gnome", "no thanks", "refuse"] },
  page("rule", "u:gear", "What you wear", ["You can wear one thing in each of five places: head, torso, pants, feet and gloves. Each does one small thing while you wear it.", "Drag it onto yourself to put it on. What you wore there goes into the bag.", "Press yourself on the map to change."]),
  page("rule", "u:rarity", "White collar, executive, owner", [`Most cards you are offered are ${RARITIES["common"]!.toLowerCase()}, fewer are ${RARITIES["uncommon"]!.toLowerCase()}, and ${RARITIES["rare"]!.toLowerCase()} is the fewest.`, "In a luxury apartment you are offered more of the last two."]),
  page("rule", "u:bus", "The night bus", [`Once in each city the night bus is parked outside a fight. ${PARTNER} fights that one beside you.`, "Once in that fight she can lean on the horn: nobody costs you any patience that turn."]),
  page("rule", "u:random", "Random encounters", [`${STOPS.unknown.name}: somebody in an elevator has something to say about your list or your money.`, `${STOPS.ride.name}: people who come along or go home, clothes, a fight, another street.`, "Every city of the second and third act has some of its own, and one of them comes first there.", "None comes twice in a run, and those you have not met yet come first."]),
  page("rule", "u:undo", "UNDO", ["Takes back what you did last, as often as you like, until something hidden is shown: a card drawn, a turn ended, a stop come to."]),
  page("rule", "u:map", WAY.name, Object.values(STOPS).map((s) => `${s.name}: ${s.says}`)),
  ...terms.terms.map((t) => page("term", `t:${t.id}`, t.name, t.page)),
  ...Object.keys(CARDS).map((id) => {
    const [now, up] = [words.card(id, 0), words.more(id, 0) ? words.card(id, 1) : null];
    return page("card", `c:${id}`, now.name, [`${RARITIES[now.rarity]}. ${costs(now.cost)}${now.text}`, ...(up === null ? [] : [`Underlined: ${costs(up.cost)}${up.text}`])]);
  }),
  ...Object.entries(GEAR).map(([id, piece]) => page("trophy", `r:${id}`, NAMES[id] ?? id, [`${SLOT_NAMES[piece.slot]}. ${words.artifactWords(id)}`])),
  ...Object.entries(PEOPLE).map(([id, who]) => page("foe", `e:${id}`, who.name, id === ME ? ["That is you. You stand first in your row, until you relocate yourself.", jobOf(id, 1, 0), "Press yourself to sit down: then you do not work, and lose no patience by it."] : [...(JOBS[who.does] === undefined && who.hired !== true ? [`${RUNGS[who.rung]}. ${jobOf(id, 1, 0)}`] : [`${RUNGS[who.rung]}. Up there: ${jobOf(id, 1, 1)}`, `In your row: ${jobOf(id, 1, 0)}`]), ...((whom) => (whom === null ? [] : [whom]))(forWhom(id)), ...(PERSONS[cardOfWho(id)] === undefined ? [] : [`Takes ${["no seat", "one seat", "two seats", "three seats"][seatsTaken(id)]} in your row.`]), `As you walk in: ${who.at}`, `Works for you: ${who.job.replace(/\.$/, "")}.`])),
];

/** Where three of his people sit on chairs, in a run begun before 30 December 2026, these take the place of the pages of the same name (`ON_CHAIRS`, told by its pages). */
const there: readonly MetPage[] = [
  { ...page("rule", "u:desks", "Ten desks", [`Your row has ${DESKS} desks, and ${HERO} begins at the first. When all are taken, an Intern goes home for whoever signs. When there is no Intern either, whoever signs goes home.`]), asks: ["seat", "seats", "send home", "full row"] },
  page("rule", "u:chairs", "Who comes along", [`After a fight one of those who signed in it may come along, on step 1. There are ${CHAIRS} chairs, and whoever sits there works for you from the first day of every fight.`, `They are hard to bear: each costs you ${bearing("intern")} patience as a fight begins, and whoever is higher up ${bearing("vest")}. A chair may stay empty. With all three taken you are not asked again about somebody you have passed over. With a chair free everybody asks.`, `Before any stop on the map you can change their order, or send one of them home. Of the owners only ${RIVAL} comes along.`]),
  ...Object.entries(PEOPLE).filter(([, who]) => who.rung === "executive").map(([id, who]) => page("foe", `e:${id}`, who.name, [`${RUNGS[who.rung]}. ${jobOf(id, 1, 0, 0, HIGHER_TODAY)}`, `As you walk in: ${who.at}`, `Works for you: ${who.job.replace(/\.$/, "")}.`])),
].map((p) => ({ ...p, met: [`e:${ON_CHAIRS}`] }));

export const ask: AskFile = { v: 1, game: terms.game, title: "Make Them Work!", relic: ["thing to wear", "things to wear"], build: "1", pages, met: there };
