// The strivers (the owner's word, 2026-12-27): who they are, the one job each of them has, and the buildings they are in.
// A job is the same on both sides, and only whom it hits changes. The rules that read this are rules.ts; the figures are drawn
// by these names (client/figure/drawn).

import type { Group } from "../../../packages/run/src/index.ts";
import { ACT2_BUILDINGS, ACT2_PEOPLE, type DoesInAct2 } from "./act2.ts";
import { ACT3_BUILDINGS, ACT3_PEOPLE, type DoesInAct3 } from "./act3.ts";
import { ACT4_BUILDINGS, ACT4_PEOPLE, type DoesInAct4 } from "./act4.ts";
import { ACT4B_BOSS_SAYS, ACT4B_BUILDINGS, ACT4B_PEOPLE, type DoesInAct4B } from "./act4b.ts";
import { HERO, RIVAL, NY } from "../content/who.ts";

/** The owner's three words, 2026-12-27: "Rarity is white collar / executive / owner". */
export type Rung = "white" | "executive" | "owner";
/** What somebody does each time they work; rules.ts `work` has each of these once, and jobs.ts those of acts 2 and 3. */
export type Does =
  | "strike" | "emails" | "calls" | "shrug" | "push" | "perEmail" | "perCall" | "perShrug" | "perHead" | "perDay" | "emailsPerCall" | "callsToEmails"
  | "again" | "again2" | "callsToWork" | "interns" | "cans" | "lift" | "rent" | "debt" | "poach" | "crunch" | "next" | DoesInAct2 | DoesInAct3 | DoesInAct4 | DoesInAct4B;
/**
 * What is odd about an owner. `rises`: a step up every morning. `opens`: there are two of him, and more every third day, and all have to
 * be full on the same day. `fails`: he starts again with his next week, a step higher and with two new people, and does the same when his money is gone. `lends`: a gift on the first day, and he wants it back.
 */
export type Odd = "rises" | "opens" | "fails" | "lends" | "returns";
export type Person = {
  readonly name: string; readonly rung: Rung;
  /** What they are at as he walks in, and what they do on his lawn in the end. */
  readonly at: string; readonly job: string;
  /** The hours in their week, before the building makes them more. */
  readonly week: number;
  readonly does: Does; readonly n: number; readonly odd?: Odd;
  /** The seats they take in his row, where it is not what their rung takes (joins.ts). */
  readonly seats?: number;
  /** An owner who can be hired, as Bryce can, for two seats (the owner, 2026-12-30: "the ability to hire bosses"). */
  readonly hired?: true;
  /** They come in numbers: several on one place, and in his row on one seat, whoever joins them later too. So many of them come with one card. */
  readonly several?: number;
  /** Their number for one step in his row, where it is another one than in the room. */
  readonly yours?: number;
};
/** Their number for one step, on either side. */
export const numberOf = (who: string, side: 0 | 1): number => ((x) => (side === 0 ? (x.yours ?? x.n) : x.n))(PEOPLE[who]!);
/** In his row: how many cans the Serial Founder has when he starts again, and with how many free hours at the most somebody signs for the Philanthropist, for each step. */
export const AGAIN = 2, GIVES = 60;
/**
 * For how many days the Serial Founder has money (`MONEY_LASTS`): then he closes though his week is not full, half of it is free again and he starts something new. Until 30 December
 * 2026 his week got longer every morning instead, and nobody saw a reason for it.
 * The day a gift is wanted back; every so many days another one opens; and what a boss who hands over nothing by himself hands over for each step when he is alone. */
export const DUE = 2, OPENS = 3, ALONE_HANDS = 5, MONEY_LASTS = 3;
/**
 * How much of their one job those higher up do. `before`, `again`: how many before him a Team Lead makes work again, and how often. `calls`: how often a Chief of
 * Staff has somebody work without any call, or everybody else once and one more for each call. `raises`, `works`: how many a Brand Coach raises, and whether
 * they work at once. `cans`: what a Chief Efficiency Officer hands to everybody else.
 */
export type Higher = { readonly before: number; readonly again: number; readonly calls: number | "all"; readonly raises: number; readonly works: boolean; readonly cans: number; /** What each step adds to `again`, `raises` and `cans`. */ readonly adds: number; /** How many hours an owner who goes up a step every morning hands over in his row, where everybody there goes up with him; 0: as he does in the room, and he alone. */ readonly row: number };
/** Where three of his people sit on chairs, in a run that was begun so before 30 December 2026. */
export const HIGHER_TODAY: Higher = { before: 2, again: 1, calls: 1, raises: 1, works: false, cans: 1, adds: 1, row: 0 };
/** The same where his people are cards and whoever is higher up takes two seats (joins.ts): the coordinator, 2026-12-29, "an executive who takes two seats has to be worth two". */
export const HIGHER_THERE: Higher = { before: 2, again: 2, calls: "all", raises: 2, works: true, cans: 2, adds: 1, row: 5 };
/**
 * How often somebody higher up does it on step `k`. Each step adds one: while it added as much again as the first, a Team Lead on step 5 had both before him work ten times, each time for five times as much, and two thirds of
 * the hours of a night of the last act came from whoever had been set off by somebody (30 December 2026).
 */
export const grown = (higher: Higher, what: "again" | "raises" | "cans", k: number): number => higher[what] + (k - 1) * higher.adds;
/** So many emails make one hour more, for whoever works with them. */
export const EMAILS = { every: 3 };
/** And so many shrugs, for whoever works with those: they keep him from being hit besides. */
export const SHRUGS = { every: 2 };
/**
 * What a boss hands over himself for each step, act by act, where his job only helps the others. No more in the last act than in the third (5 until 31 December 2026): whoever reads shrugs it off, and it took from the program what it
 * needs for the last boss, since the rooms there cost by what is done in them.
 */
export const BOSS_HANDS: readonly number[] = [2, 3, 4, 4];

const is = (rung: Rung) => (name: string, week: number, does: Does, n: number, at: string, job: string, odd?: Odd): Person => ({ name, rung, at, job, week, does, n, ...(odd === undefined ? {} : { odd }) });
const white = is("white"), exec = is("executive"), owner = is("owner");

/** Whom one plays, as somebody in his own row. */
export const ME = "doug";

/**
 * The numbers are the toy's but for five, set so that a row round calls, or one round many heads, wins about as often as one round
 * emails (counted 27 December 2026: 67, 28 and 32 of a hundred runs before, 47, 60 and 62 after): emails make a third of an hour each and not a half,
 * a Networker makes 3 calls, a Side Hustler hands over 4 hours for each, a Speaker adds 2 and a Thought Leader hands over 2 for each.
 */
/** What a boss says as he comes down, and as he signs. */
export const BOSS_SAYS: Readonly<Record<string, { readonly comes?: string; readonly signs: string; /** Where another one like him comes: what they are called each, and what the next one says. */ readonly each?: string; readonly next?: string; /** What the Serial Founder says when his money is gone, and when he starts again because his week was full. */ readonly closes?: string; readonly anew?: string; /** What The Man Who Came Back says each time he is back, when nobody has signed for him, and when he sees a day before that nobody would. */ readonly returns?: readonly string[]; readonly nobody?: string; readonly early?: string; /** Who is met in two acts has other words the second time. */ readonly again?: { readonly comes: string; readonly signs: string } }>> = {
  rival: { comes: "Morning, neighbor! Been up since four.", signs: "Honestly? I love this. What's next?" },
  founder: { comes: "I've failed twice. Best years of my life.", closes: "That's the money. I've never felt better.", anew: "New idea. Same chairs.", signs: "Third time. This is the one." },
  carwash: { comes: "Thirteen locations. I open them all myself.", signs: "I'll do your windshield too.", each: "wash", next: "Fourteen locations." },
  retired: { comes: "I'm retired. I'm only helping out until you find somebody.", signs: "Four years of golf. Thank you. Really." },
  angel: { comes: "Sit down. Have you eaten?", signs: "Put me down for all of it." },
  survey: { comes: "Hi! It's only nine hundred questions.", signs: "You're asking me? Nobody ever asks me anything." },
  fund: { comes: "Give it time. It doubles.", signs: "I'm all in." },
  club: { comes: "Have you two met?", signs: "Is there a list? Am I on it?" },
  passive: { comes: "I make money in my sleep.", signs: "I haven't slept in years. What do you need?", again: { comes: "Let me draw you the pyramid. It isn't a pyramid.", signs: "Is there a lawn I could own a part of?" } },
  philanthropist: { comes: "It's for a cause.", signs: "I just want to give something back.", again: { comes: "It's for another cause.", signs: "Put my name on the shed." } },
  ...ACT4B_BOSS_SAYS,
  father: { comes: "So you're the one with the lawn.", signs: "I'll take the early shift." },
  mail: { comes: "pls fix", signs: "thx. on it" },
  admissions: { comes: "We had nine thousand applicants.", signs: "Oh, I got in? I got in!" },
  investor: { signs: "Love this. Keep me busy." },
  onething: { comes: "I do one thing a day. Today it's you.", signs: "Which thing?" },
  cameback: { comes: "They fired me on Friday. It's fine. I've brought my things back.", signs: "Is there a letter I can sign?", returns: ["They all signed. I cried a little.", "I've left the box by the door.", "I didn't even get to the car."], nobody: "Oh. Nobody signed.", early: "Nobody is going to sign, are they?" },
  twelve: { comes: "One of us is always up.", signs: "We'll take turns.", each: "shift", next: "My shift. You can go to bed." },
};
export const PEOPLE: Readonly<Record<string, Person>> = {
  [ME]: white(HERO, 0, "strike", 2, "Standing there.", "Lies in bed"),
  intern: white("Intern", 8, "strike", 3, "Carrying nine coffees.", "Brings you the tenth"),
  // In his row five: with three, ten emails were worth less than a point of patience, and a run round emails had no beginning (players/notes/ways.md, 30 December 2026).
  banker: { ...white("Junior Banker", 13, "emails", 3, "Having dinner at the desk, at eleven at night.", "Does your taxes"), yours: 5 },
  consultant: white("Networker", 13, "calls", 3, "First in line at the gate, on a Monday.", "Puts the chairs in a row"),
  lawyer: white("First-Year Lawyer", 22, "perEmail", 3, "Charging somebody for this minute.", "Reads the terms and conditions"),
  hustles: white("Side Hustler", 20, "perCall", 4, "Driving, selling, typing, eating, and on a call.", "Delivers lunch"),
  morning: white("Morning Person", 22, "shrug", 3, "Filming a glass of water.", "Brings the milk in"),
  recovery: white("Biohacker", 20, "perShrug", 2, "Reading out his sleep score.", "Shakes out the blankets"),
  growth: white("Motivational Speaker", 16, "push", 2, "Drawing a line that goes up.", "Waters the tomatoes"),
  partner: white("Accountability Partner", 12, "again", 1, "Holding a stopwatch for somebody else.", "Mows your lawn"),
  runclub: white("Run Club Captain", 18, "interns", 1, "Running on the spot at a red light.", "Runs the errands"),
  poster: white("Thought Leader", 24, "perHead", 3, "Pressing return after every sentence.", "Writes the thank-you cards"),
  // Good for anybody (the owner, 2026-12-27): he asks for no emails, calls, shrugs or neighbors, and only for time.
  triathlon: white("Triathlete", 20, "perDay", 3, "In the pool, and that is only the first part.", "Brings the groceries, on a bicycle"),
  // The Temp (main, 2026-12-28: "Does what whoever sits after him does"). Under this id the figures stand in for him with their office worker until he is drawn.
  covers: white("Temp", 16, "next", 1, "At somebody else's desk, with somebody else's badge.", "Goes to your meetings as you"),
  hand: white("Note Taker", 14, "callsToEmails", 2, "Her hand was up before you came in.", "Answers the phone"),
  vest: exec("Team Lead", 42, "again2", 1, "Rolling up the sleeping bag under his desk.", "Airs the beds"),
  night: exec("Senior Partner", 50, "emailsPerCall", 4, "Replying to all, at three in the morning.", "Drives the night bus"),
  chief: exec("Chief of Staff", 44, "callsToWork", 1, "On three phones, none of them hers.", "Writes the shift plan"),
  efficiency: exec("Chief Efficiency Officer", 40, "cans", 1, "Drinking lunch.", "Cooks lunch"),
  brand: exec("Brand Coach", 42, "lift", 1, "Photographing a book.", "Dusts the books"),
  rival: owner(RIVAL, 1, "strike", 3, "Mowing.", "Mows the other lawn too", "rises"),
  // These four were bosses only until a player had beaten the two Kings and could not hire him: "I had looked forward to him" (at a desk, 2026-12-30).
  founder: { ...owner("Serial Founder", 1, "strike", 5, "Writing his book about failing.", "Proofreads it", "fails"), hired: true, yours: 10 },
  carwash: { ...owner("King of the Car Washes", 1, "strike", 5, "Opening the thirteenth.", "Washes the bus", "opens"), hired: true, yours: 12 },
  passive: { ...owner("Passive Income Man", 1, "rent", 3, "Explaining it, for the ninth hour.", "Rakes the leaves"), hired: true, yours: 4 },
  philanthropist: { ...owner("Philanthropist", 1, "poach", 7, "Running for a cause. It is printed on the back.", "Does the dishes"), hired: true, yours: 10 },
  father: owner(NY.father, 1, "strike", 4, "Mowing the lawn on the roof of his tower.", "Has the ride-on mower", "rises"),
  mail: owner(NY.mail, 1, "crunch", 5, "Writing \"pls fix\", at three in the morning.", "Fixes it"),
  admissions: owner("The Admissions Lady", 1, "poach", 5, "Behind a very small table.", "Lets everybody in"),
  investor: owner("The Investor", 1, "debt", 15, "Saying \"Love this. Keep me posted.\"", "Says no", "lends"),
  twelve: owner("Twelve Founders", 1, "strike", 5, "Sleeping in turns, so that one is always awake.", "Trim the edges", "opens"),
  ...ACT2_PEOPLE, ...ACT3_PEOPLE, ...ACT4_PEOPLE, ...ACT4B_PEOPLE,
};
/** Those who are called by a name of their own; every other one is "the" somebody in a sentence. */
const OWN_NAMES: ReadonlySet<string> = new Set([HERO, RIVAL, NY.father, NY.mail]);
/** The Twelve Founders are many, and so they work where everybody else works. */
export const worksOf = (id: string): string => (PEOPLE[id]?.name.startsWith("Twelve") === true ? "work" : "works");
export const inSentence = (id: string): string => ((name) => (OWN_NAMES.has(name) || name.startsWith("The ") ? name : `The ${name}`))(PEOPLE[id]?.name ?? "");
/** The same in the middle of a sentence: "the Banker", "Vivian". */
export const amid = (id: string): string => inSentence(id).replace(/^The /, "the ");
/** What it costs him in patience to have somebody along, once as each fight begins: the higher up, the harder to bear (main, 2026-12-28). */
export const bearing = (id: string): number => (PEOPLE[id]?.rung === "white" ? 2 : 4);
export const isOwner = (id: string): boolean => PEOPLE[id]?.rung === "owner";
/** Whether somebody who signed can come along to the next building: everybody but an owner, who has a building of his own, and of those Bryce and whoever is `hired`. */
export const canCome = (id: string): boolean => id !== ME && (!isOwner(id) || id === "rival" || PEOPLE[id]!.hired === true);

// ---------------------------------------------------------------------------
// The buildings.

/** Somebody by name, and on which step they are where it is not the first: "intern*2". */
type Who = string;
export type Building = {
  readonly act: number; readonly rank: Group["rank"]; readonly soft?: boolean;
  /** It stands only in the two cities that act 4 had until The Frontier came, and no other place of the act draws it. */
  readonly past?: true;
  /** The only city it stands in (content/cities.ts); absent: every one of its act. */
  readonly city?: string;
  /** The building whose painting it has, where it has none of its own. */
  readonly like?: string;
  /** Who comes down, in groups, each group in an order the seed draws. */
  readonly who: readonly (readonly Who[])[];
  /** How many times as long the weeks of each group are. */
  readonly weeks: readonly number[];
  /** Whoever sits at the top: full, and the fight is won. The day they come down (1: there from the first; 0: when nobody else is left upstairs), and their week. */
  readonly top: readonly [who: Who, day: number, week: number];
  /** How many are in the room on the first morning, and how many it fills up to, one more each day. */
  readonly first: number; readonly least: number;
  /** Whoever sits at the top mows (main, 2026-12-27: the first fight is with somebody loud, "Bryce's accountability partner with the mower, as the story has it"). */
  readonly mows?: true;
  /** So many more weeks after the first: with each the boss is a step higher and two new people come in, and what was too much for one week counts for the next. */
  readonly again?: number;
  /** The boss's week on Hard before all weeks there are made longer, where it is not the one of `top`: the bosses' numbers for Regular are their own. */
  readonly hardWeek?: number;
  /** Who comes in with each of those weeks, where it is not two by lot: seen ahead, and on Regular the first half of them (rules.ts `comeWith`). */
  readonly brings?: readonly (readonly Who[])[];
};
export const readWho = (who: Who): readonly [id: string, step: number] => (([one]) => ((at) => (at < 0 ? [one!, 1] : [one!.slice(0, at), Number(one!.slice(at + 1))] as const))(one!.indexOf("*")))(who.split(" x"));
/** How many of them stand on that place: "assistant x3". */
export const howMany = (who: Who): number => Number(who.split(" x")[1] ?? 1);
/** Whether they come in numbers. */
export const isSeveral = (id: string): boolean => PEOPLE[id]?.several !== undefined;

type Lay = Pick<Building, "who" | "top"> & Partial<Pick<Building, "weeks" | "first" | "least" | "soft" | "mows" | "again" | "past">>;
const of = (act: number, rank: Group["rank"], usual: Pick<Building, "weeks" | "first" | "least">) => (lay: Lay): Building => ({ act, rank, ...usual, ...lay });

// From act 2 on three are there on the first morning and more come each day; what they are at grows with the days, and not all of it falls on the first (30 December 2026).
const office1 = of(1, "fight", { weeks: [1.4, 1.8], first: 3, least: 4 }), flat1 = of(1, "hard", { weeks: [1.6, 2.1], first: 3, least: 4 }), last1 = of(1, "boss", { weeks: [2.1, 2.9, 4.2], first: 4, least: 5 });
const office4 = of(4, "fight", { weeks: [3.9, 7.2, 7.2], first: 3, least: 5 }), flat4 = of(4, "hard", { weeks: [4.4, 7.5, 7.5], first: 3, least: 5 }), last4 = of(4, "boss", { weeks: [3.6, 6.9, 12.6], first: 3, least: 5 });

export const BUILDINGS: Readonly<Record<string, Building>> = {
  // Act 1, Bryce's Saturday.
  lawn: office1({ soft: true, who: [["intern"], ["intern", "banker"]], top: ["partner", 1, 70], first: 1, mows: true }),
  recoveryroom: office1({ soft: true, who: [["intern"], ["morning", "intern"]], top: ["recovery", 1, 70], first: 1 }),
  smoothie: office1({ soft: true, who: [["intern"], ["intern", "banker"]], top: ["morning", 1, 60], first: 1 }),
  slides: office1({ who: [["banker", "intern"], ["hustles", "covers"]], top: ["growth", 0, 125] }),
  kitchen: office1({ who: [["morning", "intern"], ["poster", "banker"]], top: ["growth", 0, 125] }),
  study: office1({ who: [["banker", "intern"], ["hand", "lawyer"]], top: ["lawyer*2", 0, 125] }),
  errands: office1({ who: [["runclub", "morning"], ["partner", "banker"]], top: ["poster", 0, 100] }),
  golfhouse: flat1({ who: [["banker", "lawyer"], ["intern", "hand", "intern"]], top: ["night", 0, 210] }),
  homeoffice: flat1({ who: [["intern", "banker"], ["poster", "intern", "banker"]], top: ["brand", 0, 210] }),
  sauna: flat1({ who: [["morning", "intern"], ["recovery", "triathlon", "intern*2"]], top: ["efficiency", 0, 210] }),
  // All five who are higher up can be met in the first act: whoever finds one early may build the whole run on them.
  phones: flat1({ who: [["consultant", "intern"], ["hustles", "intern", "hand"]], top: ["chief", 0, 210], first: 2 }),
  boxes: flat1({ who: [["runclub", "intern"], ["growth", "banker", "partner"]], top: ["vest", 0, 190] }),
  lunch: last1({ who: [["intern", "banker", "intern"], ["lawyer", "banker*2", "partner", "intern"], ["efficiency"]], top: ["rival", 1, 1050] }),
  // Act 4, New York or San Francisco.
  // These five stand all over The Frontier, and there the many and the one enormous thing are in one room; half the act was old offices without one of its people (a player at a desk, 2026-12-30). The Press Secretary is the last to come down in each: two players on Hard won three and two rooms of the act on their first day, by one person each (31 December 2026).
  quiet: office4({ soft: true, who: [["assistant x6", "working x2", "banker"], ["lawyer*2"], ["press"]], top: ["night", 2, 1800] }),
  tower: office4({ past: true, soft: true, who: [["consultant", "intern*2", "intern*2"], ["hustles", "consultant*2", "growth*2"]], top: ["chief", 2, 1800] }),
  gala: office4({ past: true, soft: true, who: [["runclub*2", "poster", "growth"], ["poster*2", "intern*3", "partner"]], top: ["philanthropist", 3, 1440] }),
  // No Motivational Speaker here: with ten Assistants beside him on the first morning the first evening took 97, at the worst 157, and that is the one number nobody can see a day before (30 December 2026). In no room is it more than 50 now.
  summit: office4({ who: [["poster", "assistant x5", "banker"], ["working x4"], ["press"]], top: ["vest", 2, 2500] }),
  waiting: office4({ past: true, who: [["morning*2", "recovery*2", "hand*2"], ["triathlon*2", "morning*2", "intern*3"]], top: ["efficiency", 2, 2300] }),
  helpline: office4({ who: [["consultant", "assistant x5", "intern"], ["hustles", "rocket"], ["press"]], top: ["chief", 2, 2300] }),
  plunge: office4({ who: [["assistant x4", "morning*2", "intern"], ["lawyer"], ["press"]], top: ["brand", 2, 2000] }),
  winewall: flat4({ past: true, who: [["lawyer*2", "hand*2", "banker*2"], ["partner", "lawyer*2", "intern*3"]], top: ["night", 2, 2400] }),
  pool: flat4({ who: [["newsletter", "lawyer", "consultant"], ["working x4", "rocket"], ["press"]], top: ["passive", 1, 2400], first: 3 }),
  garden: flat4({ past: true, who: [["poster", "growth", "runclub*2"], ["vest", "intern*3", "partner"]], top: ["philanthropist", 3, 2200] }),
  rooflawn: last4({ past: true, who: [["banker*2", "lawyer*2", "intern*2"], ["lawyer*2", "banker*2", "partner", "poster"], ["vest", "night"]], top: ["father", 2, 4300], again: 1 }),
  plsfix: last4({ past: true, who: [["banker", "hand", "consultant"], ["lawyer*2", "banker*2", "intern*3"], ["night", "chief"]], top: ["mail", 2, 5400], again: 1 }),
  smalltable: last4({ past: true, who: [["morning*2", "poster", "intern*2"], ["recovery", "morning*2", "intern*2"], ["efficiency", "brand"]], top: ["admissions", 2, 6600], again: 1 }),
  posted: last4({ past: true, who: [["banker*2", "morning*2", "lawyer*2"], ["banker*2", "lawyer*2", "recovery*2", "hand*2"], ["consultant", "night*2"]], top: ["investor", 1, 11500], again: 1 }),
  lighthouse: last4({ past: true, who: [["consultant", "intern*2", "intern*2"], ["growth", "hustles", "runclub*2"], ["chief", "vest"]], top: ["twelve", 1, 1950], first: 2 }),
  ...ACT2_BUILDINGS, ...ACT3_BUILDINGS, ...ACT4_BUILDINGS, ...ACT4B_BUILDINGS,
};

/** The hours of a boss's week in a building's table. */
export const bossWeek = (b: Pick<Building, "top" | "hardWeek">, hard: boolean): number => (hard ? (b.hardWeek ?? b.top[2]) : b.top[2]);
/** By what name the painting of a building goes. */
export const paintedAs = (id: string | undefined): string => BUILDINGS[id ?? ""]?.like ?? id ?? "";
/** Whether a building stands in this city: in its only one, or in every one of its act. */
export const standsIn = (id: string, city: string): boolean => (BUILDINGS[id]!.city ?? city) === city && (BUILDINGS[id]!.past !== true || BEFORE.has(city));
const BEFORE: ReadonlySet<string> = new Set(["newyork", "sanfrancisco"]);
/** Who is in it, once each, whoever sits at the top first. */
const everybody = ({ who, top }: Building): readonly string[] => [...new Set([top[0], ...who.flat()].map((x) => readWho(x)[0]))];
export const GROUPS: Readonly<Record<string, Group>> = Object.fromEntries(Object.entries(BUILDINGS).map(([id, b]) => [id, { act: b.act, rank: b.rank, ...(b.soft === true ? { soft: true } : {}), foes: everybody(b) }]));
