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
/** Whether it is their first time today: whoever does one thing enormously does it once a day. */
const first = ({ f, m }: Pick<Hands, "f" | "m">): boolean => m.did !== f.day && ((m.did = f.day), true);
const ONCE = "once a day, however often";
/** From how many a Rocket Scientist counts down. */
const FROM = 3;
/** Whether the two Departments stand side by side: then they have found out. */
const besideSame = (row: readonly Man[], m: Man): boolean => [row[row.indexOf(m) - 1], row[row.indexOf(m) + 1]].some((q) => q !== undefined && q.who !== m.who && SAME.has(q.who));
const SAME: ReadonlySet<string> = new Set(["department", "otherdept"]);
const rowOf = (f: Fight, side: 0 | 1): readonly Man[] => (side === 0 ? f.crew : f.room);
/** Whoever says no does it in the morning, or as they are set down: it holds on the day it is said. */
const refuses = (h: Hands, n: number): void => void (first(h) && h.make("shrug", n));
/** What The One-Thing Man does, one thing a day and then from the first again, in a word, a sign and its number. The enormous hit is on the fourth, when one has seen it for three days, and it is as large as what is
 * left of his weeks: a hundred that stood there for three days could not be worked on, for nobody keeps a card until then (played by hand, 30 December 2026). */
export const THINGS = [
  { word: "MAIL", sign: "email", n: 90 }, { word: "NO", sign: "shrug", n: 1000 }, { word: "AGAIN", sign: "work-again", n: 3 }, { word: "YOU", sign: "health", n: 150 },
] as const;
/** What one of his things comes to, as he is now: of the last one, an hour for every so many that are free in all of his weeks. */
export const sizeOf = (x: (typeof THINGS)[number], m: Pick<Man, "free" | "more" | "week">): number => (x.word === "YOU" ? Math.ceil((m.free + m.more * m.week) / x.n) : x.n);
export const thingOn = (day: number): (typeof THINGS)[number] => THINGS[(day - 1) % THINGS.length]!;

/** Somebody's number for one step, as people.ts `numberOf` has it. */
const numberFor = (m: Man, side: 0 | 1): number => ((x) => (side === 0 ? (x.yours ?? x.n) : x.n))(ACT4_PEOPLE[m.who]!);

export const ACT4_JOBS: Readonly<Record<DoesInAct4, Job>> = {
  assists: {
    hands: true, run: (h) => h.handEach(h.n * h.k),
    morning: (h) => h.gains(h.m, h.row.filter((q) => q !== h.m && !q.full).length),
    says: ({ n, hand, side }) => `Each of them ${hand.toLowerCase()} ${hours(n)}. Every morning everybody ${side === 1 ? "up there" : "in your row"} gets one more of them.`,
    brief: ({ n }) => `${hours(n)} each. Every morning everybody in your row gets one more of them.`,
    signs: ({ n }) => [g("hours"), t(n), o("each")],
  },
  replies: {
    run: (h) => h.make("emails", h.many * (h.many - 1) * h.n * h.k),
    says: ({ n }) => `Each of them writes ${n === 1 ? "an email" : `${n} emails`} to each of the others.`,
    brief: ({ n }) => `Each of them writes ${n === 1 ? "an email" : `${n} emails`} to each of the others.`,
    signs: ({ n }) => [g("email"), t(n), o("to each other")],
    now: (_f, m) => ((many) => [g("email"), t(`+${many * (many - 1) * m.step}`)])(m.many ?? 1),
    notes: (_f, m) => ((many) => [many < 2 ? "Alone there is nobody to write to." : `${many} of them: ${many * (many - 1) * m.step} emails. With one fewer it is ${(many - 1) * (many - 2) * m.step}.`])(m.many ?? 1),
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
      const q = h.row[h.row.indexOf(h.m) - 1];
      if (q !== undefined && q.top !== true && q.who !== "doug") h.gains(q, h.k);
    },
    says: ({ n, k, hand, side }) => `${hand} ${hours(n)}. Every morning there ${k > 1 ? `are ${k} more` : "is one more"} of whoever ${side === 1 ? "stands" : "sits"} before him.`,
    brief: ({ n, k }) => `${hours(n)}. Every morning ${k > 1 ? `${k} more` : "one more"} of whoever sits before him, on the same seat.`,
    signs: ({ n, k }) => [g("hours"), t(n), o("+"), g("before"), t(`+${k}`)],
  },
  // What happens when his week is full is rules.ts `names`.
  saysno: {
    // As high every morning: one that grew was ahead of his row for four days, and nothing anybody did counted (30 December 2026, 31 of 38 fights lost by whoever knows the game).
    hands: true, clock: true, run: (h) => refuses(h, h.n * h.k), dawn: (h) => refuses(h, h.n * h.k),
    says: ({ n, side }) => `Every morning he says no to the first ${n} hours ${side === 1 ? "you hand over that day" : "of theirs"}, and does nothing else.`,
    brief: ({ n }) => `Says no to the first ${n} hours of theirs every day.`,
    signs: ({ n }) => [g("shrug"), t(n), o("a day")],
    now: (_f, m, side) => [g("shrug"), t(numberFor(m, side) * m.step)],
  },
  mails: {
    hands: true, run: (h) => void (first(h) && h.make("emails", h.n * h.k)),
    says: ({ n }) => `Writes ${n} emails, to everybody: ${ONCE} he works.`,
    brief: ({ n }) => `Writes ${n} emails, once a day.`,
    signs: ({ n }) => [g("email"), t(n), o("a day")],
    now: (f, m, side) => (m.did === f.day ? [] : [g("email"), t(`+${numberFor(m, side) * m.step}`)]),
  },
  counts: {
    hands: true,
    run(h) {
      const left = h.m.count ?? FROM;
      h.m.count = left > 1 ? left - 1 : FROM;
      if (left < 2) h.hand(h.n * h.k);
    },
    says: ({ n, hand }) => `Counts down each time he works: three, two, one. At one he ${hand.toLowerCase()} ${hours(n)}, all at once, and begins again.`,
    brief: ({ n }) => `Counts down each time he works: three, two, one. At one, ${hours(n)}.`,
    signs: ({ n }) => [o("3 2 1 ›"), g("hours"), t(n)],
    now: (_f, m) => ((left) => (left > 1 ? [o(left === 3 ? "three" : "two")] : []))(m.count ?? FROM),
    notes: (_f, m, side) => ((left) => [left > 1 ? `${left === 3 ? "Three" : "Two"}. ${left === 3 ? "The time after next" : "Next time"} it comes: ${hours(numberFor(m, side) * m.step)}.` : `One. Now it comes: ${hours(numberFor(m, side) * m.step)}.`])(m.count ?? FROM),
  },
  // They have never met. Once they have, neither does it again, wherever they stand then.
  same: {
    hands: true,
    run(h) {
      if (besideSame(h.row, h.m)) for (const q of h.row) if (SAME.has(q.who)) q.met = true;
      if (h.m.met !== true && first(h)) h.hand(h.n * h.k);
    },
    says: ({ n, hand, side }) => `${hand} ${hours(n)}, ${ONCE} they work. The other Department does exactly the same, and they have never met. If they ever ${side === 1 ? "stand" : "sit"} side by side, both stop for good.`,
    brief: ({ n }) => `${hours(n)}, once a day. Beside the other Department both stop for good.`,
    signs: ({ n }) => [g("hours"), t(n), o("a day")],
    aside: (f, m, side) => ((row) => (m.met === true || besideSame(row, m) ? (row.findIndex((q) => SAME.has(q.who)) === row.indexOf(m) ? "You do this too?" : "We do this.") : null))(rowOf(f, side)),
  },
  onething: {
    hands: true, clock: true, first: true,
    dawn: (h) => ((x) => void (x.sign === "shrug" && refuses(h, x.n)))(thingOn(h.f.day)),
    run(h) {
      if (!first(h)) return;
      const x = thingOn(h.f.day), { sign } = x, n = sizeOf(x, h.m);
      if (sign === "email") h.make("emails", n);
      else if (sign === "work-again") h.everyone(n - 1);
      else if (sign === "health") h.hand(n);
    },
    says: () => "Goes first. Does one thing a day, and nothing else that day. You see today's, tomorrow's and the one after that.",
    brief: () => "Does one thing a day.",
    signs: () => [o("one thing a day")],
    now: (f, m) => ((x) => [g(x.sign), t(x.sign === "health" ? `−${sizeOf(x, m)}` : x.sign === "work-again" ? `×${x.n}` : `+${x.n.toLocaleString("en-US")}`)])(thingOn(f.day)),
    notes: (f, m) => ["Today", "Tomorrow", "In two days"].map((when, i) => `${when}: ${((x) => ({ NO: `no to the first ${x.n.toLocaleString("en-US")} hours you hand over that day`, MAIL: `${x.n} emails`, AGAIN: "everybody up there works three times", YOU: `${hours(sizeOf(x, m))} for you, one for every ${x.n} that are free in his weeks` })[x.word])(thingOn(f.day + i))}.`),
  },
  returns: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    says: ({ n, hand }) => `${hand} ${hours(n)}. When his week is full he is let go, and everybody who is left, upstairs too, signs a letter: then he is back in the morning. He is the last in line, if you do not press him.`,
    brief: ({ n }) => `${hours(n)}.`,
    signs: ({ n }) => [g("hours"), t(n)],
  },
};

export const ACT4_PEOPLE: Readonly<Record<string, Person>> = {
  assistant: { name: "Assistant", rung: "white", at: "Holding the door for another assistant.", job: "Holds the rake for whoever is raking", week: 3, does: "assists", n: 1, several: 3 },
  working: { name: "Working Group", rung: "white", at: "Writing down who is in the working group.", job: "Meets about the hedge", week: 6, does: "replies", n: 1, several: 3 },
  recruiter: { name: "Recruiter", rung: "executive", at: "Hiring whoever comes out of the elevator.", job: "Has found somebody for the other half of the lawn", week: 44, does: "recruits", n: 4 },
  copyowner: { name: "Copy Shop Owner", rung: "executive", at: "Making one more, to be safe.", job: "Mows it twice", week: 44, does: "copies", n: 4 },
  headofno: { name: "Head of No", rung: "executive", at: "Saying no to somebody who only said good morning.", job: "Tells the weeds no", week: 44, does: "saysno", n: 100, yours: 40 },
  newsletter: { name: "Newsletter Editor", rung: "white", at: "Sending the third one of this morning.", job: "Writes to everybody about the lawn", week: 18, does: "mails", n: 60, yours: 40 },
  rocket: { name: "Rocket Scientist", rung: "white", at: "At three.", job: "Does nothing for three days, and then there is no hedge", week: 24, does: "counts", n: 90, yours: 120 },
  department: { name: "The Department", rung: "white", at: "Doing it from the left.", job: "Mows from the left", week: 26, does: "same", n: 17, yours: 45 },
  otherdept: { name: "The Other Department", rung: "white", at: "Doing it from the right.", job: "Mows from the right", week: 26, does: "same", n: 17, yours: 45 },
  onething: { name: "The One-Thing Man", rung: "owner", at: "Doing one thing.", job: "Does the edge. Only the edge.", week: 1, does: "onething", n: 1 },
  cameback: { name: "The Man Who Came Back", rung: "owner", at: "Carrying his box of things in again.", job: "Leaves on Fridays, and mows on Tuesdays", week: 1, does: "returns", n: 5, odd: "returns" },
};

type Lay = Pick<Building, "who" | "top"> & Partial<Omit<Building, "act" | "rank" | "who" | "top">>;
const of = (rank: Building["rank"], weeks: readonly number[]) => (lay: Lay): Building => ({ act: 4, rank, weeks, first: 3, least: 5, ...lay });
const office = of("fight", [3.9, 7.2]), flat = of("hard", [4.4, 7.5]), last = of("boss", [3.6, 6.9, 12.6]);

// Nobody meets the same boss twice on one way (`met` in content/cities.ts), so a room whose boss another room of its place has too is drawn for only one of them: each has its own here.
export const ACT4_BUILDINGS: Readonly<Record<string, Building>> = {
  openhouse: office({ city: "openrange", soft: true, who: [["assistant x3", "banker*2", "lawyer*2"], ["working x4", "morning*2"]], top: ["night", 2, 2000] }),
  theletter: office({ city: "openrange", soft: true, who: [["working x5", "lawyer*2", "intern*2"], ["assistant x4", "hand*2"]], top: ["recruiter", 2, 1800] }),
  copyshop: office({ city: "openrange", who: [["assistant x3", "consultant", "intern*2"], ["hustles", "partner"]], top: ["copyowner", 2, 2400] }),
  twelvedays: office({ city: "openrange", who: [["runclub*2", "assistant x3", "growth"], ["poster", "intern*2"]], top: ["brand", 2, 2400] }),
  // Whoever is called works: the Networkers call, and the Chief of Staff has somebody work for each call.
  rollcall: office({ city: "openrange", who: [["consultant", "assistant x4", "intern*2"], ["working x3", "consultant*2"]], top: ["chief", 2, 2300] }),
  everyroom: flat({ city: "openrange", who: [["assistant x5", "recovery*2", "morning*2"], ["working x6", "lawyer*2", "poster*2"]], top: ["vest", 2, 3400] }),
  // The house of before, with its twelve founders, in this city and as an apartment.
  nightlight: flat({ city: "openrange", who: [["assistant x3", "consultant", "intern*2"], ["growth", "hustles"]], top: ["twelve", 1, 1000], first: 2 }),
  lobby: last({ city: "openrange", who: [["assistant x3", "banker*2", "intern*2"], ["working x5", "lawyer*2", "poster"], ["recruiter", "copyowner"]], top: ["cameback", 2, 6500] }),
  // Grand Total. The two Departments come in at the two ends.
  launchpad: office({ city: "grandtotal", soft: true, who: [["rocket", "intern*2", "banker*2"], ["morning*2", "lawyer*2"]], top: ["night", 2, 2100] }),
  weatherroom: office({ city: "grandtotal", soft: true, who: [["newsletter", "morning*2", "intern*2"], ["lawyer*2", "hand*2"]], top: ["efficiency", 2, 2200] }),
  graveyard: office({ city: "grandtotal", who: [["lawyer*2", "newsletter", "partner"], ["rocket", "poster"]], top: ["headofno", 2, 1800] }),
  twodoors: office({ city: "grandtotal", who: [["department", "recovery*2", "intern*2"], ["banker*2", "otherdept"]], top: ["vest", 2, 2200] }),
  // And here each call has somebody count down once more.
  powerplant: office({ city: "grandtotal", who: [["rocket", "intern*2", "morning*2"], ["consultant", "newsletter"]], top: ["chief", 2, 2200] }),
  finishedgame: flat({ city: "grandtotal", who: [["department", "lawyer*2", "morning*2"], ["newsletter", "hand*2", "otherdept"]], top: ["headofno", 2, 2300] }),
  keepposted: flat({ city: "grandtotal", who: [["banker*2", "morning*2", "lawyer*2"], ["newsletter", "recovery*2"]], top: ["investor", 1, 5500] }),
  hundredzeros: last({ city: "grandtotal", who: [["newsletter", "morning*2", "intern*2"], ["lawyer", "department", "banker*2"], ["rocket", "otherdept", "headofno"]], top: ["onething", 2, 5800], again: 1 }),
};
