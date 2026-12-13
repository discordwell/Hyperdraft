// The pack's three acts, The Long Meadow, The King's Stair and The Old Country (keys `fell`, `salt`, `hall`). An act's
// title is its place's name (fights.ts `PLACE_NAMES`). The run travels each act on its map (map.ts, A1): the act's
// cold open first, its middle fight on the middle row, its boss at the bottom, and its seams' cutscenes between acts.
//
// The chassis still asks every act for the lead board's parts (a cold open, a midpoint, an elite, a pool, a street),
// so each act states them; on a map run nothing reads its leads.

import type { ActDef, CaseId, LeadDef, LeadId, LeadKind } from "../../../packages/core/src/index.ts";
import { leadId } from "../../../packages/core/src/index.ts";
import type { Place } from "../mechanics/types.ts";
import type { Fight } from "./fights.ts";
import { MIDPOINT, PLACE_NAMES, fightId, fightsOf } from "./fights.ts";
import type { FoeKey } from "./foes.ts";
import { ENEMIES, foeId } from "./foes.ts";
import { cutscene } from "./told.ts";


const ACT = { fell: 1, salt: 2, hall: 3 } as const;

/** Days a lead stays open on Regular. */
const LIFESPAN = 6;

const foeName = (k: FoeKey): string => ENEMIES.find((e) => e.id === foeId(k))!.name;

/**
 * What a lead holds, as the board shows it after its title: its foes, each named once with a count ("Starving Wolf
 * x2"), and the wave the cleared room brings in. The text was the fight's name again ("The Ice Cave (elite): The Ice
 * Cave"; LN27 (2), T5 r2).
 */
function holds(f: Fight): string {
  const counts = new Map<string, number>();
  for (const k of f.foes) counts.set(foeName(k), (counts.get(foeName(k)) ?? 0) + 1);
  const list = [...counts].map(([name, n]) => (n === 1 ? name : `${name} x${n}`)).join(", ");
  return f.wave === undefined ? list : `${list}, then ${f.wave.map(foeName).join(", ")}`;
}

const leadOf = (f: Fight, kind: LeadKind, id: LeadId = leadId(`delve_lead_${f.n}`)): LeadDef => ({
  id, act: ACT[f.place], kind, title: f.name, text: holds(f), lifespan: LIFESPAN, cold: { cold: "vanish" }, target: { kind: "case", case: fightId(f.n) }, reads: [],
});

/**
 * The seams' cutscenes and the ending, from the story (story 8; ask T7-act-seam; LN40, LN47: each act's end gets a
 * picture): an act's closing plays after its boss's rewards, the next act's opening after its card, and the last act's
 * ending once the King falls. Each is one picture (`scene/<key>`) with its lines under it, two at a time; a line of the
 * ending the kit decides shows only while the kit holds its piece.
 */
// Ask G1-seam-pictures: each act's end is drawn on the picture G1 made for it (Rubble, the Door, the Last Block); the
// openings keep their scene's own key until they have one.
const SEAMS: Readonly<Record<Place, Pick<ActDef, "closing" | "opening" | "ending">>> = {
  fell: { closing: cutscene("a1.close", "panel/rubble") },
  salt: { opening: cutscene("a2.open"), closing: cutscene("a2.close", "panel/the_door") },
  hall: { opening: cutscene("a3.open"), ending: cutscene("a3.end", "panel/the_last_block") },
};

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
    ...SEAMS[place],
  };
  return { act, leads: [street, midLead, eliteLead, ...poolLeads] };
}

const BY_PLACE = (["fell", "salt", "hall"] as const).map(actOf);

/** The three acts, in order. */
export const ACTS = BY_PLACE.map((a) => a.act) as [ActDef, ActDef, ActDef];

/** Every act's leads. */
export const LEADS: readonly LeadDef[] = BY_PLACE.flatMap((a) => a.leads);
