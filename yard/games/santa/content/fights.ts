// Who stands in which house.

import type { CaseDef, LeadDef } from "../../../packages/core/src/index.ts";
import { caseId, enemyId, leadId } from "../../../packages/core/src/index.ts";

const fight = (id: string, name: string, tier: CaseDef["tier"], ...foes: string[]): CaseDef => ({
  id: caseId(id), name, act: 1, tier, street: false,
  place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
  enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })),
  // The rest of a case is the first game's; a plain fight has none of it.
  opening: null, people: [], waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [],
});
export const FIGHTS: readonly CaseDef[] = [
  fight("first", "The Flat over the Bakery", "normal", "flaky"),
  fight("clock", "The Hall Clock", "normal", "cron"),
  fight("puddle", "The Bathroom Floor", "normal", "leak"),
  fight("cellar", "The Cellar Stairs", "normal", "zombie", "zombie"),
  fight("both", "The Night Kitchen", "normal", "flaky", "leak"),
  fight("legacy", "The Old House", "boss", "legacy"),
];

// A run on a map shows no leads, but the act's type asks for a midpoint, an elite, a pool and a street lead.
const lead = (kind: LeadDef["kind"], target: string): LeadDef => ({ id: leadId(kind), act: 1, kind, title: kind, text: kind, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(target) }, reads: [] });
export const LEADS: readonly LeadDef[] = [lead("midpoint", "clock"), lead("elite", "cellar"), lead("pool", "puddle"), lead("street", "both")];
