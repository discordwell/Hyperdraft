// Act 3 laid over a pack (stage A4, the author of act three): what the join does to the shared tables, as one function,
// so act three's tests and the author's trial runs read the act before the integrator joins it into fights.ts, foes.ts,
// acts.ts and map.ts. It is idempotent: on a pack that already holds act three it changes nothing that reads.
//
// It sets the enemy table's Act 3 foes, replaces every Act 3 case and lead with act three's, rebuilds the act's ActDef
// (three cold opens, the middle fight, two elites, the plain pool and the late fight, the boss), and on the map gives
// the `open` kind the three cold opens, the `middle` kind the middle fight, and `caseRows` the late fight's row.

import type { ActDef, CaseId, Content, Game, LeadDef, LeadKind, MapRules } from "../../../../packages/core/src/index.ts";
import { indexById, leadId } from "../../../../packages/core/src/index.ts";
import { delveTunings } from "../../variants/index.ts";
import { ACT3_CASES, ACT3_PARTS, ACT3_PLACE_NAME } from "./fights.ts";
import { ACT3_ENEMIES } from "./foes.ts";

/** Days a lead stays open on Regular (acts.ts `LIFESPAN`); a run on the map reads no lead. */
const LIFESPAN = 6;

const keep = <T extends { readonly act: number }>(table: Readonly<Record<string, T>>): Record<string, T> => Object.fromEntries(Object.entries(table).filter(([, v]) => v.act !== 3));

/** Act 3's leads, as acts.ts makes them for the lead board, which a run on the map does not read. */
function leadsOf(): { readonly act: ActDef; readonly leads: readonly LeadDef[] } {
  const name = (id: CaseId): string => ACT3_CASES.find((c) => c.id === id)!.name;
  const lead = (id: string, kind: LeadKind, kase: CaseId): LeadDef => ({ id: leadId(id), act: 3, kind, title: name(kase), text: name(kase), lifespan: LIFESPAN, cold: { cold: "vanish" }, target: { kind: "case", case: kase }, reads: [] });
  const street = lead("delve_street_3", "street", ACT3_PARTS.coldOpens[0]);
  const mid = lead("delve_lead_a3_middle", "midpoint", ACT3_PARTS.middle);
  const elites = ACT3_PARTS.elites.map((x, i) => lead(`delve_lead_a3_elite_${i + 1}`, "elite", x));
  const pool = [...ACT3_PARTS.pool, ACT3_PARTS.late].map((x, i) => lead(`delve_lead_a3_pool_${i + 1}`, "pool", x));
  const act: ActDef = {
    act: 3,
    name: ACT3_PLACE_NAME,
    coldOpens: ACT3_PARTS.coldOpens,
    boss: { variants: [], fallback: ACT3_PARTS.boss },
    midpoint: mid.id,
    elites: elites.map((l) => l.id) as [LeadDef["id"], ...LeadDef["id"][]],
    pool: pool.map((l) => l.id),
    street: [street.id],
  };
  return { act, leads: [street, mid, ...elites, ...pool] };
}

/** The map's rules with Act 3's cold opens, middle fight and late row (map.ts `MAP`). */
function mapOf(content: Content, map: MapRules): MapRules {
  const inAct3 = (id: CaseId): boolean => content.cases[id]?.act === 3;
  const kinds = { ...map.kinds };
  const swap = (kind: string, ids: readonly CaseId[]): void => {
    const k = kinds[kind];
    if (k === undefined || k.does.does !== "fight") return;
    kinds[kind] = { ...k, does: { ...k.does, cases: [...(k.does.cases ?? []).filter((x) => !inAct3(x)), ...ids] } };
  };
  swap("open", ACT3_PARTS.coldOpens);
  swap("middle", [ACT3_PARTS.middle]);
  return { ...map, kinds, caseRows: { ...(map.caseRows ?? {}), ...ACT3_PARTS.caseRows } };
}

/** `game` with act three's Old Country in place of the pack's. */
export function withAct3(game: Game): Game {
  const c = game.content;
  const { act, leads } = leadsOf();
  const acts = c.acts.map((a) => (a.act === 3 ? act : a)) as unknown as Content["acts"];
  const content: Content = {
    ...c,
    enemies: { ...c.enemies, ...indexById(ACT3_ENEMIES) },
    cases: { ...keep(c.cases), ...indexById(ACT3_CASES) },
    leads: { ...keep(c.leads), ...indexById(leads) },
    acts,
    ...(c.map === undefined ? {} : { map: mapOf(c, c.map) }),
  };
  return { ...game, content, tunings: delveTunings(content) };
}
