// Act two, the King's Stair, whole (A4, the acts rough, the act-two author, 2026-12-18): its foes (foes.ts), its
// encounters (fights.ts), and the act as the content states it, for the integrator to join to the pack.
//
// What the pack takes from here:
// - `ACT_TWO.enemies` and `ACT_TWO.cases`, in place of the caves' foes and fights in content/foes.ts and fights.ts;
// - `ACT_TWO.act` and `ACT_TWO.leads`, in place of acts.ts's act 2 (the chassis asks every act for the lead board's
//   parts; on a map run nothing reads its leads);
// - `ACT_TWO.coldOpens` and `ACT_TWO.middles`, for the map's `open` and `middle` kinds (map.ts): one of the three cold
<<<<<<< HEAD
//   opens is the act's first row, and one of the three middles its middle row on every route. Every other plain fight is the act's
=======
//   opens is the act's first row, and A Lamp on the Stair its middle row on every route. Every other plain fight is the act's
>>>>>>> b12733fcb6
//   `hollow` pool, and both harder fights its `vein` pool (core run/map.ts `kindPools`).

import type { ActDef, CaseDef, CaseId, EnemyDef, LeadDef, LeadId, LeadKind } from "../../../../packages/core/src/index.ts";
import { leadId } from "../../../../packages/core/src/index.ts";
import type { ActTwoFight } from "./fights.ts";
import { ACT_TWO_CASES, FIGHTS_TWO, fightsIn, nameOf } from "./fights.ts";
import type { InActTwo } from "./foes.ts";
import { ACT_TWO_ENEMIES, FOES_TWO, nameTwo } from "./foes.ts";

/** The act's title: its place's name (content/fights.ts `PLACE_NAMES.salt`). */
export const ACT_TWO_NAME = "The King's Stair";

/** Days a lead stays open on Regular (content/acts.ts). */
const LIFESPAN = 6;

/** A fight's lead id: the probe pack's by its number (`delve_lead_9`), the act's own by its piece (`delve_lead_a2_lake`). */
function leadIdOf(f: ActTwoFight): LeadId {
  const n = /^delve_fight_(\d+)$/.exec(f.id);
  return leadId(n === null ? `delve_lead_${f.id.replace(/^delve_/, "")}` : `delve_lead_${n[1]}`);
}

/** What a lead holds, as the board shows it after its title: its foes, each named once with a count, then its second wave. */
function holds(f: ActTwoFight): string {
  const named = (keys: readonly InActTwo[]): string => {
    const counts = new Map<string, number>();
    for (const k of keys) counts.set(nameTwo(k), (counts.get(nameTwo(k)) ?? 0) + 1);
    return [...counts].map(([name, n]) => (n === 1 ? name : `${name} x${n}`)).join(", ");
  };
  return f.then === undefined ? named(f.foes) : `${named(f.foes)}, then ${named(f.then)}`;
}

const leadOf = (f: ActTwoFight, kind: LeadKind, id: LeadId = leadIdOf(f)): LeadDef => ({
  id, act: 2, kind, title: nameOf(f), text: holds(f), lifespan: LIFESPAN, cold: { cold: "vanish" }, target: { kind: "case", case: f.id }, reads: [],
});

const opens = fightsIn("cold-open");
const middles = fightsIn("midpoint");
const boss = fightsIn("boss")[0]!;
const street = leadOf(opens[0]!, "street", leadId("delve_street_2"));
const midLead = leadOf(middles[0]!, "midpoint");
const eliteLeads = fightsIn("elite").map((f) => leadOf(f, "elite"));
const poolLeads = fightsIn("pool").map((f) => leadOf(f, "pool"));

const act: ActDef = {
  act: 2,
  name: ACT_TWO_NAME,
  coldOpens: opens.map((f) => f.id) as [CaseId, ...CaseId[]],
  boss: { variants: [], fallback: boss.id },
  midpoint: midLead.id,
  elites: eliteLeads.map((l) => l.id) as [LeadId, ...LeadId[]],
  pool: poolLeads.map((l) => l.id),
  street: [street.id],
};

export type ActTwo = {
  readonly enemies: readonly EnemyDef[];
  readonly cases: readonly CaseDef[];
  readonly act: ActDef;
  readonly leads: readonly LeadDef[];
  /** The map's `open` kind's cases in this act: a run meets one. */
  readonly coldOpens: readonly CaseId[];
  /** The map's `middle` kind's cases in this act: a run meets one. */
  readonly middles: readonly CaseId[];
};

/**
 * The act's story pieces, a drop-in for the bible's `act2` (scenes.ts): the integrator swaps bible/story.ts's list for it.
 */
export { ACT_TWO_SCENES } from "./scenes.ts";

export const ACT_TWO: ActTwo = {
  enemies: ACT_TWO_ENEMIES,
  cases: ACT_TWO_CASES,
  act,
  leads: [street, midLead, ...eliteLeads, ...poolLeads],
  coldOpens: act.coldOpens,
  middles: middles.map((f) => f.id),
};

export { FIGHTS_TWO, FOES_TWO };
