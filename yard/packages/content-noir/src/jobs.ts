// The kinds of lead (docs/yard/four-dollars/fights.md 7): what each stamp pays, risks and changes. Which kinds a case can
// come as is its act's to say (act1/jobs.ts to act3/jobs.ts); how they are dealt is core run/jobs.ts.

import type { Condition, FlagDef, Gold, JobDef, Jobs, PayWay } from "@yard/core";
import { flagId, jobId } from "@yard/core";
import { GOON, MUGGER } from "./act1/enemies.ts";
import { FLATFOOT, TORPEDO } from "./act2/enemies.ts";
import { MASKED_GUEST, USHER } from "./act3/enemies.ts";

export const WALK_IN = jobId("walk_in");
export const CASH_UP_FRONT = jobId("cash_up_front");
export const QUIET_JOB = jobId("quiet_job");
export const RUSH_JOB = jobId("rush_job");
export const NEIGHBOR = jobId("neighbor");
export const EVIDENCE = jobId("evidence");
export const ERRAND = jobId("errand");
export const OLD_FILE = jobId("old_file");
export const LESSON = jobId("lesson");
export const GRUDGE = jobId("grudge");

/** What a lead stamped Evidence turns up: exhibits, held for the last act like the ones the cases give. */
export const DOCS_CARBONS = flagId("docs_carbons");
export const TUESDAYS_MAP = flagId("tuesdays_map");
export const DEAD_MANS_RECEIPT = flagId("dead_mans_receipt");
export const jobFlags: readonly FlagDef[] = [
  { id: DOCS_CARBONS, name: "Doc's carbon copies", meaning: "You have Doc's copies of nine death certificates, signed the day before." },
  { id: TUESDAYS_MAP, name: "Old Tuesday's chalk map", meaning: "You have Old Tuesday's map of every chalked door in Harrow." },
  { id: DEAD_MANS_RECEIPT, name: "a dead man's receipt", meaning: "You have the receipt out of a dead man's pocket." },
];

/** What an ordinary case pays, by act (economy.ts, and each act's own `gold`). */
const TIER: readonly [number, number][] = [[12, 20], [14, 24], [16, 28]];
const range = ([min, max]: readonly [number, number]): Gold => ({ min, max });
const way = (says: string, gold: Gold, more: Partial<PayWay> = {}): PayWay => ({ when: [], says, gold, card: false, ...more });
/** One way in every act, whatever the act. */
const always = (w: PayWay): readonly (readonly PayWay[])[] => [[w], [w], [w]];

const nobodyDown: Condition = { cond: "compare", of: { count: "beaten", only: "down" }, atMost: 0 };
const byTurn = (atMost: number): Condition => ({ cond: "compare", of: { count: "turn" }, atMost });
/** The turn a Rush Job has to be closed by: the later acts' cases ask for more. */
const TRAIN = [3, 4, 4] as const;
const twoPicks: Pick<PayWay, "card" | "gives"> = { card: true, gives: [{ grant: "more", of: "picks", n: 1 }] };

const kinds: readonly JobDef[] = [
  { id: WALK_IN, name: "Walk-in", says: "" },
  {
    id: CASH_UP_FRONT, name: "Cash Up Front", says: "There is one more of them than he says.", more: 1,
    pays: ([[26, 38], [32, 46], [38, 56]] as const).map((g) => [way("Now", range(g), { upFront: true })]),
  },
  {
    id: QUIET_JOB, name: "Quiet Job", says: "A client who can't have a scene.",
    pays: TIER.map(([min, max]) => [way("Nobody beaten down", { min: 2 * min, max: 2 * max }, { when: [nobodyDown], ...twoPicks }), way("Anybody beaten down", 0)]),
  },
  {
    id: RUSH_JOB, name: "Rush Job", says: "The client has a train at midnight.",
    pays: TIER.map((g, i) => [way(`Closed by turn ${TRAIN[i]!}`, range(g), { when: [byTurn(TRAIN[i]!)], ...twoPicks }), way("Later", 10)]),
  },
  {
    id: NEIGHBOR, name: "Neighbor's Trouble", says: "They can't pay. There is one more of them than they knew.", more: 1,
    pays: always(way("What they have", { min: 5, max: 8 })),
    // A bed for the night, something mended, or Sunday dinner.
    inKind: [{ grant: "rest" }, { grant: "deck", does: "upgrade", n: 1 }, { grant: "maxHp", amount: 4 }],
  },
  {
    id: EVIDENCE, name: "Evidence", says: "What you find counts in the last act.",
    pays: always(way("What he had on him", { min: 5, max: 10 })),
    inKind: jobFlags.map((f) => ({ grant: "exhibit" as const, flag: f.id })),
  },
  {
    id: ERRAND, name: "Crook's Errand", says: "A {man} of his stands beside this act's boss.", sends: [MUGGER, TORPEDO, USHER],
    pays: ([[45, 60], [55, 70], [65, 85]] as const).map((g) => [way("For the parcel", range(g))]),
  },
  {
    id: OLD_FILE, name: "Old File", says: "Every day it waits, 10 more gold. Every second day, one more of them.", days: 5, waits: { gold: 10, people: 2 },
    pays: always(way("Today", 10, { card: true })),
  },
  {
    id: LESSON, name: "A Lesson", says: "The card that closes it is upgraded.", closer: true,
    pays: always(way("For your time", { min: 8, max: 12 })),
  },
  { id: GRUDGE, name: "A Grudge", says: "" },
];

/** The game's kinds, over what each act's cases come as. */
export const jobsOf = (of: Jobs["of"]): Jobs => ({ kinds: Object.fromEntries(kinds.map((k) => [k.id, k])), of, man: [GOON, FLATFOOT, MASKED_GUEST], hard: GRUDGE });
