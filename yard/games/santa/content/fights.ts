// Who stands in which house.

import type { CaseDef, EnemyId, EnemySlot, LeadDef } from "../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, leadId } from "../../../packages/core/src/index.ts";

type Slot = Partial<EnemySlot> & { readonly enemy: EnemyId };
const who = (id: string, more: Partial<EnemySlot> = {}): Slot => ({ ...more, enemy: enemyId(id) });
const fight = (id: string, name: string, tier: CaseDef["tier"], ...foes: readonly (string | Slot)[]): CaseDef => ({
  id: caseId(id), name, act: 1, tier, street: false,
  place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
  enemies: foes.map((f) => ({ cast: null, ownStep: null, ...(typeof f === "string" ? { enemy: enemyId(f) } : f) })),
  // The rest of a case is the first game's; a plain fight has none of it.
  opening: null, people: [], waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [],
});

/** A row of icicles that fall one after the other, from the second turn on. */
const row = (n: number): readonly Slot[] => Array.from({ length: n }, (_, i) => who("icicle", { skip: 2 - i }));
/** A goose: its second head is always one move on. */
const goose = [who("goose"), who("goose", { opensOn: actionId("eat") })] as const;

/** Everybody is met alone, or with one other that makes what he asks sharper: the reason stands beside it. */
export const FIGHTS: readonly CaseDef[] = [
  // The easy ones, for the first two houses.
  fight("first", "The Flat over the Bakery", "normal", "flaky"),
  fight("clock", "The Hall Clock", "normal", "cron"),

  fight("puddle", "The Bathroom Floor", "normal", "leak"),
  fight("cellar", "The Cellar Stairs", "normal", "zombie", "zombie"),
  fight("pantry", "The Goose in the Pantry", "normal", ...goose),
  fight("door", "The Front Door", "normal", "spam"),
  // A drop that grows while something else has to be guarded against every other turn.
  fight("both", "The Night Kitchen", "normal", "flaky", "leak"),
  // It grows behind the tablecloth, where nobody can get at the tap.
  fight("table", "The Laid Table", "normal", "banner", "leak"),
  // The banner is back with the reset, and the clock strikes just before.
  fight("parlour", "The Parlour", "normal", "banner", "cron"),
  // Whoever breaks an icicle off has it fall on what lies there.
  fight("porch", "The Porch", "normal", ...row(3), "zombie"),
  // He strikes his own neighbours: whatever still hangs there on the dry turn he breaks off over his own head.
  fight("landing", "The Landing", "normal", "cron", ...row(3)),
  // Letters on the dry turn, and a blow on every other.
  fight("mat", "The Doormat", "normal", "spam", "flaky"),
  // The clock ends the one on the floor, if it lies there when it strikes.
  fight("hall", "The Long Hall", "normal", "zombie", "cron"),
  fight("attic", "The Loft", "normal", "flaky", "flaky"),

  fight("web", "The Desk by the Wall", "elite", "heisenbug"),
  // Nothing to spare for an icicle when only the first blow lands.
  fight("eaves", "Under the Eaves", "elite", ...row(2), "heisenbug"),
  fight("yard", "The Yard", "elite", "watchdog"),
  // Letters are something one can feed to a dog.
  fight("kennel", "The Dog and the Post", "elite", "spam", "watchdog"),
  fight("boiler", "The Boiler Room", "elite", "flaky", "leak", "daemon"),

  fight("fireplace", "The Fireplace", "boss", "firewall"),
  fight("window", "The Big Window", "boss", "captcha"),
  fight("legacy", "The Old House", "boss", "legacy", "legacy", "legacy", "legacy"),
];

// A run on a map shows no leads, but the act's type asks for a midpoint, an elite, a pool and a street lead.
const lead = (kind: LeadDef["kind"], target: string): LeadDef => ({ id: leadId(kind), act: 1, kind, title: kind, text: kind, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(target) }, reads: [] });
export const LEADS: readonly LeadDef[] = [lead("midpoint", "clock"), lead("elite", "yard"), lead("pool", "puddle"), lead("street", "both")];
