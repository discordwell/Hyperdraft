// Act 3, the King's Country, as the pack's acts and map read it (A4 r1, the integrator, 2026-12-18; from the act-three
// author's compose.ts): its ActDef with three cold opens, the middle fight, two elites, the plain pool and the late
// fight, and its boss; the leads the chassis asks every act for (a run on the map reads none); and the map's parts.

import type { ActDef, BossDef, CaseDef, CaseId, EnemySlot, LeadDef, LeadKind } from "../../../../packages/core/src/index.ts";
import { leadId } from "../../../../packages/core/src/index.ts";
import { ACT3_CASES, ACT3_PARTS, ACT3_PLACE_NAME } from "./fights.ts";
import { ACT3_ENEMIES } from "./foes.ts";
import { KINGS_DRAWN, KING_COMES } from "./ways.ts";

/** Days a lead stays open on Regular (acts.ts). */
const LIFESPAN = 6;

const caseOf = (id: CaseId): CaseDef => ACT3_CASES.find((c) => c.id === id)!;
const foeName = (id: string): string => ACT3_ENEMIES.find((e) => e.id === id)?.name ?? id;

/** What a lead holds after its title: each foe once with its count, then the wave (content/acts.ts `holds`). */
function holds(c: CaseDef): string {
  const named = (slots: readonly EnemySlot[]): string => {
    const counts = new Map<string, number>();
    for (const s of slots) counts.set(foeName(s.enemy), (counts.get(foeName(s.enemy)) ?? 0) + 1);
    return [...counts].map(([name, n]) => (n === 1 ? name : `${name} x${n}`)).join(", ");
  };
  return c.waves.length === 0 ? named(c.enemies) : `${named(c.enemies)}, then ${c.waves.map((w) => named(w.enemies)).join(", then ")}`;
}

/** A case's lead id: `delve_lead_<n>` for a numbered fight, as content/acts.ts names them. */
const leadIdOf = (id: CaseId) => leadId(id.replace(/^delve_fight_/, "delve_lead_"));

const lead = (kase: CaseId, kind: LeadKind, id = leadIdOf(kase)): LeadDef => {
  const c = caseOf(kase);
  return { id, act: 3, kind, title: c.name, text: holds(c), lifespan: LIFESPAN, cold: { cold: "vanish" }, target: { kind: "case", case: kase }, reads: [] };
};

const street = lead(ACT3_PARTS.coldOpens[0], "street", leadId("delve_street_3"));
const mid = lead(ACT3_PARTS.middles[0]!, "midpoint");
const elites = ACT3_PARTS.elites.map((x) => lead(x, "elite"));
const pool = [...ACT3_PARTS.pool, ACT3_PARTS.late].map((x) => lead(x, "pool"));

const bossAs = (fallback: CaseId): BossDef => ({ variants: [], fallback });

const act: ActDef = {
  act: 3,
  name: ACT3_PLACE_NAME,
  coldOpens: ACT3_PARTS.coldOpens,
  boss: bossAs(ACT3_PARTS.bosses[0]),
  others: { bosses: KING_COMES.slice(1).map((k) => ({ ...bossAs(k.fight), ...(KINGS_DRAWN.includes(k.way) ? {} : { undrawn: true }) })) },
  midpoint: mid.id,
  elites: elites.map((l) => l.id) as [LeadDef["id"], ...LeadDef["id"][]],
  pool: pool.map((l) => l.id),
  street: [street.id],
};

/** Act three, for the pack's shared files to join. */
export const ACT_THREE = {
  enemies: ACT3_ENEMIES,
  cases: ACT3_CASES,
  act,
  leads: [street, mid, ...elites, ...pool] as readonly LeadDef[],
  coldOpens: ACT3_PARTS.coldOpens,
  middles: ACT3_PARTS.middles,
  caseRows: ACT3_PARTS.caseRows,
} as const;
