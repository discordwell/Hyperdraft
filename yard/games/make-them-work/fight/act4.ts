// Act 4, The Frontier: who lives there, what they do and where they are. people.ts and jobs.ts take it in. Only types are imported from the other files of the fight.
//
// Open Range is a swarm. The room keeps its six places, for on a phone nobody could read more, and one place holds several (rules.ts `many`): each with a very short week of their own, and whatever
// they do each of them does. In his row they share one seat, however many they are. What it asks: can he get rid of them faster than they come?

import type { Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";
import type { Bit } from "./says.ts";

export type DoesInAct4 = "assists" | "replies" | "recruits" | "copies" | "returns";
/** How many new ones a Recruiter has for whoever leaves, for each step. */
const NEW = 2;
const hours = (n: number): string => `${n} hour${n === 1 ? "" : "s"}`;
const g = (sign: Extract<Bit, { sign: string }>["sign"]): Bit => ({ sign }), t = (n: number | string): Bit => ({ n: String(n) }), o = (mark: string): Bit => ({ mark });
const ASSISTANT = "assistant";

export const ACT4_JOBS: Readonly<Record<DoesInAct4, Job>> = {
  assists: {
    hands: true, run: (h) => h.handEach(h.n * h.k),
    morning: (h) => h.gains(h.m, h.row.filter((q) => q !== h.m).length),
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
  returns: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    says: ({ n, hand }) => `${hand} ${hours(n)}. When his week is full he is let go, and everybody who is still up there signs a letter: then he is back in the morning.`,
    brief: ({ n }) => `${hours(n)}.`,
    signs: ({ n }) => [g("hours"), t(n)],
  },
};

export const ACT4_PEOPLE: Readonly<Record<string, Person>> = {
  assistant: { name: "Assistant", rung: "white", at: "Holding the door for another assistant.", job: "Holds the rake for whoever is raking", week: 3, does: "assists", n: 1, several: 3 },
  working: { name: "Working Group", rung: "white", at: "Writing down who is in the working group.", job: "Meets about the hedge", week: 6, does: "replies", n: 1, several: 3 },
  recruiter: { name: "Recruiter", rung: "executive", at: "Hiring whoever comes out of the elevator.", job: "Has found somebody for the other half of the lawn", week: 44, does: "recruits", n: 4 },
  copyowner: { name: "Copy Shop Owner", rung: "executive", at: "Making one more, to be safe.", job: "Mows it twice", week: 44, does: "copies", n: 4 },
  cameback: { name: "The Man Who Came Back", rung: "owner", at: "Carrying his box of things in again.", job: "Leaves on Fridays, and mows on Tuesdays", week: 1, does: "returns", n: 5, odd: "returns" },
};

type Lay = Pick<Building, "who" | "top"> & Partial<Omit<Building, "act" | "rank" | "who" | "top">>;
const of = (rank: Building["rank"], weeks: readonly number[]) => (lay: Lay): Building => ({ act: 4, rank, weeks, first: 3, least: 5, ...lay });
const office = of("fight", [3.9, 7.2]), flat = of("hard", [4.4, 7.5]), last = of("boss", [3.6, 6.9, 12.6]);

export const ACT4_BUILDINGS: Readonly<Record<string, Building>> = {
  openhouse: office({ city: "openrange", soft: true, who: [["assistant x3", "banker*2", "lawyer*2"], ["working x4", "morning*2"]], top: ["night", 2, 1700] }),
  theletter: office({ city: "openrange", soft: true, who: [["working x5", "lawyer*2", "intern*2"], ["assistant x4", "hand*2"]], top: ["recruiter", 2, 1700] }),
  copyshop: office({ city: "openrange", who: [["assistant x3", "consultant", "intern*2"], ["hustles", "partner"]], top: ["copyowner", 2, 2000] }),
  twelvedays: office({ city: "openrange", who: [["runclub*2", "assistant x3", "growth"], ["poster", "intern*2"]], top: ["recruiter", 2, 2000] }),
  everyroom: flat({ city: "openrange", who: [["assistant x4", "recovery*2", "morning*2"], ["working x5", "lawyer*2", "poster"]], top: ["copyowner", 2, 2300] }),
  // The house of before, with its twelve founders, in this city and as an apartment.
  nightlight: flat({ city: "openrange", who: [["assistant x3", "consultant", "intern*2"], ["growth", "hustles"]], top: ["twelve", 1, 1000], first: 2 }),
  lobby: last({ city: "openrange", who: [["assistant x3", "banker*2", "intern*2"], ["working x5", "lawyer*2", "poster"], ["recruiter", "copyowner"]], top: ["cameback", 2, 5500] }),
};
