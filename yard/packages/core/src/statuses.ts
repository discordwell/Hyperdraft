// Statuses as a game states them (BUILD.md X3; design-generic A5). A status is a row of the game's table: its id, the
// one behaviour it takes from core's fixed list, how it ticks, how its stacks combine, and how it reads (its name and
// the text game's note). Core's machinery (engine/statuses.ts, engine/damage.ts, the text) reads the table, never a
// status by name, so a game with a fifth status, or other words for the four, is content and not an engine change.
//
// Rule 78 for every game: stacks add, never below 0, up to the status's cap when it states one. Block and the risk
// resource are not statuses.

import type { Game } from "./rules.ts";

/** A status as content names it: any id the game's table states. */
export type StatusKey = string;

/**
 * What a status does, from core's fixed list. Each is read at one named point of the engine:
 * - `hitBonus`: each hit of its owner's attacks deals 1 more per stack (engine/damage.ts computeHit).
 * - `takesMore`: attack hits on its owner are multiplied by the game's takes-more factor (computeHit).
 * - `dealsLess`: its owner's attack hits are multiplied by the game's deals-less factor (computeHit).
 * - `overTime`: its owner loses HP equal to its stacks as its turn starts; Block does not stop it (engine/statuses.ts bleed).
 */
export type StatusBehaviour = "hitBonus" | "takesMore" | "dealsLess" | "overTime";

export const STATUS_BEHAVIOURS: readonly StatusBehaviour[] = ["hitBonus", "takesMore", "dealsLess", "overTime"];

/**
 * How a status loses stacks:
 * - `never`: it lasts the encounter.
 * - `sideEnd`: it loses 1 at the end of its owner's side's turn (rule 76's drop), unless a static keeps enemies' statuses.
 * - `afterHurt`: it loses 1 each time after it has done its damage (an `overTime` status, rule 77).
 */
export type StatusTicks = "never" | "sideEnd" | "afterHurt";

export type StatusDef = {
  readonly id: StatusKey;
  readonly behaviour: StatusBehaviour;
  readonly ticks: StatusTicks;
  /** `sideEnd` only: an enemy keeps it through the first drop after you put it on (rule 76's exception for Exposed). */
  readonly sparesFresh?: boolean;
  /** Stacks never go above this. Absent: no cap. */
  readonly cap?: number;
  /** As every text names it: "Grit". */
  readonly name: string;
  /** What it does, as the text game's note says it while it is on the board. Absent: written from its behaviour and ticks. */
  readonly note?: string;
};

/** A game's statuses in the order every list of them is shown. */
export type StatusTable = readonly StatusDef[];

/**
 * The statuses of a game that states none: the four classic behaviours, under the ids the packs written before the
 * table existed apply (the anchor, the plant, a scaffold's pack), each named by its id with a capital. A game states
 * its own table (`Game.statuses`); the first game's is in content-noir's words.ts.
 */
export const CLASSIC_STATUSES: StatusTable = [
  { id: "grit", behaviour: "hitBonus", ticks: "never", name: "Grit" },
  { id: "exposed", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Exposed" },
  { id: "shaken", behaviour: "dealsLess", ticks: "sideEnd", name: "Shaken" },
  { id: "bleeding", behaviour: "overTime", ticks: "afterHurt", name: "Bleeding" },
];

/** The table a game plays. */
export function statusTableOf(game: Pick<Game, "statuses">): StatusTable {
  return game.statuses ?? CLASSIC_STATUSES;
}

/** The table's ids sorted by what reads them, worked out once a table (the damage function runs at every hit). */
export type StatusKit = {
  readonly byBehaviour: Readonly<Record<StatusBehaviour, readonly StatusKey[]>>;
  readonly sideEnd: readonly StatusDef[];
  readonly afterHurt: ReadonlySet<StatusKey>;
  readonly byId: ReadonlyMap<StatusKey, StatusDef>;
};

const kits = new WeakMap<StatusTable, StatusKit>();

export function statusKit(table: StatusTable): StatusKit {
  let kit = kits.get(table);
  if (kit !== undefined) return kit;
  const by = (b: StatusBehaviour) => table.filter((d) => d.behaviour === b).map((d) => d.id);
  kit = {
    byBehaviour: { hitBonus: by("hitBonus"), takesMore: by("takesMore"), dealsLess: by("dealsLess"), overTime: by("overTime") },
    sideEnd: table.filter((d) => d.ticks === "sideEnd"),
    afterHurt: new Set(table.filter((d) => d.ticks === "afterHurt").map((d) => d.id)),
    byId: new Map(table.map((d) => [d.id, d])),
  };
  kits.set(table, kit);
  return kit;
}

/** The status a game's `gainGrit` operation gives the player: the first that adds to hits. */
export function hitBonusStatus(table: StatusTable): StatusKey {
  const id = statusKit(table).byBehaviour.hitBonus[0];
  if (id === undefined) throw new Error("the game states no status that adds to hits, which gainGrit gives");
  return id;
}

/** The statuses that do their bearer harm: every one of the game's table but the one that adds to his hits. */
export function harmfulStatuses(game: Pick<Game, "statuses">): StatusTable {
  const table = statusTableOf(game);
  const grit = hitBonusStatus(table);
  return table.filter((d) => d.id !== grit);
}

/** A status's name; an id the table does not state reads as itself with a capital. */
export function statusNameIn(table: StatusTable, id: StatusKey): string {
  return statusKit(table).byId.get(id)?.name ?? (id.length === 0 ? id : id.charAt(0).toUpperCase() + id.slice(1));
}

/** Why a table cannot be played, one line each; empty when it can. */
export function statusTableFaults(table: StatusTable): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const d of table) {
    if (seen.has(d.id)) out.push(`status ${d.id} is stated twice`);
    seen.add(d.id);
    if (!STATUS_BEHAVIOURS.includes(d.behaviour)) out.push(`status ${d.id} has no behaviour core knows: ${d.behaviour}`);
    if (d.ticks === "afterHurt" && d.behaviour !== "overTime") out.push(`status ${d.id} ticks after it hurts but does no damage over time`);
    if (d.sparesFresh === true && d.ticks !== "sideEnd") out.push(`status ${d.id} spares a fresh application but does not tick at the side's end`);
    if (d.cap !== undefined && (!Number.isInteger(d.cap) || d.cap < 1)) out.push(`status ${d.id} has a cap that is not a whole number of 1 or more`);
    if (d.name.trim() === "") out.push(`status ${d.id} has no name`);
  }
  return out;
}

// ---------------------------------------------------------------------------
// The classic four by key. Core's machinery reads the table above and never these; the packages outside core that
// still read a unit's statuses by key (the client's chips, the wiki, the sim's leaf) import them until the client
// shell (X5) and the leaf (Q4a) read the table too. A game with more statuses holds them in the same record at run
// time, under its own ids.

export const STATUSES = ["grit", "exposed", "shaken", "bleeding"] as const;
export type StatusId = (typeof STATUSES)[number];

/** Stacks of every status of the game, 0 when absent. Dense, in the table's order, so it clones and compares simply. */
export type Statuses = { grit: number; exposed: number; shaken: number; bleeding: number };

/**
 * A game's own status id where content's types still name the classic four (an operation's `status`, a count's, a
 * condition's, a trigger's). The client and the wiki read those fields by the four's keys until the client shell (X5)
 * widens them; this is the one door a game's own id goes through, and the game's table must state it.
 */
export function ownStatus(id: StatusKey): StatusId {
  return id as StatusId;
}

/** A unit's stacks read by any status's id: what core's machinery reads a `Statuses` as. */
export type StatusStacks = { [id: StatusKey]: number };

/** Every status of the table at 0 stacks, in the table's order (the classic four when no table is given). */
export function noStatuses(table: StatusTable = CLASSIC_STATUSES): Statuses {
  const out: StatusStacks = {};
  for (const d of table) out[d.id] = 0;
  return out as Statuses;
}
