// Act 3: Austin, Boston and Washington, who lives there, what they do and where they are. people.ts and jobs.ts take it in. What it asks: now, or more tomorrow?
// Whatever is due later stands on whoever it comes from, with its day and its number (rules.ts `later`), and is in what END TURN shows for that day.
// Only types are imported from the other files of the fight: people.ts takes this one in while it loads itself.
// Lines marked [words] are ours until the stories have better ones.

import type { Hands, Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";
import type { Fight, Man } from "./rules.ts";
import type { Bit } from "./says.ts";
import { GOOD, QUESTIONS } from "./survey.ts";

export type DoesInAct3 = "books" | "compounds" | "introduces" | "survey";

const hours = (n: number): string => `${n} hour${n === 1 ? "" : "s"}`;
const g = (sign: Extract<Bit, { sign: string }>["sign"]): Bit => ({ sign }), t = (n: number | string): Bit => ({ n: String(n) }), o = (mark: string): Bit => ({ mark });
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

export const ACT3_JOBS: Readonly<Record<DoesInAct3, Job>> = {
  books: {
    hands: true,
    run({ f, side, n, k, books }) {
      for (let d = 1; d <= AHEAD; d++) books({ day: f.day + d, side, n: n * k });
    },
    says: ({ n, side }) => `Has the next ${AHEAD} evenings planned: each time ${side === 1 ? "she works, she puts" : "this one works, she puts"} ${hours(n)} into each of them, ${side === 1 ? "for you. If she signs, all of it is off" : "asleep or not"}.`,
    brief: ({ n }) => `${hours(n)} for each of the next ${AHEAD} evenings, asleep or not.`,
    signs: ({ n }) => [g("hours"), t(n), o(`× ${AHEAD} evenings`)],
    now: (_f, m, side) => [g("hours"), t(`${side === 1 ? "−" : "+"}${6 * m.step}`), o("›")],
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
  survey: {
    run() {},
    dawn({ f, side, m, k, ask, chance }) {
      const all = side === 1 ? QUESTIONS : GOOD, had = f.asked ?? [], can = Object.keys(all).filter((q) => all[q]!.can?.(f) !== false), fresh = can.filter((q) => !had.includes(q));
      const first = f.day === 1 && side === 1 ? fresh.filter((q) => all[q]!.first === true) : [], from = first.length > 0 ? first : fresh.length > 0 ? fresh : can;
      if (from.length === 0) return;
      const q = from[chance(from.length)]!, { gnome } = all[q]!;
      ask({ by: m.id, q, k, ...(gnome === undefined ? {} : { gnome: typeof gnome === "function" ? gnome(f) : gnome }) });
    },
    says: ({ side }) => (side === 1 ? "Every morning she asks you a question. What you answer happens." : "Every morning she asks a question with two good answers, and you choose."),
    brief: () => "Every morning a question with two good answers. You choose.",
    signs: () => [o("?")],
    now: () => [o("?")],
  },
};

const at = (name: string, rung: Person["rung"], week: number, does: DoesInAct3, n: number, is: string, job: string, more: Partial<Person> = {}): Person => ({ name, rung, week, does, n, at: is, job, ...more });
const HIRED = { hired: true } as const;
export const ACT3_PEOPLE: Readonly<Record<string, Person>> = {
  // [words] all lines of at and job
  kinder: at("Kindergarten Strategist", "executive", 40, "books", 6, "Reserving a place for a child who isn't born yet.", "Plans your next three naps"),
  fund: at("Fund Manager", "owner", 1, "compounds", 5, "On the treadmill, in front of eight screens.", "Counts your change", HIRED),
  club: at("Owner of the Members' Club", "owner", 1, "introduces", 1, "Looking over your shoulder for somebody better.", "Holds the gate", HIRED),
  survey: at("Surveygirl", "owner", 1, "survey", 1, "Asking a garden gnome how he feels about hats.", "Asks the lawn how it feels", HIRED),
};

type Lay = Pick<Building, "who" | "top"> & Partial<Building>;
const office = (lay: Lay): Building => ({ act: 3, rank: "fight", weeks: [3.5, 6.1], first: 3, least: 5, ...lay });
const flat = (lay: Lay): Building => ({ act: 3, rank: "hard", weeks: [3.8, 6.6], first: 3, least: 5, ...lay });
const last = (lay: Lay): Building => ({ act: 3, rank: "boss", weeks: [3.4, 6.1, 11], first: 3, least: 5, ...lay });
export const ACT3_BUILDINGS: Readonly<Record<string, Building>> = {
  // Austin: they ask, they record, they work from home.
  studio: office({ city: "austin", soft: true, who: [["poster", "morning", "growth"], ["intern*2", "hustles", "consultant"]], top: ["brand", 2, 1380] }),
  sleeplab: office({ city: "austin", who: [["recovery", "triathlon", "morning"], ["recovery*2", "morning*2", "banker*2"]], top: ["brand", 2, 1500] }),
  heights: flat({ city: "austin", who: [["banker*2", "consultant", "intern*2"], ["hand*2", "morning*2", "lawyer*2", "hustles"]], top: ["passive", 1, 1920] }),
  questions: last({ city: "austin", who: [["poster", "consultant", "intern*2"], ["recovery*2", "growth", "hand*2", "poster*2"], ["brand", "chief"]], top: ["survey", 2, 4200] }),
  // Boston: everything is planned, and money works.
  boathouse: office({ city: "boston", soft: true, who: [["runclub*2", "intern*2", "growth"], ["poster", "partner", "intern*3"]], top: ["vest", 2, 1500] }),
  places: office({ city: "boston", who: [["morning*2", "recovery", "hand"], ["recovery*2", "intern*2", "partner"]], top: ["kinder", 2, 1500] }),
  screens: office({ city: "boston", who: [["banker*2", "lawyer", "intern"], ["banker*2", "kinder", "intern*2"]], top: ["night", 2, 1500] }),
  members: flat({ city: "boston", who: [["poster", "growth", "banker*2"], ["lawyer", "partner", "intern*3"]], top: ["club", 2, 1700] }),
  market: last({ city: "boston", who: [["banker*2", "lawyer", "intern*2"], ["banker*2", "lawyer*2", "growth", "hand*2"], ["kinder", "night"]], top: ["fund", 1, 4200] }),
  // Washington: everything is a favor.
  corridor: office({ city: "washington", who: [["consultant", "intern*2", "partner"], ["hustles", "hand", "covers*2"]], top: ["chief", 2, 1500] }),
  glassfloor: office({ city: "washington", soft: true, who: [["banker", "lawyer", "consultant"], ["hand*2", "lawyer*2", "banker*2"]], top: ["night", 2, 1380] }),
  embassy: flat({ city: "washington", who: [["poster", "growth", "banker*2"], ["lawyer", "partner", "intern*3"]], top: ["philanthropist", 3, 1320] }),
  // Any of the three.
  gym: flat({ who: [["runclub*2", "growth", "intern*2"], ["partner", "morning*2", "intern*3"]], top: ["vest", 2, 1920] }),
  breakfast: last({ city: "washington", who: [["banker*2", "morning", "lawyer*2"], ["banker*2", "lawyer*2", "recovery*2", "hand*2"], ["consultant", "night"]], top: ["angel", 1, 8800] }),
};
