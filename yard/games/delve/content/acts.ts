// The probe pack's three acts, the Fell, the Salt and the Noon Hall, on the chassis's board: the stand-in for the
// story's run layer (your own tunnels down, the house, bread), which is not built (T4 architect, open 2). Each act
// opens on its place's first fight and ends on its boss; between them the board offers the rest as leads, one followed
// a day. Its midpoint and its elite are the board's own two kinds of lead. Its street lead points at the cold open: it
// cannot be followed once that fight has closed, and a board day with no lead left to follow walks the beat and plays
// the cold open again (rule 111). There is no day off: the forge is the one raise (X4b's hub), and rest waits on bread.

import type { ActDef, CaseId, LeadDef, LeadId, LeadKind } from "../../../packages/core/src/index.ts";
import { leadId } from "../../../packages/core/src/index.ts";
import type { Place } from "../mechanics/types.ts";
import type { Fight } from "./fights.ts";
import { PLACE_NAMES, fightId, fightsOf } from "./fights.ts";

/** Each place's midpoint, by the fight's number. */
const MIDPOINT: Readonly<Record<Place, number>> = { fell: 4, salt: 11, hall: 16 };

const ACT = { fell: 1, salt: 2, hall: 3 } as const;

/** Days a lead stays open on Regular. */
const LIFESPAN = 6;

const leadOf = (f: Fight, kind: LeadKind, id: LeadId = leadId(`delve_lead_${f.n}`)): LeadDef => ({
  id, act: ACT[f.place], kind, title: f.name, text: f.name, lifespan: LIFESPAN, cold: { cold: "vanish" }, target: { kind: "case", case: fightId(f.n) }, reads: [],
});

function actOf(place: Place): { readonly act: ActDef; readonly leads: readonly LeadDef[] } {
  const fights = fightsOf(place);
  const open = fights[0]!;
  const boss = fights.find((f) => f.kind === "boss")!;
  const elite = fights.find((f) => f.kind === "elite")!;
  const mid = fights.find((f) => f.n === MIDPOINT[place])!;
  const pool = fights.filter((f) => f !== open && f !== boss && f !== elite && f !== mid);
  const street = leadOf(open, "street", leadId(`delve_street_${ACT[place]}`));
  const midLead = leadOf(mid, "midpoint");
  const eliteLead = leadOf(elite, "elite");
  const poolLeads = pool.map((f) => leadOf(f, "pool"));
  const act: ActDef = {
    act: ACT[place],
    name: PLACE_NAMES[place],
    coldOpens: [fightId(open.n)] as [CaseId],
    boss: { variants: [], fallback: fightId(boss.n) },
    midpoint: midLead.id,
    elites: [eliteLead.id],
    pool: poolLeads.map((l) => l.id),
    street: [street.id],
  };
  return { act, leads: [street, midLead, eliteLead, ...poolLeads] };
}

const BY_PLACE = (["fell", "salt", "hall"] as const).map(actOf);

/** The three acts, in order. */
export const ACTS = BY_PLACE.map((a) => a.act) as [ActDef, ActDef, ActDef];

/** Every act's leads. */
export const LEADS: readonly LeadDef[] = BY_PLACE.flatMap((a) => a.leads);
