// Who stands in which house.

import type { CaseDef, LeadDef } from "../../../packages/core/src/index.ts";
import { caseId, leadId } from "../../../packages/core/src/index.ts";
import { inAct } from "./foe.ts";
import { LAST_ACT } from "./night.ts";

const fight = inAct(1), last = inAct(LAST_ACT);

/** Three icicles on a piece of gutter: the small one falls on the first middle turn, the next on the dry one, the big one on the dry turn after. */
const GUTTER = ["timeout_small", "timeout", "timeout_big"] as const;

/** Everybody is met alone, or with one other that makes what he asks sharper: the reason stands beside it. */
export const FIGHTS: readonly CaseDef[] = [
  // The easy ones, for the first two houses.
  fight("first", "The Flat over the Bakery", "normal", ["flaky", 60]),
  fight("clock", "The Hall Clock", "normal", ["cron", 56]),

  fight("puddle", "The Bathroom Floor", "normal", "leak"),
  fight("cellar", "The Cellar Stairs", "normal", "zombie", "zombie"),
  fight("pantry", "The Goose in the Pantry", "normal", "merge", "merge2"),
  fight("door", "The Front Door", "normal", "spam"),
  // The promotion's own (the owner, 2026-12-27): alone; behind the banner one has to accept first; and signing up brings letters.
  fight("offer", "The Offer on the Table", "normal", "terms"),
  fight("consent", "The Consent Form", "normal", "cookie", ["terms", 62]),
  fight("newsletter", "The Newsletter", "normal", ["spam", 34], ["terms", 50]),
  // A drop that grows while something else has to be guarded against every other turn.
  fight("both", "The Night Kitchen", "normal", ["flaky", 34], ["leak", 50]),
  // It grows behind the tablecloth, where nobody can get at the tap.
  fight("table", "The Laid Table", "normal", "cookie", "leak"),
  // The banner is back with the reset, and the clock strikes just before.
  fight("parlour", "The Parlour", "normal", "cookie", "cron"),
  // Whoever breaks an icicle off has it fall on what lies there.
  fight("porch", "The Porch", "normal", ...GUTTER, "zombie"),
  // He strikes his own neighbours: whatever still hangs there on the dry turn he breaks off over his own head.
  fight("landing", "The Landing", "normal", "cron", ...GUTTER),
  // Letters on the dry turn, and a hit on every other.
  fight("mat", "The Doormat", "normal", ["spam", 44], ["flaky", 32]),
  // The clock ends the one on the floor, if it lies there when it strikes.
  fight("hall", "The Long Hall", "normal", "zombie", ["cron", 42]),
  fight("attic", "The Loft", "normal", ["flaky", 36], ["flaky", 36]),

  fight("web", "The Desk by the Wall", "elite", "heisenbug"),
  // Nothing to spare for an icicle when only the first hit lands.
  fight("eaves", "Under the Eaves", "elite", "timeout", "timeout_big", "heisenbug"),
  fight("yard", "The Yard", "elite", "watchdog"),
  // Letters are something one can feed to a dog.
  fight("kennel", "The Dog and the Post", "elite", ["spam", 40], ["watchdog", 44]),
  // Whoever kills the one at the boiler first has fewer tokens at the clock reset; whoever does not has a test that fails harder each time.
  fight("boiler", "The Boiler Room", "elite", ["flaky", 52], "daemon"),

  fight("fireplace", "The Fireplace", "boss", "firewall"),
  fight("window", "The Big Window", "boss", "captcha"),
  fight("legacy", "The Old House", "boss", "legacy", "legacy", "legacy", "legacy"),
];
/** The last house, by what he has with him: a run is dealt one of the three as it starts. */
export const LAST_FIGHTS: readonly CaseDef[] = [
  last("krampus_list", "The Last House", "boss", "krampus_list"),
  last("krampus_basket", "The Last House", "boss", "krampus_basket", "basket"),
  last("krampus_chain", "The Last House", "boss", "krampus_chain"),
];

// A run on a map shows no leads, but the act's type asks for a midpoint, an elite, a pool and a street lead.
const lead = (kind: LeadDef["kind"], target: string): LeadDef => ({ id: leadId(kind), act: 1, kind, title: kind, text: kind, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(target) }, reads: [] });
export const LEADS: readonly LeadDef[] = [lead("midpoint", "clock"), lead("elite", "yard"), lead("pool", "puddle"), lead("street", "both")];
