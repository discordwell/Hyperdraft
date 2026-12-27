// The strivers (the owner's word, 2026-12-27): who they are, the one job each of them has, and the buildings they are in.
// A job is the same on both sides, and only whom it hits changes. The rules that read this are rules.ts; the figures are drawn
// by these names (client/figure/drawn).

import type { Group } from "../../../packages/run/src/index.ts";
import { HERO, RIVAL, NY } from "../content/who.ts";

/** The owner's three words, 2026-12-27: "Rarity is white collar / executive / owner". */
export type Rung = "white" | "executive" | "owner";
/** What somebody does each time they work; rules.ts `work` has each of these once. */
export type Does =
  | "strike" | "emails" | "calls" | "shrug" | "push" | "perEmail" | "perCall" | "perShrug" | "perHead" | "emailsPerCall" | "callsToEmails"
  | "again" | "again2" | "callsToWork" | "interns" | "cans" | "lift" | "rent" | "debt" | "poach" | "crunch";
/**
 * What is odd about an owner. `rises`: a step up every morning. `opens`: there are two of him, and more every third day, and all have to
 * be full on the same day. `fails`: he starts again with his next week, a step higher and with two new people. `lends`: a gift on the first day, and he wants it back.
 */
export type Odd = "rises" | "opens" | "fails" | "lends";
export type Person = {
  readonly name: string; readonly rung: Rung;
  /** What they are at as he walks in, and what they do on his lawn in the end. */
  readonly at: string; readonly job: string;
  /** The hours in their week, before the building makes them more. */
  readonly week: number;
  readonly does: Does; readonly n: number; readonly odd?: Odd;
};
/** So many emails make one hour more, for whoever works with them. */
export const EMAILS = { every: 3 };

const is = (rung: Rung) => (name: string, week: number, does: Does, n: number, at: string, job: string, odd?: Odd): Person => ({ name, rung, at, job, week, does, n, ...(odd === undefined ? {} : { odd }) });
const white = is("white"), exec = is("executive"), owner = is("owner");

/** Whom one plays, as somebody in his own row. */
export const ME = "doug";

/**
 * The numbers are the toy's but for five, set so that a row round calls, or one round many heads, wins about as often as one round
 * emails (counted 27 December 2026: 67, 28 and 32 of a hundred runs before, 47, 60 and 62 after): emails make a third of an hour each and not a half,
 * a Networker makes 3 calls, a Side Hustler hands over 4 hours for each, a Speaker adds 2 and a Thought Leader hands over 2 for each.
 */
export const PEOPLE: Readonly<Record<string, Person>> = {
  [ME]: white(HERO, 0, "strike", 2, "Standing there.", "Lies in bed"),
  intern: white("Intern", 8, "strike", 3, "Carrying nine coffees.", "Carries the tenth"),
  banker: white("Junior Banker", 13, "emails", 3, "Having dinner at the desk, at eleven at night.", "Does it again"),
  consultant: white("Networker", 13, "calls", 3, "First in line at the gate, on a Monday.", "Puts the chairs in a row"),
  lawyer: white("First-Year Lawyer", 22, "perEmail", 3, "Writing down that she looked up.", "Writes down who had lunch"),
  hustles: white("Side Hustler", 20, "perCall", 4, "Driving, selling, typing, eating, and on a call.", "Delivers lunch"),
  morning: white("Morning Person", 22, "shrug", 4, "Filming a glass of water.", "Brings the milk in"),
  recovery: white("Biohacker", 20, "perShrug", 2, "Reading out his sleep score.", "Shakes out the blankets"),
  growth: white("Motivational Speaker", 16, "push", 2, "Drawing a line that goes up.", "Waters the tomatoes"),
  partner: white("Accountability Partner", 12, "again", 1, "Holding a stopwatch for somebody else.", "Mows your lawn"),
  runclub: white("Run Club Captain", 18, "interns", 1, "Running on the spot at a red light.", "Runs the errands"),
  poster: white("Thought Leader", 24, "perHead", 2, "Pressing return after every sentence.", "Writes the thank-you cards"),
  hand: white("Note Taker", 14, "callsToEmails", 2, "Her hand was up before you came in.", "Answers the phone"),
  vest: exec("Team Lead", 42, "again2", 1, "Rolling up the sleeping bag under his desk.", "Airs the beds"),
  night: exec("Senior Partner", 50, "emailsPerCall", 4, "Replying to all, at three in the morning.", "Drives the night bus"),
  chief: exec("Chief of Staff", 44, "callsToWork", 1, "On three phones, none of them hers.", "Writes the shift plan"),
  efficiency: exec("Chief Efficiency Officer", 40, "cans", 1, "Drinking lunch.", "Cooks lunch"),
  brand: exec("Brand Coach", 42, "lift", 1, "Photographing a book.", "Dusts the books"),
  rival: owner(RIVAL, 1, "strike", 2, "Mowing.", "Mows the other lawn too", "rises"),
  founder: owner("Serial Founder", 1, "strike", 3, "Writing his book about failing.", "Proofreads it", "fails"),
  carwash: owner("King of the Car Washes", 1, "strike", 4, "Opening the thirteenth.", "Washes the bus", "opens"),
  angel: owner("Angel Investor", 1, "debt", 30, "At his second breakfast.", "Makes breakfast", "lends"),
  passive: owner("Passive Income Man", 1, "rent", 2, "Explaining it, for the ninth hour.", "Rakes the leaves"),
  philanthropist: owner("Philanthropist", 1, "poach", 7, "Running for a cause. It is printed on the back.", "Does the dishes"),
  father: owner(NY.father, 1, "strike", 4, "Mowing the lawn on the roof of his tower.", "Has the ride-on mower", "rises"),
  mail: owner(NY.mail, 1, "crunch", 5, "Writing \"pls fix\", at three in the morning.", "Fixes it"),
  admissions: owner("The Admissions Lady", 1, "poach", 5, "Behind a very small table.", "Lets everybody in"),
  investor: owner("The Investor", 1, "debt", 30, "Saying \"Love this. Keep me posted.\"", "Says no", "lends"),
  twelve: owner("Twelve Founders", 1, "strike", 5, "Sleeping in turns, so that one is always awake.", "Trim the edges", "opens"),
};
/** Those who are called by a name of their own; every other one is "the" somebody in a sentence. */
const OWN_NAMES: ReadonlySet<string> = new Set([HERO, RIVAL, NY.father, NY.mail]);
/** The Twelve Founders are many, and so they work where everybody else works. */
export const worksOf = (id: string): string => (PEOPLE[id]?.name.startsWith("Twelve") === true ? "work" : "works");
export const inSentence = (id: string): string => ((name) => (OWN_NAMES.has(name) || name.startsWith("The ") ? name : `The ${name}`))(PEOPLE[id]?.name ?? "");
export const isOwner = (id: string): boolean => PEOPLE[id]?.rung === "owner";

// ---------------------------------------------------------------------------
// The buildings.

/** Somebody by name, and on which step they are where it is not the first: "intern*2". */
type Who = string;
export type Building = {
  readonly act: number; readonly rank: Group["rank"]; readonly soft?: boolean;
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
};
export const readWho = (who: Who): readonly [id: string, step: number] => ((at) => (at < 0 ? [who, 1] : [who.slice(0, at), Number(who.slice(at + 1))]))(who.indexOf("*"));

type Lay = Pick<Building, "who" | "top"> & Partial<Pick<Building, "weeks" | "first" | "least" | "soft" | "mows" | "again">>;
const of = (act: number, rank: Group["rank"], usual: Pick<Building, "weeks" | "first" | "least">) => (lay: Lay): Building => ({ act, rank, ...usual, ...lay });

const office1 = of(1, "fight", { weeks: [1.4, 1.8], first: 3, least: 4 }), flat1 = of(1, "hard", { weeks: [1.6, 2.1], first: 3, least: 4 }), last1 = of(1, "boss", { weeks: [1.6, 2.2, 3.2], first: 4, least: 5 });
const office2 = of(2, "fight", { weeks: [1.9, 2.9], first: 4, least: 5 }), flat2 = of(2, "hard", { weeks: [2.1, 3.2], first: 4, least: 5 }), last2 = of(2, "boss", { weeks: [1.8, 2.9, 5], first: 4, least: 5 });
const office3 = of(3, "fight", { weeks: [2.1, 3.6], first: 4, least: 5 }), flat3 = of(3, "hard", { weeks: [2.2, 3.9], first: 4, least: 5 }), last3 = of(3, "boss", { weeks: [2, 3.6, 6.5], first: 4, least: 5 });
const office4 = of(4, "fight", { weeks: [2.2, 4], first: 4, least: 5 }), flat4 = of(4, "hard", { weeks: [2.4, 4.2], first: 4, least: 5 }), last4 = of(4, "boss", { weeks: [2, 3.8, 7], first: 4, least: 5 });

export const BUILDINGS: Readonly<Record<string, Building>> = {
  // Act 1, Bryce's Saturday.
  lawn: office1({ soft: true, who: [["intern"], ["intern", "banker"]], top: ["partner", 1, 70], first: 1, mows: true }),
  recoveryroom: office1({ soft: true, who: [["intern"], ["morning", "intern"]], top: ["recovery", 1, 70], first: 1 }),
  smoothie: office1({ soft: true, who: [["intern"], ["intern", "banker"]], top: ["morning", 1, 60], first: 1 }),
  slides: office1({ who: [["consultant", "intern"], ["hustles", "intern"]], top: ["vest", 0, 125] }),
  kitchen: office1({ who: [["morning", "intern"], ["poster", "banker"]], top: ["growth*2", 0, 125] }),
  study: office1({ who: [["banker", "intern"], ["hand", "lawyer"]], top: ["lawyer*2", 0, 125] }),
  errands: office1({ who: [["runclub", "morning"], ["partner", "intern"]], top: ["poster*2", 0, 125] }),
  golfhouse: flat1({ who: [["banker", "lawyer"], ["intern*2", "consultant", "partner"]], top: ["night", 0, 210] }),
  homeoffice: flat1({ who: [["intern", "banker"], ["poster", "intern*2", "growth"]], top: ["brand", 0, 210] }),
  sauna: flat1({ who: [["morning", "intern"], ["recovery*2", "partner", "morning"]], top: ["efficiency", 0, 210] }),
  lunch: last1({ who: [["intern", "banker", "intern"], ["lawyer", "banker*2", "partner", "intern*2"], ["vest"]], top: ["rival*2", 0, 650] }),
  // Act 2, one of three cities.
  lawoffice: office2({ soft: true, who: [["banker", "lawyer", "intern"], ["hand", "lawyer*2"]], top: ["night", 0, 330] }),
  nightdesk: office2({ soft: true, who: [["banker", "banker", "intern"], ["partner", "lawyer*2"]], top: ["vest*2", 0, 330] }),
  garage: office2({ who: [["intern", "runclub", "growth"], ["poster*2", "intern*2"]], top: ["vest*2", 0, 400] }),
  longtable: office2({ who: [["consultant", "hustles", "intern"], ["growth*2", "consultant", "poster"]], top: ["chief", 0, 400] }),
  thesis: office2({ who: [["hand", "consultant", "partner"], ["lawyer*2", "banker*2"]], top: ["night", 0, 400] }),
  penthouse: flat2({ who: [["consultant", "hustles", "morning"], ["hustles*2", "partner", "consultant*2"]], top: ["chief*2", 0, 600] }),
  triplex: flat2({ who: [["morning", "recovery", "intern"], ["recovery*2", "morning*2", "growth"]], top: ["efficiency*2", 0, 600] }),
  retreat: last2({ who: [["intern", "runclub", "poster"], ["intern*2", "poster", "partner", "growth", "banker*2"], ["brand", "lawyer*2"]], top: ["founder", 2, 290] }),
  thirteenth: last2({ who: [["consultant", "intern", "hustles"], ["consultant*2", "hustles*2", "growth*2", "runclub"], ["chief", "hustles*3"]], top: ["carwash", 3, 1000] }),
  // Act 3, larger again.
  studio: office3({ soft: true, who: [["poster", "morning", "growth"], ["poster*2", "hustles*2", "consultant"]], top: ["brand*2", 0, 850] }),
  glassfloor: office3({ soft: true, who: [["banker", "lawyer", "consultant"], ["hand*2", "lawyer*2", "banker*2"]], top: ["night*2", 0, 850] }),
  corridor: office3({ who: [["consultant*2", "hustles", "partner"], ["hustles*2", "hand", "consultant*2"]], top: ["chief*2", 0, 950] }),
  boathouse: office3({ who: [["runclub*2", "intern*2", "growth"], ["poster*2", "partner", "growth*2"]], top: ["vest*3", 0, 950] }),
  places: office3({ who: [["morning*2", "recovery", "hand"], ["recovery*2", "morning*2", "partner"]], top: ["efficiency*2", 0, 950] }),
  members: flat3({ who: [["poster*2", "growth", "banker*2"], ["lawyer*3", "partner", "poster*2"]], top: ["philanthropist", 0, 1200] }),
  heights: flat3({ who: [["banker*2", "consultant", "intern*2"], ["hand*2", "morning*2", "lawyer*2", "hustles"]], top: ["passive", 0, 1200] }),
  breakfast: last3({ who: [["banker", "morning", "lawyer"], ["banker*2", "lawyer*2", "recovery*2", "hand*2"], ["consultant*2", "night"]], top: ["angel", 0, 4500] }),
  // Act 4, New York or San Francisco.
  quiet: office4({ soft: true, who: [["banker*2", "lawyer*2", "hand*2"], ["lawyer*3", "banker*2", "partner"]], top: ["night*3", 0, 1100] }),
  tower: office4({ soft: true, who: [["consultant*2", "hustles*2", "intern*3"], ["hustles*3", "consultant*2", "growth*2"]], top: ["chief*3", 0, 1100] }),
  gala: office4({ who: [["runclub*2", "poster*2", "growth*2"], ["poster*3", "runclub*2", "partner"]], top: ["philanthropist", 0, 1300] }),
  summit: office4({ who: [["growth*2", "poster*2", "intern*3"], ["partner*2", "poster*3", "growth*2"]], top: ["vest*4", 0, 1300] }),
  waiting: office4({ who: [["morning*2", "recovery*2", "hand*2"], ["recovery*3", "morning*3", "hustles*2"]], top: ["efficiency*3", 0, 1300] }),
  pool: flat4({ who: [["banker*2", "consultant*2", "lawyer*2"], ["night", "lawyer*3", "hand*2"]], top: ["passive*2", 0, 1900] }),
  garden: flat4({ who: [["poster*2", "growth*2", "runclub*2"], ["vest", "poster*3", "partner*2"]], top: ["philanthropist*2", 0, 1900] }),
  rooflawn: last4({ who: [["banker*2", "lawyer*2", "intern*3"], ["lawyer*3", "banker*3", "partner*2", "poster*2"], ["vest*2", "night"]], top: ["father*3", 0, 4000] }),
  plsfix: last4({ who: [["banker*2", "hand*2", "consultant*2"], ["lawyer*3", "banker*3", "partner"], ["night", "chief"]], top: ["mail", 0, 4000] }),
  smalltable: last4({ who: [["morning*2", "poster*2", "consultant*2"], ["recovery*3", "morning*2", "hustles*3"], ["efficiency", "brand"]], top: ["admissions", 0, 4000] }),
  posted: last4({ who: [["banker*2", "morning*2", "lawyer*2"], ["banker*3", "lawyer*2", "recovery*3", "hand*2"], ["consultant*2", "night*2"]], top: ["investor", 0, 7200] }),
  lighthouse: last4({ who: [["consultant*2", "intern*3", "hustles*2"], ["growth*3", "hustles*3", "runclub*2"], ["chief*2", "vest*2"]], top: ["twelve", 3, 1100] }),
};

/** Who is in it, once each, whoever sits at the top first. */
const everybody = ({ who, top }: Building): readonly string[] => [...new Set([top[0], ...who.flat()].map((x) => readWho(x)[0]))];
export const GROUPS: Readonly<Record<string, Group>> = Object.fromEntries(Object.entries(BUILDINGS).map(([id, b]) => [id, { act: b.act, rank: b.rank, ...(b.soft === true ? { soft: true } : {}), foes: everybody(b) }]));
