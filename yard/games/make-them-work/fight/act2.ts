// Act 2: who lives there, what they do and where they are. people.ts and jobs.ts take it in.
//
// What it asks is whom to sign first: the others do something about it when somebody leaves. Leaving is one rule for both rows. In the room
// whoever signs has left it, and in his row whoever goes home.

import type { Job } from "./jobs.ts";
import type { Building, Person } from "./people.ts";

/** The jobs nobody else has, by the name people.ts `Does` calls them. */
export type DoesInAct2 = "stepsin" | "interim" | "double" | "cover" | "cut" | "gate" | "knocks" | "early" | "sends";
/** How often a Doctor in Training hands over on a day of theirs. */
const SHIFT = 3;
/** How many hours a day a Receptionist takes for each step that are meant for him. */
const DESK = 5;
const often = (k: number): string => (k > 1 ? `, ${k} times` : "");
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
  cover: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    leaves(h, _gone, at) {
      const row = h.side === 0 ? h.f.crew : h.f.room, two = [row[at - 1], row[at]];
      for (let i = 0; i < h.k; i++) for (const q of two) if (q !== undefined && h.f.over === null) h.works(q);
    },
    says: ({ side, hand, n, row, k }) => `${hand} ${hours(n)}. Whenever somebody in ${row} ${goes(side)}, the two beside them have to cover: they work, at once${often(k)}.`,
    brief: ({ n, k }) => `${hours(n)}. Somebody goes home: the two beside them work${often(k)}.`,
    signs: ({ n, k }) => [{ sign: "hours" }, { n: String(n) }, { mark: "+" }, { sign: "work-again" }, ...(k > 1 ? [{ n: String(k) }] : [])],
  },
  cut: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    worked(h, who) {
      if (!h.m.asleep && h.row.indexOf(who) > h.row.indexOf(h.m)) h.hand(h.n * h.k);
    },
    says: ({ hand, n, side }) => `${hand} ${hours(n)}, and again each time somebody who ${side === 1 ? "stands" : "sits"} after this one works.`,
    brief: ({ n }) => `${hours(n)}, and again each time somebody after this one works.`,
    signs: ({ n }) => [{ sign: "hours" }, { n: String(n) }, { mark: "×" }, { sign: "after" }],
  },
  gate: {
    hands: true, gate: true, run: (h) => h.hand(h.n * h.k), takes: (m) => DESK * m.step,
    says: ({ hand, n, k, side }) => (side === 1 ? `${hand} ${hours(n)}. Nobody gets past her: until she signs, nothing of yours reaches anybody else.` : `${hand} ${hours(n)}. The first ${hours(DESK * k)} a day that are meant for you go to her, and she writes an email about each.`),
    brief: ({ n, k }) => `${hours(n)}. Takes the first ${DESK * k} a day that are meant for you, and writes an email about each.`,
    signs: ({ n, k, side }) => [{ sign: "hours" }, { n: String(n) }, ...(side === 1 ? [] : [{ mark: "+" }, { sign: "shrug" as const }, { n: String(DESK * k) }])],
  },
  knocks: {
    hands: true, back: true, run: (h) => h.hand(h.n * h.k),
    says: ({ hand, n, side }) => (side === 1 ? `${hand} ${hours(n)}. When he signs, there is another one at the door the next morning.` : `${hand} ${hours(n)}. When he goes home, he is back the next morning, if there is a seat.`),
    brief: ({ n }) => `${hours(n)}. Sent home, he is back the next morning.`,
    signs: ({ n }) => [{ sign: "hours" }, { n: String(n) }, { mark: "+" }, { sign: "person" }],
  },
  early: {
    hands: true, run: (h) => h.hand(h.n * h.k), morning: (h) => h.works(h.m),
    says: ({ hand, n, side }) => `${hand} ${hours(n)}, and the same again every morning, before you are up${side === 1 ? " and have shrugged off anything" : ""}.`,
    brief: ({ n }) => `${hours(n)}, and again every morning before you are up.`,
    signs: ({ n }) => [{ sign: "hours" }, { n: String(n) }, { mark: "×2" }],
  },
  // What she sends back is rules.ts `play` for a card of his, and `finish` for theirs.
  sends: {
    hands: true, run: (h) => h.hand(h.n * h.k),
    says: ({ hand, n, side }) => `${hand} ${hours(n)}. ${side === 1 ? "The first card you play each day comes back to your hand and has done nothing, and its energy is gone." : "The first of theirs to work each evening gets it back, and has done nothing. Nobody reviews the boss."}`,
    brief: ({ n }) => `${hours(n)}. The first of theirs to work each evening, but for the boss, has done nothing.`,
    signs: ({ n, side }) => [{ sign: "hours" }, { n: String(n) }, { mark: "+" }, side === 1 ? { sign: "draw" } : { sign: "shrug" }],
  },
};

export const ACT2_PEOPLE: Readonly<Record<string, Person>> = {
  interim: { name: "Interim Manager", rung: "white", at: "Carrying somebody else's plant to somebody else's desk.", job: "Holds your place in the line", week: 18, does: "interim", n: 2 },
  doctor: { name: "Doctor in Training", rung: "white", at: "Asleep standing up, in an elevator.", job: "Sleeps in your garden", week: 22, does: "double", n: 3 },
  middleman: { name: "Middleman", rung: "white", at: "On two phones, passing one sheet of paper from the left hand to the right.", job: "Takes a cut of the lawn", week: 16, does: "cut", n: 2 },
  reception: { name: "Receptionist", rung: "white", at: "Holding up one finger.", job: "Tells the neighbors that you are in a meeting", week: 24, does: "gate", n: 2 },
  door: { name: "Door-to-Door Guy", rung: "white", at: "With one foot in the door.", job: "Rings your bell, and mows", week: 12, does: "knocks", n: 3 },
  earlybird: { name: "Early Bird", rung: "white", at: "Back from the mountain, in ski boots. It is six.", job: "Has mowed before you ask", week: 18, does: "early", n: 2 },
  review: { name: "Peer Reviewer", rung: "white", at: "Reading while she walks, with a red pen behind each ear.", job: "Sends the lawn back with comments", week: 20, does: "sends", n: 2 },
  dean: { name: "Dean", rung: "executive", at: "Holding an empty chair for somebody who hasn't said yes.", job: "Forms a committee about the hedge", week: 44, does: "cover", n: 4 },
  retired: { name: "Retired at Forty", rung: "owner", at: "Following his retirement schedule. It starts at 4:30.", job: "Waters whatever somebody else forgot", week: 1, does: "stepsin", n: 4, hired: true },
};

type Lay = Pick<Building, "who" | "top"> & Partial<Omit<Building, "act" | "rank" | "who" | "top">>;
const of = (rank: Building["rank"], weeks: readonly number[]) => (lay: Lay): Building => ({ act: 2, rank, weeks, first: 3, least: 5, ...lay });
const office = of("fight", [2.8, 4.2]), flat = of("hard", [3, 4.6]), last = of("boss", [2.6, 4.2, 7.2]);

/** Which city a room stands in is the painter's (30 December 2026); four stand in all of them. */
export const ACT2_BUILDINGS: Readonly<Record<string, Building>> = {
  lawoffice: office({ soft: true, who: [["banker", "lawyer", "interim"], ["middleman", "lawyer"]], top: ["night", 0, 440] }),
  garage: office({ who: [["runclub", "intern", "growth"], ["interim", "intern*2"]], top: ["vest", 0, 530] }),
  farewell: office({ who: [["poster", "intern", "middleman"], ["interim", "covers"]], top: ["efficiency", 0, 540] }),
  penthouse: flat({ who: [["consultant", "intern*2", "morning"], ["hustles", "interim", "poster"]], top: ["chief", 2, 1150] }),
  // Raleigh.
  thesis: office({ city: "raleigh", soft: true, who: [["review", "banker", "partner"], ["interim", "lawyer"]], top: ["night", 0, 460] }),
  longtable: office({ city: "raleigh", who: [["consultant", "intern", "covers"], ["growth", "hustles", "interim"]], top: ["chief", 0, 620] }),
  lab: office({ city: "raleigh", who: [["review", "hand", "intern"], ["interim", "partner"]], top: ["dean", 0, 420] }),
  triplex: flat({ city: "raleigh", who: [["morning", "recovery", "intern"], ["interim", "morning*2", "growth"]], top: ["dean", 2, 800] }),
  cartbarn: last({ city: "raleigh", who: [["interim", "intern", "banker"], ["lawyer*2", "partner", "covers", "review", "intern*2"], ["dean", "poster*2"]], top: ["retired", 2, 1100], again: 1 }),
  // Salt Lake City.
  liftlot: office({ city: "saltlake", soft: true, who: [["earlybird", "intern", "door"], ["interim", "consultant"]], top: ["efficiency", 0, 520] }),
  standing: office({ city: "saltlake", who: [["morning", "door", "poster"], ["earlybird", "triathlon"]], top: ["night", 0, 460] }),
  porch: office({ city: "saltlake", who: [["door", "door", "middleman"], ["door", "intern*2"]], top: ["efficiency", 0, 540] }),
  villa: flat({ city: "saltlake", who: [["recovery", "banker", "earlybird"], ["lawyer*2", "morning*2", "hand"]], top: ["night", 2, 1020] }),
  retreat: last({ city: "saltlake", who: [["door", "runclub", "poster"], ["intern*2", "partner", "earlybird", "middleman"], ["brand", "lawyer*2"]], top: ["founder", 2, 400] }),
  // Pittsburgh. Of two doctors in one building one sleeps while the other works.
  nightdesk: office({ city: "pittsburgh", soft: true, who: [["doctor", "banker", "intern"], ["reception", "intern"]], top: ["night", 0, 420] }),
  nightward: office({ city: "pittsburgh", who: [["doctor", "reception", "doctor"], ["partner", "morning"]], top: ["efficiency", 0, 560] }),
  mill: office({ city: "pittsburgh", who: [["reception", "intern", "covers"], ["middleman", "interim", "recovery"]], top: ["efficiency", 0, 460] }),
  // Everybody there begins on the second step: one gets to it by a public staircase.
  slopehouse: flat({ city: "pittsburgh", who: [["intern*2", "banker*2", "reception*2"], ["doctor*2", "morning*2", "interim*2"]], top: ["efficiency", 2, 880] }),
  thirteenth: last({ city: "pittsburgh", who: [["consultant", "intern", "intern"], ["intern*2", "hustles", "interim", "doctor"], ["chief", "poster*2"]], top: ["carwash", 1, 1150] }),
};
