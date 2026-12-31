// Act 4, The Frontier: who lives there, what they do and where they are. people.ts and jobs.ts take it in. Only types are imported from the other files of the fight.
//
// Open Range is a swarm. The room keeps its six places, for on a phone nobody could read more, and one place holds several (rules.ts `many`): each with a very short week of their own, and whatever
// they do each of them does. In his row they share one seat, however many they are. What it asks: can he get rid of them faster than they come?
//
// In Grand Total everybody does one thing, and that one enormously: once a day, however often they work, or a night would make twelve times as much of it. What it asks: what does this one do too much
// of, and what is there against that?

import type { Hands, Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";
import type { Fight, Man } from "./rules.ts";
import type { Bit } from "./says.ts";

export type DoesInAct4 = "assists" | "replies" | "recruits" | "copies" | "returns" | "saysno" | "mails" | "counts" | "same" | "onething";
/** How many new ones a Recruiter has for whoever leaves, for each step. */
const NEW = 2;
const hours = (n: number): string => `${n} hour${n === 1 ? "" : "s"}`;
const g = (sign: Extract<Bit, { sign: string }>["sign"]): Bit => ({ sign }), t = (n: number | string): Bit => ({ n: String(n) }), o = (mark: string): Bit => ({ mark });
const ASSISTANT = "assistant";
/** So many stand on one place at the most. Each who signs works at once and fills the week of the next, one call inside the other, and with some hundreds of them there was no stack left (found while counting, 30 December 2026). */
export const MANY = 99;
/** From so many Assistants on they follow whoever is highest in his row around, and that one does nothing in the evening (rules.ts `followed`). */
export const FOLLOW = 8;
/** Whether it is their first time today: whoever does one thing enormously does it once a day. */
const first = ({ f, m }: Pick<Hands, "f" | "m">): boolean => m.did !== f.day && ((m.did = f.day), true);
const ONCE = "once a day, however often";
/** From how many a Rocket Scientist counts down; up there he had begun before one came in, or he signed before he was at one (in all of nine runs on Hard, 30 December 2026). */
const FROM = 3, BEGUN = 2;
const countOf = (m: Pick<Man, "count" | "card">, side: 0 | 1): number => m.count ?? (side === 1 ? BEGUN : FROM);
/** Whether the two Departments stand side by side: then they have found out. */
const besideSame = (row: readonly Man[], m: Man): boolean => [row[row.indexOf(m) - 1], row[row.indexOf(m) + 1]].some((q) => q !== undefined && q.who !== m.who && SAME.has(q.who));
const SAME: ReadonlySet<string> = new Set(["department", "otherdept"]);
const rowOf = (f: Fight, side: 0 | 1): readonly Man[] => (side === 0 ? f.crew : f.room);
/** They have found out as soon as they stand side by side, whoever brought them together, and not only once one of them works: they had said "You do this too?" and "We do this.", and END TURN still showed 17 (a player on Hard, 2026-12-30). */
export function introduces(...rows: readonly (readonly Man[])[]): void {
  for (const row of rows) if (row.some((m) => m.met !== true && SAME.has(m.who) && besideSame(row, m))) for (const m of row) if (SAME.has(m.who)) m.met = true;
}
/** Where one of them sits down on their own: with the last of his people between them and the other, or they would meet on two chairs nobody had chosen (the same player). Null: at the end, like anybody. */
export const sitsApart = (row: readonly Man[], m: Man): number | null => (SAME.has(m.who) && m.met !== true && row.length > 1 && SAME.has(row.at(-1)!.who) && row.at(-1)!.met !== true ? row.length - 2 : null);
/** Who comes in together, in this order: the two Departments with everybody else between them, or they would meet at the door. */
export const atTheEnds = (group: string[]): string[] => ((two) => (two.length < 2 ? group : [two[0]!, ...group.filter((x) => !two.includes(x)), two[1]!]))(group.filter((x) => SAME.has(x)));
/** So many hours that a Head of No has said no to are one patience, and so many emails that nobody up there reads. */
const DESK = 40, PAGE = 10;
export const sentBack = (f: Pick<Fight, "nos">): number => Math.ceil((f.nos ?? 0) / DESK);
/** Who up there reads emails, and makes hours of them. */
const READERS: ReadonlySet<string> = new Set(["lawyer", "night"]);
/** Whoever says no does it in the morning, or as they are set down: it holds on the day it is said. */
const refuses = (h: Hands, n: number): void => void (first(h) && h.make("shrug", n));
/** What The One-Thing Man does, one thing a day and then from the first again, in a word, a sign and its number.
 * NO is meant for whoever hands over the most that day: none of it counts (rules.ts `pastNo`). A no to the first 1,000 hours was half a good first day and nothing at all on the second; and a no to whoever is highest in his row
 * was harmless as soon as somebody was put there who hands nothing over and has the others work (six players on Hard, all of whom had won every fight with one person, 30 December 2026). The answer to it is two or three
 * who hand over about as much as one another.
 * The enormous hit is as large as what is left of his weeks: a hundred that stood there for three days could not be worked on, for nobody keeps a card until then (played by hand). It is on the second day: on the fourth and
 * on the third it never came, for whoever knows the game was through with him by then. No shrug helps against it: a Morning Person whom somebody has work again
 * shrugged off 165 in an evening, and the only answer is to fill his weeks. The mail is not on the first: with the Lawyer there it cost 30 before anybody could do anything about it.
 * They are three, so that the three days on his board are all of him: a fourth (everybody up there works three times) came in none of eight fights, and pushed the second no to the fifth day.
 * `hard`: the same on Hard. */
export const THINGS = [
  { word: "NO", sign: "person", n: 0, hard: 0 }, { word: "YOU", sign: "health", n: 220, hard: 180 }, { word: "MAIL", sign: "email", n: 90, hard: 90 },
] as const;
type Thing = { readonly word: (typeof THINGS)[number]["word"]; readonly sign: (typeof THINGS)[number]["sign"]; readonly n: number };
/** So many hours are free again in the week of The Man Who Came Back for each name. His first week is short: with 6,500 hours in it he was let go only when nobody was left to sign, and came back in none of 24 fights (30 December 2026). */
export const LETTER = 150;
/** What one of his things comes to, as he is now: of the last one, an hour for every so many that are free in all of his weeks. */
export const sizeOf = (x: Thing, m: Pick<Man, "free" | "more" | "week">): number => (x.word === "YOU" ? Math.ceil((m.free + m.more * m.week) / x.n) : x.n);
/** What he does today, or in so many days: with a new week he begins from the front again the next day. */
export const thingOn = (f: Pick<Fight, "day" | "rules" | "begun">, on = 0): Thing => (({ word, sign, n, hard }) => ({ word, sign, n: (f.rules["foeHits"] ?? 1) > 1 ? hard : n }))(THINGS[(f.day + on - 1 - (f.begun !== undefined && f.day + on > f.begun ? f.begun : 0)) % THINGS.length]!);

/** Somebody's number for one step, as people.ts `numberOf` has it. */
const numberFor = (m: Man, side: 0 | 1): number => ((x) => (side === 0 ? (x.yours ?? x.n) : x.n))(ACT4_PEOPLE[m.who]!);

export const ACT4_JOBS: Readonly<Record<DoesInAct4, Job>> = {
  assists: {
    hands: true, run: (h) => h.handEach(h.n * h.k),
    // They double. While everybody up there got one more of them they were "a nuisance, never frightening": twelve of them, 24 patience, the worst of a whole act (a player at a desk, 2026-12-30).
    morning: (h) => h.gains(h.m, h.many),
    says: ({ n, hand, side }) => `Each of them ${hand.toLowerCase()} ${hours(n)}. Every morning each of them has a new Assistant.${side === 1 ? ` While ${FOLLOW} or more of them stand there they follow whoever is highest in your row around, and that one does nothing in the evening.` : ""}`,
    brief: ({ n }) => `${hours(n)} each. Every morning each of them has a new Assistant.`,
    notes: (_f, m) => [2 * (m.many ?? 1) > MANY ? `Tomorrow there are ${MANY} of them. There is room for no more on one place.` : `Tomorrow there are ${2 * (m.many ?? 1)} of them.`],
    signs: ({ n }) => [g("hours"), t(n), o("each")],
  },
  // Up there to one another; in his row to everybody else who sits in it, or it is six emails a day that nobody reads (counted 30 December 2026: worth nothing there).
  replies: {
    run: (h) => h.make("emails", h.many * (h.side === 1 ? h.many - 1 : h.row.length - 1) * h.n * h.k),
    says: ({ n, side }) => `Each of them writes ${n === 1 ? "an email" : `${n} emails`} to ${side === 1 ? "each of the others" : "everybody else in your row"}.`,
    brief: ({ n }) => `Each of them writes ${n === 1 ? "an email" : `${n} emails`} to everybody else in your row.`,
    signs: ({ n, side }) => [g("email"), t(n), o(side === 1 ? "to each other" : "to everybody")],
    now: (f, m, side) => [g("email"), t(`+${(m.many ?? 1) * ((side === 1 ? (m.many ?? 1) : f.crew.length) - 1) * m.step}`)],
    notes: (f, m, side) => ((many, rest) => [side === 0 ? `${many} of them and ${rest} others: ${many * rest * m.step} emails.` : many < 2 ? "Alone there is nobody to write to." : `${many} of them: ${many * (many - 1) * m.step} emails. With one fewer it is ${(many - 1) * (many - 2) * m.step}.`])(m.many ?? 1, f.crew.length - 1),
  },
  // An Assistant who leaves is not replaced, or every hit on a crowd would make it larger.
  recruits: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    leaves: (h, gone) => void (gone.who !== ASSISTANT && h.brings(ASSISTANT, NEW * h.k)),
    says: ({ n, k, hand, side }) => `${hand} ${hours(n)}. For everybody who ${side === 1 ? "signs" : "goes home"} she has ${NEW * k} new Assistants.`,
    brief: ({ n, k }) => `${hours(n)}. For everybody who goes home she has ${NEW * k} new Assistants.`,
    signs: ({ n, k }) => [g("hours"), t(n), o("+"), g("person"), t(NEW * k)],
  },
  copies: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    morning(h) {
      if (h.side === 1) return ((best) => best !== null && h.comes(best.who, Math.max(1, best.step - 1), true))(h.highest(0));
      const q = h.row[h.row.indexOf(h.m) - 1];
      if (q !== undefined && q.top !== true && q.who !== "doug") h.gains(q, h.k);
    },
    says: ({ n, k, hand, side }) => `${hand} ${hours(n)}. ${side === 1 ? "Every morning he makes a copy of whoever is highest in your row, a step lower, and the copy works up there." : `Every morning there ${k > 1 ? `are ${k} more` : "is one more"} of whoever sits before him.`}`,
    brief: ({ n, k }) => `${hours(n)}. Every morning ${k > 1 ? `${k} more` : "one more"} of whoever sits before him, on the same seat.`,
    signs: ({ n, k, side }) => [g("hours"), t(n), o("+"), ...(side === 1 ? [o("your"), g("step")] : [g("before"), t(`+${k}`)])],
  },
  // What happens when his week is full is rules.ts `names`.
  saysno: {
    // As high every morning: one that grew was ahead of his row for four days, and nothing anybody did counted (30 December 2026, 31 of 38 fights lost by whoever knows the game).
    // What he has said no to comes back: "I only pressed END TURN until it was enough" (a player on Hard, 30 December 2026).
    hands: true, clock: true, run: (h) => (h.side === 1 && h.hurts(sentBack(h.f)), refuses(h, h.n * h.k)), dawn: (h) => refuses(h, h.n * h.k),
    says: ({ n, side }) => `Every morning he says no to the first ${n} hours ${side === 1 ? `you hand over that day. What he has said no to is on your desk again in the evening: a patience for every ${DESK} hours of it, and no shrug helps` : "of theirs, and does nothing else"}.`,
    brief: ({ n }) => `Says no to the first ${n} hours of theirs every day.`,
    signs: ({ n }) => [g("shrug"), t(n), o("a day")],
    now: (_f, m, side) => [g("shrug"), t(numberFor(m, side) * m.step)],
    notes: (f, _m, side) => (side === 1 && (f.nos ?? 0) > 0 ? [`So far today he has said no to ${hours(f.nos!)}: ${sentBack(f)} of your patience tonight.`] : []),
  },
  mails: {
    hands: true, once: true,
    run(h) {
      if (!first(h)) return;
      h.make("emails", h.n * h.k);
      if (h.side === 1 && !h.row.some((q) => q !== h.m && READERS.has(q.who) && !q.full && !q.asleep)) h.hurts(Math.ceil((h.n * h.k) / PAGE));
    },
    says: ({ n, side }) => `Writes ${n} emails, to everybody: ${ONCE} he works.${side === 1 ? ` If nobody up there lives on emails, you read them: ${Math.ceil(n / PAGE)} patience, and no shrug helps.` : ""}`,
    brief: ({ n }) => `Writes ${n} emails, once a day.`,
    signs: ({ n }) => [g("email"), t(n), o("a day")],
    now: (f, m, side) => (m.did === f.day ? [] : [g("email"), t(`+${numberFor(m, side) * m.step}`)]),
  },
  counts: {
    hands: true,
    run(h) {
      const left = countOf(h.m, h.side);
      h.m.count = left > 1 ? left - 1 : FROM;
      if (left < 2) h.hand(h.n * h.k);
    },
    says: ({ n, hand }) => `Counts down each time he works: three, two, one. At one he ${hand.toLowerCase()} ${hours(n)}, all at once, and begins again.`,
    brief: ({ n }) => `Counts down each time he works: three, two, one. At one, ${hours(n)}.`,
    signs: ({ n }) => [o("3 2 1 ›"), g("hours"), t(n)],
    now: (_f, m, side) => ((left) => (left > 1 ? [o(left === 3 ? "three" : "two")] : []))(countOf(m, side)),
    notes: (_f, m, side) => ((left) => [left > 1 ? `${left === 3 ? "Three" : "Two"}. ${left === 3 ? "The time after next" : "Next time"} it comes: ${hours(numberFor(m, side) * m.step)}.` : `One. Now it comes: ${hours(numberFor(m, side) * m.step)}.`])(countOf(m, side)),
  },
  // They have never met. Once they have, neither does it again, wherever they stand then.
  same: {
    hands: true, once: true,
    run(h) {
      introduces(h.row);
      if (h.m.met !== true && first(h)) h.hand(h.n * h.k);
    },
    says: ({ n, hand, side }) => `${hand} ${hours(n)}, ${ONCE} they work. The other Department does exactly the same, and they have never met. If they ever ${side === 1 ? "stand" : "sit"} side by side, both stop for good${side === 1 ? ", and do nothing for you either" : ""}.`,
    brief: ({ n }) => `${hours(n)}, once a day. Beside the other Department both stop for good.`,
    signs: ({ n }) => [g("hours"), t(n), o("a day")],
    notes: (_f, m) => (m.met === true ? ["They have met, and do nothing any more."] : []),
    aside: (f, m, side) => ((row) => (m.met === true || besideSame(row, m) ? (row.findIndex((q) => SAME.has(q.who)) === row.indexOf(m) ? "You do this too?" : "We do this.") : null))(rowOf(f, side)),
  },
  onething: {
    hands: true, clock: true, first: true,
    dawn: ({ f }) => void (thingOn(f).word === "NO" && (f.no = f.day)),
    // One great evening filled both of his weeks, and nobody ever saw what the second was (a player at a desk, 2026-12-30: 11,879 hours, day 3).
    renews: ({ f }) => void ((f.no = f.day), (f.heaps = {})),
    run(h) {
      if (!first(h)) return;
      const x = thingOn(h.f), { sign } = x, n = sizeOf(x, h.m);
      if (sign === "email") h.make("emails", n);
      else if (sign === "health") h.hurts(n);
    },
    says: () => `Goes first. Does one thing a day, and nothing else that day. You see today's, tomorrow's and the one after that. When his first week is full the second begins the same moment, and he begins from the front: with a NO to whatever is handed over from then on, and all of the next day. What he had for today still comes.`,
    brief: () => "Does one thing a day.",
    signs: () => [o("one thing a day")],
    now: (f, m, side) => ((x) => (side === 0 ? [] : x.word === "NO" ? [o("NO")] : [g(x.sign), t(x.sign === "health" ? `−${sizeOf(x, m)}` : `+${x.n.toLocaleString("en-US")}`)]))(thingOn(f)),
    notes: (f, m) => ["Today", "Tomorrow", "In two days"].map((when, i) => `${when}: ${((x) => ({ NO: "no to whoever in your row hands over the most that day. None of that one's hours count, and everybody else's do", MAIL: `${x.n} emails`, YOU: `${sizeOf(x, m)} of your patience, and no shrug helps: one for every ${x.n} hours that are free in his weeks` })[x.word])(thingOn(f, i))}.`),
  },
  returns: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    // "Read it three times": one long sentence had it all (a player on Hard, 2026-12-30).
    says: ({ n, hand }) => `${hand} ${hours(n)}. Once his week is full he is let go. That evening everybody left up there signs a letter, and he is back at once, with ${LETTER} free hours for each name. The first time yours sign too, and whoever has gone home comes back with him. Your hours go to him last, if you do not press him.`,
    brief: ({ n }) => `${hours(n)}.`,
    signs: ({ n }) => [g("hours"), t(n)],
  },
};

export const ACT4_PEOPLE: Readonly<Record<string, Person>> = {
  assistant: { name: "Assistant", rung: "white", at: "Holding the door for another assistant.", job: "Holds the rake for whoever is raking", week: 2, does: "assists", n: 1, several: 3 },
  working: { name: "Working Group", rung: "white", at: "Writing down who is in the working group.", job: "Meets about the hedge", week: 6, does: "replies", n: 1, several: 3 },
  recruiter: { name: "Recruiter", rung: "executive", at: "Hiring whoever comes out of the elevator.", job: "Has found somebody for the other half of the lawn", week: 44, does: "recruits", n: 4 },
  copyowner: { name: "Copy Shop Owner", rung: "executive", at: "Making one more, to be safe.", job: "Mows it twice", week: 44, does: "copies", n: 4 },
  headofno: { name: "Head of No", rung: "executive", at: "Saying no to somebody who only said good morning.", job: "Tells the weeds no", week: 44, does: "saysno", n: 100, yours: 8 },
  newsletter: { name: "Newsletter Editor", rung: "white", at: "Sending the third one of this morning.", job: "Writes to everybody about the lawn", week: 18, does: "mails", n: 60, yours: 40 },
  rocket: { name: "Rocket Scientist", rung: "white", at: "At three.", job: "Does nothing for three days, and then there is no hedge", week: 24, does: "counts", n: 35, yours: 80 },
  department: { name: "The Department", rung: "white", at: "Doing it from the left.", job: "Mows from the left", week: 26, does: "same", n: 17, yours: 45 },
  otherdept: { name: "The Other Department", rung: "white", at: "Doing it from the right.", job: "Mows from the right", week: 26, does: "same", n: 17, yours: 45 },
  onething: { name: "The One-Thing Man", rung: "owner", at: "Doing one thing.", job: "Does the edge. Only the edge.", week: 1, does: "onething", n: 1 },
  cameback: { name: "The Man Who Came Back", rung: "owner", at: "Carrying his box of things in again.", job: "Leaves on Fridays, and mows on Tuesdays", week: 1, does: "returns", n: 7, odd: "returns" },
};

type Lay = Pick<Building, "who" | "top"> & Partial<Omit<Building, "act" | "rank" | "who" | "top">>;
const of = (rank: Building["rank"], weeks: readonly number[]) => (lay: Lay): Building => ({ act: 4, rank, weeks, first: 3, least: 5, ...lay });
const office = of("fight", [3.9, 7.2]), flat = of("hard", [4.4, 7.5]), last = of("boss", [3.6, 6.9, 12.6]);

// Nobody meets the same boss twice on one way (`met` in content/cities.ts), so a room whose boss another room of its place has too is drawn for only one of them: each has its own here.
export const ACT4_BUILDINGS: Readonly<Record<string, Building>> = {
  openhouse: office({ city: "openrange", soft: true, who: [["assistant x6", "recruiter", "banker"], ["working x4", "morning*2"]], top: ["night", 2, 2000] }),
  theletter: office({ city: "openrange", soft: true, who: [["working x5", "lawyer", "intern*2"], ["assistant x3", "hand*2"]], top: ["recruiter", 2, 1800] }),
  copyshop: office({ city: "openrange", who: [["assistant x6", "consultant", "intern*2"], ["hustles", "partner"]], top: ["copyowner", 2, 2400] }),
  twelvedays: office({ city: "openrange", who: [["runclub", "assistant x4", "poster"], ["recruiter", "growth"]], top: ["brand", 2, 2400] }),
  // Whoever is called works: the Networkers call, and the Chief of Staff has somebody work for each call.
  rollcall: office({ city: "openrange", who: [["consultant", "assistant x5", "intern"], ["working x3", "recruiter"]], top: ["chief", 2, 2300] }),
  everyroom: flat({ city: "openrange", who: [["assistant x7", "recovery", "morning*2"], ["working x6", "recruiter", "poster*2"]], top: ["vest", 2, 3000] }),
  // The house of before, with its twelve founders, in this city and as an apartment.
  nightlight: flat({ city: "openrange", who: [["assistant x6", "consultant", "intern*2"], ["growth", "hustles"]], top: ["twelve", 1, 1000], first: 2 }),
  // No Copy Shop Owner here since he copies the best one of the other row (31 December 2026): beside The Man Who Came Back the copy of a Chief of Staff had him work four times, and he beat whoever knows the game in 7 of 13 runs.
  lobby: last({ city: "openrange", who: [["assistant x6", "lawyer", "intern*2"], ["working x4", "banker*2", "poster"], ["recruiter", "efficiency"]], top: ["cameback", 2, 1500] }),
  // Grand Total. The two Departments stand at the two ends from the first morning, with one person between them: when the second came a day later, the first had signed, and in 4 of 5 fights nobody had anything to bring together (30 December 2026).
  launchpad: office({ city: "grandtotal", soft: true, who: [["rocket", "banker", "intern*2"], ["morning*2", "lawyer"]], top: ["night", 2, 2100] }),
  weatherroom: office({ city: "grandtotal", soft: true, who: [["newsletter", "morning*2", "intern*2"], ["lawyer", "hand*2"]], top: ["efficiency", 2, 2200] }),
  graveyard: office({ city: "grandtotal", who: [["newsletter", "poster", "intern*2"], ["lawyer", "banker*2"]], top: ["headofno", 2, 1800] }),
  twodoors: office({ city: "grandtotal", who: [["department", "banker*2", "otherdept"], ["recovery*2", "intern*2"]], top: ["vest", 2, 2200] }),
  // And here each call has somebody count down once more.
  powerplant: office({ city: "grandtotal", who: [["newsletter", "intern*2", "morning*2"], ["consultant", "rocket"]], top: ["chief", 2, 2200] }),
  finishedgame: flat({ city: "grandtotal", who: [["department", "newsletter", "otherdept"], ["hand*2", "morning*2"]], top: ["headofno", 2, 2300] }),
  keepposted: flat({ city: "grandtotal", who: [["newsletter", "morning*2", "poster"], ["banker*2", "recovery*2"]], top: ["investor", 1, 5500] }),
  // Whoever costs him what no shrug helps against comes after the second evening here, on which The One-Thing Man takes 51 of that kind himself: on one evening they were the end of 7 of 13 runs of whoever knows the game (31 December 2026).
  hundredzeros: last({ city: "grandtotal", who: [["department", "morning*2", "otherdept"], ["rocket", "lawyer", "banker*2"], ["headofno", "newsletter", "intern*2"]], top: ["onething", 2, 2800], hardWeek: 3200, again: 1, brings: [["lawyer", "rocket"]] }),
};
