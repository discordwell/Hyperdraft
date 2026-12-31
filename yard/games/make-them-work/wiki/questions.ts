// The small questions a newcomer asks, in their own words, each with its answer, by the page it stands on. The search puts them first.
// Nearly all were asked by players (hands.md, "not understood"). test/wiki.test.ts plays those that rest on a rule nothing else says.
//
// - An answer is whole without the page round it, and opens with "Yes" or "No" where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them.

import type { Ask } from "../../../packages/wiki/src/entries.ts";
import { PATIENCE } from "../content/index.ts";
import { STOPS } from "../content/words.ts";
import { DEPTHS } from "../content/cities.ts";
import { HERO, PARTNER } from "../content/who.ts";
import { TUNE, inWords, starters } from "../fight/joins.ts";
import { PEOPLE, amid } from "../fight/people.ts";
import { LATE, MOVING, NIGHT, TOP } from "../fight/rules.ts";
import { TAKERS } from "../fight/lying.ts";
import { numbers } from "./numbers.ts";

/** Whoever picks up calls. The owner, 2026-12-30: "I don't understand how calls work"; the answer has to name them and say what a call is worth. */
const pickUp = (): string => Object.keys(PEOPLE).filter((id) => TAKERS.calls.includes(PEOPLE[id]!.does)).map(amid).join(", ").replace(/, ([^,]*)$/, " and $1");
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

export function questions(): readonly Ask[] {
  const { mends, lying, shop: { removal } } = numbers(), sale = STOPS.shop.name.toLowerCase(), flat = STOPS.hard.name.toLowerCase();
  return [
    // Winning and losing.
    { id: "how-win", on: "u:win", q: "How do I win a fight?", a: "Fill the boss's week. Whoever else is still in the room doesn't matter.", also: ["how do I beat the boss", "how do I win", "what is the goal"] },
    { id: "others-left", on: "u:win", q: "What happens to the others when the boss is full?", a: "The fight is over, and they stay where they are. Of those who have signed by then, one can go on your list.", also: ["do I have to fill everybody", "must all of them sign"] },
    { id: "how-long", on: "u:win", q: "How long is a run?", a: `Four acts, with ${DEPTHS.slice(0, -1).join(", ")} and ${DEPTHS.at(-1)} stops. The last stop of each is the building of its boss.`, also: ["how many acts", "how many cities"] },
    { id: "boss-when", on: "u:boss", q: "When does the boss come down?", a: "On a day you are told, or when nobody else is left upstairs. Until then you can't hand him anything.", also: ["where is the boss", "why can't I hand the boss anything"] },
    // Patience.
    { id: "more-patience", on: "t:patience", q: "How do I get patience back?", a: `You get ${mends} back after every fight you win and ${lying}% in a bed. Between two acts ${PARTNER}'s bus gives you all of it.`, also: ["how do I heal", "how do I rest"] },
    { id: "hard-regular", on: "t:patience", q: "What is different on Hard?", a: `You have ${PATIENCE.hard} patience, and ${PATIENCE.regular} on Regular. From the third act on the people up there are harder to fill, and more of yours have the day off: [[u:hard|What Hard adds]].`, also: ["difference between regular and hard", "difficulty"] },
    { id: "shrug-doug", on: "t:shrug", q: `Does a shrug help against what ${HERO}'s own work costs?`, a: `No. Press ${HERO} and he sits down: then he does nothing, and it costs nothing. With the last of his patience he does that by himself.`, also: ["why do I still lose patience", "I shrugged and still lost patience"] },
    { id: "shrug-stays", on: "t:shrug", q: "Can I keep a shrug for tomorrow?", a: "No. What is left of it is gone when your next turn begins.", also: ["does a shrug stay"] },
    { id: "energy-stays", on: "t:energy", q: "Can I keep energy or cards for tomorrow?", a: "No. What you don't use on a day is gone the next morning, energy and cards. There are things to wear that change this.", also: ["does energy carry over", "do cards stay in my hand"] },
    // The evening.
    { id: "overtime-cost", on: "t:overtime", q: "What does OVERTIME cost me?", a: `Whoever has no can left sleeps all of the next day. ${HERO} loses patience each time he works, as on END TURN, and here he may work many times. The people up there still work only once.`, also: ["when should I press overtime", "is overtime bad"] },
    { id: "night-end", on: "t:overtime", q: "How long does OVERTIME go on?", a: `${NIGHT} rounds at most, and never more than the most cans anybody has who works in it. They are counted when you press the button. Cans handed out after that don't make it longer.`, also: ["how long can a night last", "maximum rounds", "why did the night stop", "cans handed out during overtime"] },
    { id: "asleep", on: "u:night", q: "Why is somebody of mine asleep?", a: `They had no can left after a night in OVERTIME. They work again the day after. ${HERO} never sleeps.`, also: ["who is asleep", "why does he sleep", "how do I wake somebody"] },
    { id: "no-can", on: "t:can", q: "Why does somebody have no can?", a: "They sat down today, or they sleep today. Everybody else gets one each morning, and keeps it until they drink it.", also: ["how do I get cans"] },
    { id: "who-first", on: "u:fight", q: "Who works first?", a: "In your row the one at the left, and then from left to right. All of them hand their hours to whoever goes first in the room, and that is whoever you press there.", also: ["in what order do they work", "what does goes first mean"] },
    { id: "letters", on: "t:hours", q: "What are the letters M T W T F S S?", a: "The days of somebody's week. Each is a seventh of the hours in it, so you see how full it is.", also: ["mtwtfss", "green days", "calendar under somebody"] },
    { id: "too-much", on: "t:hours", q: "Are hours lost that are too much for somebody?", a: "No. They go on to the next one in the room, from left to right. When nobody there has a free hour left, the next one comes down from upstairs at once.", also: ["overflow", "excess hours"] },
    // A player had taken it for a gap that nothing was said of tomorrow (players/notes/act4-hard.md, 9).
    { id: "wins-tomorrow", on: "u:fight", q: "What does it mean that it \"wins tomorrow\"?", a: "Press that button now and END TURN tomorrow, and you have won, even if you play no card in between.", also: ["wins tomorrow", "what does the button say of tomorrow"] },
    // Emails and calls.
    // "I refused the card because of it" (players/notes/open-range-hard.md).
    { id: "emails-whose", on: "t:email", q: "Do my emails help the people up there too?", a: "No. Your row and the room each have their own. Yours count for your people and your cards alone, and it is the same with calls.", also: ["who reads my emails", "do their lawyers use my emails"] },
    { id: "emails-stay", on: "t:email", q: "Do emails stay?", a: "Yours do, until the fight is over. Those the room writes are gone after each turn.", also: ["do emails disappear"] },
    { id: "calls-taken", on: "t:call", q: "Who picks up my calls?", a: `The first one in your row who does that, and they pick up every phone: ${pickUp()}. The ${PEOPLE["hustles"]!.name}'s ${PEOPLE["hustles"]!.n} hours are ${PEOPLE["hustles"]!.n * 4} with three phones ringing. Until somebody picks up they ring, overnight too, and if none of these sits in your row, calls are worth nothing to you.`, also: ["who takes my calls", "what are calls for", "do calls stay"] },
    { id: "phones-pale", on: "t:call", q: "Why are some phones pale, and some grey?", a: "A pale one is put down this turn. A grey one has no plug in: nobody in your row picks up. And where it says tomorrow, whoever makes the calls sits further right than whoever picks up, so they come too late for today.", also: ["why is a phone grey", "what does tomorrow on the phones mean", "unplugged"] },
    // His people.
    { id: "day-off", on: "u:chairs", q: "Why is one of my people grey at the start?", a: `Whoever started the last fight has the day off. If you have only two or three people, it is the one of them who did the most hours. On Hard, from the third act on, everybody else of yours who sat down in it has the day off too, as long as ${inWords(TUNE.certain)} are left to start. They can still come up on a later morning, and then they may start the next fight: nobody has the day off twice in a row.`, also: ["who has the day off", "why can't I choose somebody"] },
    { id: "how-many-start", on: "u:chairs", q: "How many of my people start a fight?", a: `${cap(inWords(TUNE.certain))} for nothing, and ${inWords(starters(TUNE.certain * TUNE.oneOf + 1))} from ${inWords(TUNE.certain * TUNE.oneOf + 1)} people on. The others cost energy, and one of them comes up each morning.`, also: ["how many can I choose", "who starts for nothing"] },
    { id: "take-along", on: "u:chairs", q: "Can I take somebody along who had no seat?", a: "Yes. Everybody who signed in the fight can be chosen, and whoever you sent home as well.", also: ["he went home can I still have him"] },
    { id: "gone-home", on: "u:desks", q: "Why did my Intern go home?", a: "Somebody else signed and no seat was free. An Intern makes room then. One of your own comes up again on a later morning.", also: ["why did somebody leave my row", "goes home"] },
    { id: "relocate-cost", on: "t:relocate", q: "What does it cost to move somebody?", a: `${MOVING} energy to any place in their row, however far. Sending one of yours home costs nothing.`, also: ["can I change the order", "how do I move somebody"] },
    { id: "highest-tie", on: "t:step", q: "Who is the highest if two are level?", a: `The one further to the left. ${HERO} only if nobody else can go higher. Step ${TOP} is the last one.`, also: ["what is the highest step"] },
    { id: "outdo-same", on: "t:outdo", q: "Why does somebody not outdo the one beside them?", a: "They have the same job, as two Interns do, and then neither outdoes the other. With The Seating Plan or Open Plan they outdo the next one further left instead who has another job.", also: ["two interns do not link"] },
    { id: "day-ten", on: "u:late", q: "Can I wait for as long as I like?", a: `Until day ${LATE}. From then on everybody up there goes up a step each morning, and there is no end to it.`, also: ["is there a time limit"] },
    // Between the fights.
    { id: "cross-off", on: "s:shop", q: "How do I get rid of a card?", a: `At a ${sale}, one line at each, for $${removal.price}, and $${removal.more} more each time. Some people in elevators and on buses do it too, and a bed if you have all your patience.`, also: ["remove a card", "cross off a line", "thin my deck"] },
    { id: "better-card", on: "t:underline", q: "How do I make a card better?", a: "Underline it in a bed, in place of lying down. Some people in elevators and on buses do it too, and now and then a card is offered that is better already.", also: ["upgrade a card"] },
    { id: "get-clothes", on: "u:gear", q: "Where do I get something to wear?", a: `Three things lie in your room before the first stop, and you take one. Every ${flat} has one, an office only sometimes, and so do some encounters.`, also: ["how do I get clothes", "how do I get relics"] },
    { id: "two-hats", on: "u:gear", q: "Can I wear two hats?", a: "No, one thing in each place. The other one waits in your bag, and you can change before any stop.", also: ["how do I change my clothes"] },
    { id: "take-back", on: "u:random", q: "Can I take back a bet?", a: "No. UNDO goes back over what you chose, and not over what luck has decided.", also: ["undo a gamble"] },
    { id: "tess-where", on: "u:bus", q: `When does ${PARTNER} help me?`, a: "In one fight of every act. The bus stands beside it on the calendar, so you can choose a way that goes there.", also: ["where is the bus", "how do I use the horn"] },
  ];
}
