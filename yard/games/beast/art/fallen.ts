// The fallen on a room's floor (T7 round 10, the fallen unit, 2026-12-15): which rooms of a run hold the Site's dead
// staff, and who each was, for the fight page to draw lying on the floor with a tooltip of their viewer status
// (client/fallen.tsx). The game's data, read by the page alone: no rule, card, count or check of play reads it, and it
// rolls on its own key, never on a run's rolls, so a fight plays the same with the fallen and without them (LN206, LN208).
// Their pictures are the 3D redo's (LN193): until then the art table stands each role in (`fallen/<role>`).
//
// 2026-12-13, beast LN203, the owner: "On the floor in occasional Beast rooms, you can see fallen D-class personnel,
// scientists, soldiers, mostly just at the beginning but occasionally later on."
// 2026-12-13, beast LN205, the owner: "Every time you hover over a body, it will tell you their status, their viewer
// status: how many of your videos they liked and whether they were a subscriber or not."
// 2026-12-13, beast LN207 (the row's rule): no text a player reads says the fallen serve no purpose in play.
//
// Self-contained: the art folder's own project (tsconfig.json here) compiles this file and cannot read the client's
// React types, so the shapes are written here and client/fallen.tsx holds them to the client's `FallenIn`.

/** Who lies on the floor (LN203). */
export const FALLEN_ROLES = ["dclass", "scientist", "soldier"] as const;
export type FallenRole = (typeof FALLEN_ROLES)[number];

/** One person on a room's floor: the client's `Fallen` (client/shape.tsx). */
export type FallenPerson = {
  /** `fallen:<n>`, n from 1: the figure's id on the stage, the same for the room every time. */
  readonly id: string;
  readonly role: FallenRole;
  /** Who they were, as the Site's badge says it: "D-4471", "Dr. Pell, Research", "Sergeant Haskell, Night Shift". */
  readonly who: string;
  /** How many of the Beast's videos they liked, and whether they were a subscriber (LN205). */
  readonly liked: number;
  readonly subscribed: boolean;
  /** Where on the floor, as a share of the stage's width from its left: a spot of its own, apart from the others'. */
  readonly at: number;
};

/**
 * The chance a room holds anyone: in each of Act 1's first three rooms by the plan's row, the cold open first, and in
 * every other room. Rows 1 to 3 hold about three in four of a run's fallen (test/fallen.test.tsx reads it).
 */
export const FIRST_ROOMS: readonly number[] = [0.9, 0.7, 0.5];
export const LATER = 0.12;

/** The most videos one of them liked. */
export const LIKED_MOST = 300;

/** The floor's spots, as shares of the stage's width: each body takes one, a little either side of it. */
const SPOTS: readonly number[] = [0.06, 0.28, 0.5, 0.72, 0.94];
const JITTER = 0.02;

/** Invented names: none is the Foundation's, the cast's (Nan, Gus, Ruth) or on the research's belongs lists. */
const SURNAMES: readonly string[] = [
  "Pell", "Haskell", "Okafor", "Venn", "Marsh", "Doyle", "Kowalczyk", "Brennan", "Adeyemi", "Holt", "Sato", "Ferreira",
  "Lund", "Whitlock", "Nakamura", "Abbott", "Moreau", "Petrov", "Varga", "Ibarra", "Tull", "Grieve", "Osei", "Hardy",
  "Fenwick", "Draper", "Kerr", "Rahman", "Achterberg", "Lindqvist",
];
const DEPARTMENTS: readonly string[] = ["Research", "Containment", "Records", "Medical"];
const RANKS: readonly string[] = ["Private", "Corporal", "Sergeant"];
/** Act 1's guards are the night shift the Counting Man found (the bible's `boss-1.harm`); later, the Site's security. */
const unitOf = (act: number): string => (act === 1 ? "Night Shift" : "Site Security");
/** A D-class number never the one a known game gave its own (the research's belongs list, genre: "d 9341"). */
const TAKEN_D = new Set([9341]);

/** A stream of rolls in [0, 1) on its own key: FNV-1a of the key, then mulberry32. Pure. */
function rolls(key: string): () => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(xs: readonly T[], r: number): T => xs[Math.min(xs.length - 1, Math.floor(r * xs.length))]!;

function badge(role: FallenRole, act: number, roll: () => number): string {
  switch (role) {
    case "dclass": {
      const n = 1000 + Math.floor(roll() * 9000);
      return `D-${TAKEN_D.has(n) ? n + 1 : n}`;
    }
    case "scientist":
      return `Dr. ${pick(SURNAMES, roll())}, ${pick(DEPARTMENTS, roll())}`;
    case "soldier":
      return `${pick(RANKS, roll())} ${pick(SURNAMES, roll())}, ${unitOf(act)}`;
  }
}

/**
 * The fallen in a fight's room: from the run's seed, the act, the plan's row (the bible's: 1 the cold open, the stop's
 * row plus one; 0 off the plan) and the case. The same every time for the same four; most in Act 1's first rooms, now and
 * then one later (LN203).
 */
export function fallenIn(runSeed: number, act: number, row: number, caseId: string): readonly FallenPerson[] {
  const roll = rolls(`fallen|${runSeed >>> 0}|${act}|${row}|${caseId}`);
  const first = act === 1 && row >= 1 && row <= FIRST_ROOMS.length;
  if (roll() >= (first ? FIRST_ROOMS[row - 1]! : LATER)) return [];
  const u = roll();
  const count = first ? 1 + (u < 0.55 ? 1 : 0) + (u < 0.2 ? 1 : 0) : 1 + (u < 0.15 ? 1 : 0);
  const free = [...SPOTS];
  const spots: number[] = [];
  for (let i = 0; i < count; i++) spots.push(free.splice(Math.floor(roll() * free.length), 1)[0]!);
  spots.sort((a, b) => a - b);
  const said = new Set<string>();
  return spots.map((spot, i): FallenPerson => {
    const role = pick(FALLEN_ROLES, roll());
    let who = badge(role, act, roll);
    // Two people of one room never wear one badge.
    for (let tries = 0; said.has(who) && tries < 8; tries++) who = badge(role, act, roll);
    said.add(who);
    const liked = roll() < 0.2 ? 0 : Math.floor(Math.exp(roll() * Math.log(LIKED_MOST + 1)));
    const subscribed = roll() < 0.2 + 0.6 * Math.min(1, liked / 100);
    const at = Math.min(1, Math.max(0, spot + (roll() - 0.5) * 2 * JITTER));
    return { id: `fallen:${i + 1}`, role, who, liked: Math.min(LIKED_MOST, liked), subscribed, at };
  });
}
