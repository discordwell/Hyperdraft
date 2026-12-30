// Act 2: who lives there, what they do and where they are. people.ts and jobs.ts take it in.
//
// What it asks is whom to sign first: the others do something about it when somebody leaves. Leaving is one rule for both rows. In the room
// whoever signs has left it, and in his row whoever goes home.

import type { Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";

/** The jobs nobody else has, by the name people.ts `Does` calls them. */
export type DoesInAct2 = "stepsin" | "interim" | "double";
/** How often a Doctor in Training hands over on a day of theirs. */
const SHIFT = 3;
const hours = (n: number): string => `${n} hour${n === 1 ? "" : "s"}`;
/** What somebody does to leave a row, as the page says it of either side. */
const goes = (side: 0 | 1): string => (side === 1 ? "signs" : "goes home");

export const ACT2_JOBS: Readonly<Record<DoesInAct2, Job>> = {
  // Whose job he does is rules.ts `jobIn`; this one is his own, as long as nobody has left.
  stepsin: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    says: ({ side, hand, n }) => `Does the job of whoever ${side === 1 ? "signed" : "went home"} last. ${hand} ${hours(n)} until somebody ${goes(side)}.`,
    brief: ({ n }) => `Does the job of whoever went home last. Until then, ${hours(n)}.`,
    signs: ({ n }) => [{ mark: "=" }, { sign: "person" }, { mark: "/" }, { sign: "hours" }, { n: String(n) }],
  },
  interim: {
    hands: true, run: (h) => h.hand(h.n * h.k), leaves: (h) => h.up(h.m, 1),
    says: ({ side, hand, n, row }) => `${hand} ${hours(n)}. Goes up a step whenever somebody in ${row} ${goes(side)}.`,
    brief: ({ n }) => `${hours(n)}. Goes up a step whenever somebody goes home.`,
    signs: ({ n }) => [{ sign: "hours" }, { n: String(n) }, { mark: "+" }, { sign: "step" }],
  },
  double: {
    hands: true,
    run(h) {
      h.m.shift = true;
      for (let i = 0; i < SHIFT && h.f.over === null; i++) h.hand(h.n * h.k);
    },
    // Whoever has worked sleeps the whole next day; on his side the Alarm wakes them as it wakes everybody.
    evening(h) {
      if (h.m.shift !== true) return;
      delete h.m.shift;
      if (h.side === 0 && h.f.alarm) return;
      h.m.asleep = true;
      h.ev?.push({ t: "sleep", id: h.m.id });
    },
    says: ({ hand, n }) => `${hand} ${hours(n)}, ${SHIFT} times. Then sleeps all of the next day.`,
    brief: ({ n }) => `${hours(n)}, ${SHIFT} times. Then sleeps a day.`,
    signs: ({ n }) => [{ sign: "hours" }, { n: String(n) }, { mark: `×${SHIFT}` }],
    notes: (_f, m) => (m.asleep ? ["Sleeps today, after a double shift."] : []),
  },
};

export const ACT2_PEOPLE: Readonly<Record<string, Person>> = {
  interim: { name: "Interim Manager", rung: "white", at: "Carrying somebody else's plant to somebody else's desk.", job: "Holds your place in the line", week: 18, does: "interim", n: 3 },
  doctor: { name: "Doctor in Training", rung: "white", at: "Asleep standing up, in an elevator.", job: "Sleeps in your garden", week: 22, does: "double", n: 4 },
  retired: { name: "Retired at Forty", rung: "owner", at: "Following his retirement schedule. It starts at 4:30.", job: "Waters whatever somebody else forgot", week: 1, does: "stepsin", n: 4 },
};

type Lay = Pick<Building, "who" | "top"> & Partial<Omit<Building, "act" | "rank" | "who" | "top">>;
const of = (rank: Building["rank"], weeks: readonly number[]) => (lay: Lay): Building => ({ act: 2, rank, weeks, first: 3, least: 5, ...lay });
const office = of("fight", [2.8, 4.2]), flat = of("hard", [3, 4.6]), last = of("boss", [2.6, 4.2, 7.2]);

/** Which city a room stands in is the painter's (30 December 2026); two stand in all three. */
export const ACT2_BUILDINGS: Readonly<Record<string, Building>> = {
  lawoffice: office({ soft: true, who: [["banker", "lawyer", "interim"], ["hand", "lawyer"]], top: ["night", 0, 520] }),
  garage: office({ who: [["intern", "runclub", "growth"], ["interim", "partner"]], top: ["vest", 0, 620] }),
  // Raleigh.
  thesis: office({ city: "raleigh", soft: true, who: [["hand", "banker", "partner"], ["lawyer", "banker*2"]], top: ["night", 0, 620] }),
  longtable: office({ city: "raleigh", who: [["consultant", "intern", "covers"], ["growth", "hustles", "interim"]], top: ["chief", 0, 620] }),
  lab: office({ city: "raleigh", who: [["interim", "hand", "intern"], ["poster", "recovery"]], top: ["brand", 0, 620] }),
  triplex: flat({ city: "raleigh", who: [["morning", "recovery", "intern"], ["interim", "morning*2", "growth"]], top: ["efficiency", 2, 1020] }),
  cartbarn: last({ city: "raleigh", who: [["interim", "intern", "banker"], ["lawyer*2", "partner", "covers", "triathlon", "intern*2"], ["night", "poster*2"]], top: ["retired", 2, 1000], again: 1 }),
  // Salt Lake City.
  liftlot: office({ city: "saltlake", soft: true, who: [["triathlon", "consultant", "intern"], ["interim", "morning"]], top: ["chief", 0, 520] }),
  standing: office({ city: "saltlake", who: [["morning", "intern", "poster"], ["banker*2", "triathlon"]], top: ["efficiency", 0, 620] }),
  villa: flat({ city: "saltlake", who: [["recovery", "banker", "intern"], ["lawyer*2", "morning*2", "hand"]], top: ["night", 2, 1020] }),
  retreat: last({ city: "saltlake", who: [["intern", "runclub", "poster"], ["intern*2", "partner", "growth", "banker*2"], ["brand", "lawyer*2"]], top: ["founder", 2, 450] }),
  // Pittsburgh. Of two doctors in one building one sleeps while the other works.
  nightdesk: office({ city: "pittsburgh", soft: true, who: [["doctor", "banker", "intern"], ["doctor", "lawyer"]], top: ["night", 0, 520] }),
  nightward: office({ city: "pittsburgh", who: [["doctor", "doctor", "intern"], ["partner", "morning"]], top: ["efficiency", 0, 620] }),
  penthouse: flat({ city: "pittsburgh", who: [["consultant", "intern*2", "morning"], ["hustles", "poster", "doctor"]], top: ["chief", 2, 1020] }),
  thirteenth: last({ city: "pittsburgh", who: [["consultant", "intern", "intern"], ["intern*2", "hustles", "growth", "doctor"], ["chief", "poster*2"]], top: ["carwash", 1, 1250] }),
};
