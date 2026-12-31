// Act 3: Austin, Boston, Washington and New York, who lives there, what they do and where they are. people.ts and jobs.ts take it in. What it asks: now, or more tomorrow?
// Whatever is due later stands on whoever it comes from, with its day and its number (rules.ts `later`), and is in what END TURN shows for that day.
// Only types are imported from the other files of the fight: people.ts takes this one in while it loads itself.

import type { Hands, Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";
import type { Fight, Man, Side } from "./rules.ts";
import type { Bit } from "./says.ts";
import { GOOD, QUESTIONS } from "./survey.ts";

export type DoesInAct3 = "books" | "compounds" | "introduces" | "survey" | "fullboat" | "levels" | "episodes" | "remote" | "defers" | "lunch" | "loans";

/**
 * Of those who have others work again (rules.ts `repeats`): whom they leave out, by name. "Skips anybody who has others work again too" had to be guessed by two of three players on Hard, and one needed three readings
 * (2026-12-30). In a fight it is said only of who is there (says.ts `passesNow`). It stands here because says.ts takes this file in.
 */
export const PASSES = " Leaves out anybody who has others work again too: a Team Lead, a Chief of Staff, a Brand Coach, an Accountability Partner.";
const hours = (n: number): string => `${n} hour${n === 1 ? "" : "s"}`;
const g = (sign: Extract<Bit, { sign: string }>["sign"]): Bit => ({ sign }), t = (n: number | string): Bit => ({ n: String(n) }), o = (mark: string): Bit => ({ mark });
/** How long an episode of the Podcast Host's is. In his row it begins longer and grows by an hour each: by two for each one, 41 of them on one morning were 1,700 hours of one card for a white collar's price, and won an apartment and a last boss
 *  before any evening (a player on Hard, 31 December 2026). */
const episode = (side: Side, n: number, nth: number): number => (side === 1 ? n * nth : 3 + nth);
/** Half of a week of whoever sits at the top: so much of any one person of his a Press Secretary up there lets through in a day. To the hour: in round numbers it was 750 of a week of 1,570 (a player on Hard, 31 December 2026). */
export const halfWeek = (f: Pick<Fight, "room" | "lift">): number => Math.floor(([...f.room, ...f.lift].find((m) => m.top === true)?.week ?? Infinity) / 2);
/** So many evenings ahead the Kindergarten Strategist has planned. */
const AHEAD = 3;
/** The seven fields of somebody's week, as their calendar has them (board.tsx `Week`). */
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
const daysFull = (m: Pick<Man, "week" | "free">): number => Math.floor((7 * (m.week - m.free)) / Math.max(1, m.week) + 1e-9);
/** How many hours are missing until the next day of their week is full, and which day that is. */
export const nextDay = (m: Pick<Man, "week" | "free">): { readonly day: string; readonly lacks: number } => ((n) => ({ day: DAYS[Math.min(6, n)]!, lacks: Math.ceil(((n + 1) * m.week) / 7 - (m.week - m.free) - 1e-9) }))(daysFull(m));
/** What the Fund Manager hands over now: twice as much for each morning since he began. */
const grown = (m: Pick<Man, "grown">, n: number): number => n * 2 ** (m.grown ?? 0);
const beganAgain = (m: Man): boolean => daysFull(m) > (m.marks ?? 0);
/** The first two in the row who do not know each other yet: whoever comes later works along with the one before. */
function twoOf({ row, m }: Pick<Hands, "row" | "m">): readonly [Man, Man] | null {
  const some = row.filter((q) => q !== m && !q.full);
  for (const [i, b] of some.entries()) {
    if (some.some((a) => a.rivals.includes(b.id))) continue;
    const a = some.slice(0, i).findLast((q) => q.who !== b.who);
    if (a !== undefined) return [a, b];
  }
  return null;
}

/** So many questions Surveygirl has, and has to have answered: they are the fight (a player by hand, 30 December 2026: "She asked only two of nine hundred questions"). */
const ALL = 5;
const askedOf = (f: Pick<Fight, "asked">): number => (f.asked ?? []).filter((q) => QUESTIONS[q] !== undefined).length;
const waits = (f: Pick<Fight, "asks">, m: Pick<Man, "id">): boolean => (f.asks ?? []).some((x) => x.by === m.id);
/** How many fifths of her week are full, and how many hours are missing until the next one is. */
const fifth = (m: Pick<Man, "week" | "free">): { readonly full: number; readonly lacks: number } => ((n) => ({ full: n, lacks: Math.ceil(((n + 1) * m.week) / ALL - (m.week - m.free) - 1e-9) }))(Math.floor((ALL * (m.week - m.free)) / Math.max(1, m.week) + 1e-9));
/** She asks one of these, one he has not had before others. */
function asksOne({ f, side, m, ask, chance, full }: Hands, all: typeof QUESTIONS, k: number): void {
  const had = f.asked ?? [], can = Object.keys(all).filter((q) => all[q]!.can?.(f, full()) !== false), fresh = can.filter((q) => !had.includes(q));
  const first = f.day === 1 && side === 1 ? fresh.filter((q) => all[q]!.first === true) : [], from = first.length > 0 ? first : fresh.length > 0 ? fresh : can;
  if (from.length === 0) return;
  const q = from[chance(from.length)]!, { gnome } = all[q]!;
  ask({ by: m.id, q, k, ...(gnome === undefined ? {} : { gnome: typeof gnome === "function" ? gnome(f) : gnome }) });
}
/** The next of the five, if it is time for it: one for each morning and one for each fifth of her week that is full, one after the other. */
function asksOn(h: Hands): void {
  const n = askedOf(h.f);
  if (!waits(h.f, h.m) && n < Math.min(ALL, h.f.day + fifth(h.m).full)) asksOne(h, QUESTIONS, n + 1);
}

export const ACT3_JOBS: Readonly<Record<DoesInAct3, Job>> = {
  books: {
    hands: true,
    run({ f, side, n, k, books }) {
      for (let d = 1; d <= AHEAD; d++) books({ day: f.day + d, side, n: n * k, ...(side === 1 ? { bare: true as const } : {}) });
    },
    says: ({ n, side }) => (side === 1 ? `Has your evenings planned: each time she works, each of the next ${AHEAD} costs you ${n} patience more, and no shrug helps. If she signs, all of it is off.` : `Has everything planned: each time she works she puts ${hours(n)} into each of the next ${AHEAD} evenings, asleep or not.`),
    brief: ({ n }) => `${hours(n)} for each of the next ${AHEAD} evenings, asleep or not.`,
    signs: ({ n, side }) => [g(side === 1 ? "health" : "hours"), t(side === 1 ? `−${n}` : n), o(`× ${AHEAD} evenings`)],
    now: (_f, m, side) => [g(side === 1 ? "health" : "hours"), t(side === 1 ? `−${ACT3_PEOPLE["kinder"]!.n * m.step}` : `+${ACT3_PEOPLE["kinder"]!.yours! * m.step}`), o("›")],
  },
  compounds: {
    hands: true, clock: true,
    run({ m, side, n, k, hand }) {
      if (side === 1 && beganAgain(m)) m.grown = 0;
      hand(grown(m, n * k));
    },
    morning({ m, side }) {
      if (side === 1 && beganAgain(m)) m.grown = 0;
      m.grown = (m.grown ?? 0) + 1;
      m.marks = daysFull(m);
    },
    says: ({ n, side, hand }) => `${hand} ${hours(n)}, and twice as many every morning.${side === 1 ? " Whenever a day of his week gets full, he begins again." : ""}`,
    brief: ({ n }) => `${hours(n)}, and twice as many every morning.`,
    signs: ({ n }) => [g("hours"), t(n), o("×2 a day")],
    notes: (_f, m, side) => (side === 0 ? [] : m.full ? [] : beganAgain(m) ? ["Begins again today."] : ((x) => [`Begins again on the day you fill his ${x.day}: ${hours(x.lacks)} more.`])(nextDay(m))),
  },
  introduces: {
    sets: true,
    run({ k, row, m, pair }) {
      for (let i = 0; i < k; i++) ((two) => two !== null && pair(...two))(twoOf({ row, m }));
    },
    says: ({ k, row }) => `"Have you two met?" Introduces ${k > 1 ? `${k} times ` : ""}two in ${row} who don't know each other. From then on the second works whenever the first does.`,
    brief: ({ k }) => `Introduces two in your row${k > 1 ? `, ${k} times` : ""}: from then on the second works whenever the first does.`,
    signs: ({ k }) => [g("person"), o("+"), g("person"), ...(k > 1 ? [t(`×${k}`)] : [])],
    now: () => [g("person"), o("+"), g("person")],
  },
  // When the boat is full everybody rows once more, and that once: two coaches do not shout at each other.
  fullboat: {
    sets: true,
    // Up there he has his row turn round, once a morning however many of him there are: it is the row that stood already that nobody up there ever touched (fifteen players on Hard, 30 December 2026).
    run: ({ side, k, full, everyone }) => void (side === 0 && full() && everyone(k)),
    morning: ({ side, turns }) => void (side === 1 && turns()),
    says: ({ k, side }) => (side === 1 ? "In a boat you sit the wrong way round. Every morning your row turns round: whoever sat last sits first." : `When the boat is full, everybody else works again${k > 1 ? `, ${k} times` : ""}: no seat in your row free.${PASSES}`),
    brief: ({ k }) => `When no seat in your row is free, everybody else works again${k > 1 ? `, ${k} times` : ""}.`,
    signs: ({ k, side }) => (side === 1 ? [o("⇄"), g("person")] : [g("person"), o("full ›"), g("work-again"), ...(k > 1 ? [t(k)] : [])]),
    now: (_f, _m, side, free) => (side === 1 ? [o("⇄")] : free <= 0 ? [g("work-again")] : [g("person"), t(`−${free}`)]),
  },
  levels: {
    hands: true,
    run({ f, side, m, n, row, hand, up }) {
      // Up there she compares herself with his best one too: his own rise is what makes her rise.
      const top = Math.max(...[...row, ...(side === 1 ? f.crew : [])].map((q) => q.step));
      if (top > m.step) up(m, top - m.step);
      hand(n * m.step);
    },
    says: ({ one, side, hand }) => `Is always on the same step as whoever is highest ${side === 1 ? "in the room or in your row" : "in your row"}. ${hand} ${hours(one)} for each step.`,
    brief: ({ one }) => `Always on the step of your highest. ${hours(one)} for each step.`,
    signs: ({ one }) => [g("hours"), t(one), o("×"), g("step")],
  },
  episodes: {
    hands: true, counts: true,
    run({ f, side, m, n, k, hand }) {
      m.grown = (m.grown ?? 0) + 1;
      m.did = f.day;
      hand(episode(side, n, m.grown) * k);
    },
    // Only where he has been on the air himself: put to sleep, or sent back, he has nobody on (a player on Hard, 31 December 2026).
    evening: ({ f, m, side, guest }) => void (side === 1 && m.did === f.day && guest()),
    says: ({ n, k, one, hand, side }) => `Every episode is longer than the last: ${hand.toLowerCase()} ${hours(k * episode(side, one, 1))}, then ${k * episode(side, one, 2)}, then ${k * episode(side, one, 3)}, and so on, each time he works.${side === 1 ? " Every night he has a guest: whoever in your row handed over the most that day talks until morning, and sleeps the next day." : ""}`,
    brief: ({ k, one, side }) => `Every episode is longer: ${hours(k * episode(side, one, 1))}, then ${k * episode(side, one, 2)}, then ${k * episode(side, one, 3)}, each time he works.`,
    signs: ({ k, one, side }) => [g("hours"), t(k * episode(side, one, 1)), o("+"), t(k * (episode(side, one, 2) - episode(side, one, 1))), o("+ …")],
  },
  remote: {
    hands: true, home: true,
    run: ({ n, k, hand }) => hand(n * k),
    says: ({ n, side, hand }) => `Works from home. ${hand} ${hours(n)}${side === 1 ? ", from upstairs too, where nobody can hand him anything" : ", and needs no seat"}.`,
    brief: ({ n }) => `Works from home: ${hours(n)}, and needs no seat.`,
    signs: ({ n }) => [g("hours"), t(n)],
  },
  defers: {
    most: true, afar: [o("later")],
    run: ({ side, n, k, putsOff }) => void (side === 0 && putsOff(side, n * k)),
    says: ({ n, side }) => (side === 1 ? `"I'll get back to you on that." Of what any one of yours hands over in a day, everything past half of the boss's week arrives tomorrow evening, also on the day she signs.` : `"I'll get back to you on that." Puts off ${hours(n)} until tomorrow, of what they hand you today.`),
    brief: ({ n }) => `Puts off ${hours(n)} of theirs until tomorrow.`,
    signs: ({ n, side }) => [g("hours"), side === 1 ? o("> ½ week") : t(n), o("› tomorrow")],
    notes: (f, _m, side) => (side === 1 ? [`Half of his week is ${hours(halfWeek(f))}.`] : []),
    now: (f, m, side) => (side === 1 ? [g("hours"), t(`> ${halfWeek(f).toLocaleString("en-US")}`), o("› later")] : [o("later"), t(ACT3_PEOPLE["press"]!.yours! * m.step)]),
  },
  lunch: {
    hands: true,
    run: ({ n, k, hand }) => hand(n * k),
    dawn({ f, side, m, k, ask, highest }) {
      const q = highest(side === 1 ? 0 : 1);
      if (q === null) return;
      if (side === 1) ask({ by: m.id, q: "lunch", k, silent: 1 });
      else q.asleep = true;
    },
    says: ({ n, side, hand }) => `${hand} ${hours(n)}. ${side === 1 ? "Every morning he would like to take the highest of your row out to lunch, and he takes a no personally." : "Every morning he takes the highest of theirs out to lunch, and that one does nothing all day."}`,
    brief: ({ n }) => `${hours(n)}. Every morning the highest of theirs is out to lunch with him.`,
    signs: ({ n }) => [g("hours"), t(n), o("+ lunch")],
  },
  loans: {
    dawn({ side, m, k, ask, cards, energy }) {
      if (side === 1) ask({ by: m.id, q: "loan", k, silent: 1 });
      else (energy(k), cards(k + 1));
    },
    run() {},
    says: ({ k, side }) => (side === 1 ? "Offers you a loan every morning. If you say no he lends it to the others up there, and each of them goes up a step." : `Every morning ${k > 1 ? `${k} energy and ${k + 1} cards` : "an energy and 2 cards"} for you.`),
    brief: ({ k }) => `Every morning ${k > 1 ? `${k} energy and ${k + 1} cards` : "an energy and 2 cards"} more.`,
    signs: ({ side, k }) => (side === 1 ? [o("$")] : [o("+"), t(k + 1), g("draw")]),
    now: (_f, _m, side) => (side === 1 ? [o("$")] : [g("draw"), t("+2")]),
  },
  survey: {
    run() {},
    dawn: (h) => (h.side === 1 ? asksOn(h) : asksOne(h, GOOD, h.k)),
    landed: (h) => void (h.side === 1 && asksOn(h)),
    holds: (f, m) => askedOf(f) < ALL || waits(f, m),
    says: ({ side }) => (side === 1 ? `Has ${ALL} questions, each worse than the one before. Asks one every morning, and one more whenever a fifth of her week gets full. She signs when you have answered them all.` : "Every morning she asks a question with two good answers, and you choose."),
    brief: () => "Every morning a question with two good answers. You choose.",
    signs: () => [o("?")],
    now: () => [o("?")],
    notes: (f, m, side) => (side === 0 ? [] : ((n) => (n >= ALL ? (waits(f, m) ? ["That is her last question."] : ["All her questions are answered."]) : [`${n} of ${ALL} asked. The next one comes in the morning, or with ${hours(fifth(m).lacks)} more.`]))(askedOf(f))),
  },
};

const at = (name: string, rung: Person["rung"], week: number, does: DoesInAct3, n: number, is: string, job: string, more: Partial<Person> = {}): Person => ({ name, rung, week, does, n, at: is, job, ...more });
const HIRED = { hired: true } as const;
export const ACT3_PEOPLE: Readonly<Record<string, Person>> = {
  kinder: at("Kindergarten Strategist", "executive", 40, "books", 2, "Reserving a place for a child who isn't born yet.", "Plans your next three naps", { seats: 1, yours: 12 }),
  fund: at("Fund Manager", "owner", 1, "compounds", 8, "On the treadmill, in front of eight screens.", "Bets on when the grass is long again", HIRED),
  coach: at("Rowing Coach", "white", 20, "fullboat", 1, "Shouting \"Stroke!\" at eight people in a meeting.", "Shouts at the hedge"),
  valedictorian: at("Valedictorian", "white", 20, "levels", 4, "Raising her hand to ask if this will be graded.", "Does the lawn for extra credit"),
  podcast: at("Podcast Host", "white", 20, "episodes", 2, "Recording episode four hundred. It is about his morning.", "Interviews the tomatoes"),
  remote: at("Remote Worker", "white", 18, "remote", 4, "On a call, in a shirt and swimming trunks.", "Mows your lawn from another country", { seats: 0 }),
  press: at("Press Secretary", "white", 22, "defers", 12, "Not answering a question. It takes her nine minutes.", "Tells the neighbors that you are aware of the noise", { yours: 12 }),
  lobbyist: at("Lobbyist", "executive", 42, "lunch", 5, "Paying for somebody's lunch.", "Gets your fence moved by a foot", { yours: 8 }),
  angel: at("Angel Investor", "owner", 1, "loans", 1, "At his second breakfast.", "Makes your second breakfast", HIRED),
  club: at("Owner of the Members' Club", "owner", 1, "introduces", 1, "Looking over your shoulder for somebody better.", "Decides who may walk on the lawn", HIRED),
  survey: at("Surveygirl", "owner", 1, "survey", 1, "Asking a garden gnome how he feels about hats.", "Asks the lawn whether it wants to be mown", HIRED),
};

type Lay = Pick<Building, "who" | "top"> & Partial<Building>;
// The Press Secretary is the last to come down, in Washington, in every apartment, and in the rooms that stand in all four cities: in the first group a strong row had her sign before she had put anything off.
// Of the four at the end of a city only the Angel Investor has her: he had cost none of six players a point, and the three others cost 16 to 34 as they were (31 December 2026).
const office = (lay: Lay): Building => ({ act: 3, rank: "fight", weeks: [3.5, 6.1, 6.1], first: 3, least: 5, ...lay });
const flat = (lay: Lay): Building => ({ act: 3, rank: "hard", weeks: [3.8, 6.6, 6.6], first: 3, least: 5, ...lay });
const last = (lay: Lay): Building => ({ act: 3, rank: "boss", weeks: [3.4, 6.1, 11], first: 3, least: 5, ...lay });
export const ACT3_BUILDINGS: Readonly<Record<string, Building>> = {
  // Austin: they ask, they record, they work from home.
  studio: office({ city: "austin", soft: true, who: [["podcast", "reception", "intern"], ["intern*2", "podcast", "banker"]], top: ["brand", 2, 1200] }),
  sleeplab: office({ city: "austin", who: [["doctor", "recovery", "podcast"], ["doctor", "morning*2", "remote"]], top: ["efficiency", 2, 1700] }),
  coworking: office({ city: "austin", who: [["podcast", "remote", "intern"], ["middleman", "hustles", "intern*2"]], top: ["chief", 2, 1400] }),
  // Nine people and no food: it is full before one has looked round, and then the coach shouts.
  foodtruck: office({ city: "austin", who: [["coach", "runclub", "intern*2"], ["poster", "banker*2", "intern*2"]], top: ["night", 2, 1700] }),
  heights: flat({ city: "austin", who: [["banker*2", "podcast", "remote*2"], ["morning*2", "lawyer*2", "hustles"], ["press"]], top: ["passive", 1, 1920] }),
  questions: last({ city: "austin", who: [["podcast", "consultant", "intern*2"], ["recovery*2", "growth", "hand*2", "remote"], ["brand", "chief"]], top: ["survey", 2, 4200] }),
  // Boston: everything is planned, and the boat is full.
  boathouse: office({ city: "boston", soft: true, who: [["coach", "runclub", "intern"], ["intern", "morning", "intern*2"]], top: ["vest", 2, 1540], first: 3, least: 6 }),
  places: office({ city: "boston", who: [["morning*2", "recovery", "hand"], ["valedictorian", "intern*2", "partner"]], top: ["kinder", 2, 1900] }),
  screens: office({ city: "boston", who: [["kinder", "banker*2", "intern"], ["banker*2", "lawyer", "valedictorian"]], top: ["night", 2, 2200] }),
  lecture: office({ city: "boston", who: [["review", "hand", "intern"], ["valedictorian", "coach", "hand"]], top: ["dean", 2, 1300] }),
  members: flat({ city: "boston", who: [["coach", "poster", "banker"], ["valedictorian", "intern*2"], ["press"]], top: ["club", 2, 1900] }),
  market: last({ city: "boston", who: [["banker*2", "lawyer", "intern*2"], ["valedictorian", "lawyer", "coach", "hand"], ["kinder", "night"]], top: ["fund", 1, 4400] }),
  // Washington: everything is a favor, and everything takes until tomorrow.
  corridor: office({ city: "washington", who: [["lobbyist", "hand", "intern"], ["consultant", "hustles"], ["press"]], top: ["chief", 2, 2300] }),
  glassfloor: office({ city: "washington", soft: true, who: [["banker", "lawyer", "hand"], ["lawyer*2", "banker*2"], ["press"]], top: ["night", 2, 1750] }),
  briefing: office({ city: "washington", who: [["banker", "poster", "intern*2"], ["consultant", "hustles", "intern*3"], ["press"]], top: ["lobbyist", 2, 1750] }),
  // One of them has the telephone, and everybody else lives on it.
  redphone: office({ city: "washington", who: [["consultant", "partner", "hustles"], ["hustles", "hustles*2"], ["press"]], top: ["efficiency", 2, 1900] }),
  embassy: flat({ city: "washington", who: [["lobbyist", "poster", "banker*2"], ["growth", "partner"], ["press"]], top: ["philanthropist", 3, 1320] }),
  breakfast: last({ city: "washington", who: [["banker*2", "morning", "lawyer*2"], ["lawyer*2", "recovery*2", "hand*2"], ["press", "lobbyist", "night"]], top: ["angel", 1, 7000] }),
  // New York, until 30 December 2026 one of the two cities of act 4. Its rooms there keep their names for the runs that stand in them; `like`: whose painting this is.
  scaffold: office({ like: "tower", city: "newyork", soft: true, who: [["consultant", "intern", "intern"], ["hustles", "consultant*2", "growth"]], top: ["chief", 2, 1700] }),
  waitinglist: office({ like: "waiting", city: "newyork", who: [["morning", "recovery", "hand"], ["triathlon", "morning*2", "intern*3"]], top: ["efficiency", 2, 2000] }),
  overnight: office({ like: "plsfix", city: "newyork", who: [["banker", "hand", "consultant"], ["lawyer", "banker*2", "intern*2"]], top: ["mail", 2, 1700] }),
  interview: office({ like: "smalltable", city: "newyork", who: [["morning", "poster", "intern"], ["recovery", "morning*2", "intern*2"]], top: ["admissions", 2, 1100] }),
  roofgarden: flat({ like: "garden", city: "newyork", who: [["poster", "growth", "runclub"], ["vest", "partner"], ["press"]], top: ["philanthropist", 3, 1250] }),
  fatherslawn: last({ like: "rooflawn", city: "newyork", who: [["banker*2", "lawyer", "intern*2"], ["lawyer*2", "banker*2", "partner", "poster"], ["vest", "night"]], top: ["father", 2, 3400], again: 1 }),
  // Any of the four: with four of each city's own, these are as many as it takes that hardly one way in a thousand passes one building twice.
  finishline: office({ like: "gala", who: [["runclub*2", "poster", "growth"], ["intern*3", "partner"], ["press"]], top: ["philanthropist", 3, 1300] }),
  stairs: office({ who: [["valedictorian", "growth", "morning"], ["triathlon", "intern*3"], ["press"]], top: ["brand", 2, 1700] }),
  wineladder: flat({ like: "winewall", who: [["lobbyist", "lawyer", "banker"], ["partner", "lawyer", "intern*2"], ["press"]], top: ["night", 2, 1900] }),
  gym: flat({ who: [["coach", "runclub", "growth"], ["morning*2", "intern*3"], ["press"]], top: ["vest", 2, 2110] }),
};
