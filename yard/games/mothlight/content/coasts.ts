// The three coasts: which foes meet you together, and where. No foe is in more than a third of a coast's fights, and
// each pair is picked so that one makes the other harder.

import type { ActDef, ActNo, BossDef, CaseDef, CaseId, EnemyId, LeadDef } from "../../../packages/core/src/index.ts";
import { caseId, leadId } from "../../../packages/core/src/index.ts";
import { cast, enemies } from "./foes.ts";

export { enemies };
export const fights: CaseDef[] = [];
export const leads: LeadDef[] = [];

const nameOf = (id: EnemyId): string => enemies.find((e) => e.id === id)!.name;

/** "3 Sprats + Bellows". */
function crowd(foes: readonly EnemyId[]): string {
  const kinds = [...new Set(foes)];
  return kinds.map((id) => {
    const n = foes.filter((f) => f === id).length;
    return n === 1 ? nameOf(id) : `${n} ${nameOf(id)}s`;
  }).join(" + ");
}

type Kind = "open" | "midpoint" | "elite" | "pool" | "street" | "boss";
type Fight = { readonly kind: Kind; readonly key: string; readonly title: string; readonly foes: readonly EnemyId[]; readonly gold?: number };
const of = (kind: Kind) => (key: string, title: string, foes: readonly EnemyId[], gold?: number): Fight => ({ kind, key, title, foes, ...(gold === undefined ? {} : { gold }) });
const open = of("open"), middle = of("midpoint"), hard = of("elite"), pool = of("pool"), street = of("street"), boss = of("boss");

function coast(act: ActNo, name: string, ...list: readonly Fight[]): ActDef {
  const cases = new Map<Fight, CaseId>();
  for (const f of list) {
    const id = caseId(`moth_${act}_${f.key}`);
    cases.set(f, id);
    fights.push({
      id, name: f.title, act, tier: f.kind === "elite" || f.kind === "boss" ? f.kind : "normal", street: false,
      place: { plate: `bg/district/moth_${act}_coast`, mirror: false, ways: [] }, opening: null, people: [],
      enemies: f.foes.map((enemy) => ({ enemy, cast: null, ownStep: null })), waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null,
      // The extra gold is said on the lead, before the harder fight is chosen.
      onClose: f.gold === undefined ? [] : [{ op: "reward", grant: { grant: "gold", amount: f.gold } }], followUps: [],
    });
    if (f.kind === "open" || f.kind === "boss") continue;
    leads.push({
      id: leadId(id), act, kind: f.kind, title: f.title, text: `${crowd(f.foes)}${f.gold === undefined ? "" : ` · +${f.gold} gold`}`,
      lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: id }, reads: [],
    });
  }
  const all = (kind: Kind) => list.filter((f) => f.kind === kind).map((f) => cases.get(f)!) as [CaseId, ...CaseId[]];
  const asLeads = (kind: Kind) => all(kind).map((id) => leadId(id)) as [LeadDef["id"], ...LeadDef["id"][]];
  const [first, ...others] = all("boss").map((fallback): BossDef => ({ variants: [], fallback }));
  return {
    act, name, coldOpens: all("open"), boss: first!, ...(others.length === 0 ? {} : { others: { bosses: others } }),
    midpoint: asLeads("midpoint")[0], elites: asLeads("elite"), pool: asLeads("pool"), street: asLeads("street"),
  };
}

const [a, b, c] = [cast[1], cast[2], cast[3]];

export const acts = [
  coast(1, "Glass Harbour",
    open("shore", "Glass Harbour", [a.bottlecap]),
    open("slip", "The Slipway", [a.clam]),
    middle("pier", "Broken Pier", [a.bollard, a.bottlecap]),
    pool("mast", "Crow's Nest", [a.thief]),
    pool("pool", "Tide Pools", [a.dewbell, a.dewbell]),
    pool("nets", "Drying Nets", [a.sprat, a.sprat, a.sprat]),
    pool("steps", "Harbour Steps", [a.seal]),
    pool("lock", "The Lock", [a.clam, a.dewbell]),
    pool("jetty", "Old Jetty", [a.bollard, a.thief], 12),
    pool("buoys", "Marker Buoys", [a.bellows, a.sprat, a.sprat], 12),
    pool("reef", "White Reef", [a.seal, a.dewbell], 25),
    street("shoal", "The Shoal", [a.bellows]),
    hard("deep", "Deep Channel", [a.ray]),
    hard("lamps", "Harbour Mouth", [a.port, a.starboard]),
    hard("cellar", "Lamp Store", [a.snuffer]),
    boss("beacon", "Strike the Match", [a.king])),
  coast(2, "The Drowned Choir",
    open("shore", "The Drowned Choir", [b.barnacle]),
    open("porch", "The Porch", [b.gargoyle]),
    middle("pier", "Fallen Arch", [b.barnacle, b.chime]),
    pool("mast", "Weathercock", [b.gull]),
    pool("pool", "Choir Stalls", [b.chorister, b.chorister, b.chorister]),
    pool("font", "The Font", [b.leech, b.acolyte]),
    pool("nave", "The Nave", [b.beadle, b.barnacle]),
    pool("crypt", "The Crypt", [b.effigy, b.chime]),
    pool("aisle", "Side Aisle", [b.acolyte, b.beadle], 12),
    pool("jetty", "Bell Loft", [b.gull, b.chime], 12),
    pool("reef", "The Tombs", [b.effigy, b.gargoyle], 25),
    street("shoal", "The Shoal", [b.leech]),
    hard("deep", "Organ Pit", [b.ray]),
    hard("window", "West Window", [b.window]),
    hard("stalls", "First Rehearsal", [b.precentor, b.chorister, b.chorister]),
    boss("beacon", "Wake the Choir", [b.mother]),
    boss("organ", "All the Stops", [b.organ])),
  coast(3, "Midnight Sound",
    open("shore", "Midnight Sound", [c.pearl]),
    open("lure", "One Small Light", [c.angler]),
    middle("pier", "Last Pier", [c.pearl, c.moon]),
    pool("mast", "Dead Mast", [c.heron]),
    pool("pool", "Moon Pools", [c.moon, c.moon]),
    pool("lights", "Two Lights", [c.angler, c.gloam]),
    pool("trench", "The Trench", [c.urchin, c.lamprey]),
    pool("wreck", "The Wreck", [c.weight, c.urchin]),
    pool("kelp", "Black Kelp", [c.lamprey, c.gloam], 12),
    pool("jetty", "Cold Mooring", [c.heron, c.moon], 12),
    pool("reef", "Anchor Ground", [c.weight, c.heron], 25),
    street("shoal", "The Shoal", [c.gloam]),
    hard("deep", "Noon Hole", [c.ray]),
    hard("compass", "The Still Point", [c.dial]),
    hard("wake", "The Wake", [c.mourner, c.moon]),
    boss("beacon", "Call Them Home", [c.eclipse]),
    boss("light", "The Light That Walks", [c.lighthouse])),
] as const;
