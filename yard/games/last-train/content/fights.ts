// The game's fights (content/keys.ts `FIGHTS`), dealt on the chart of the line (content/map.ts), but for the Slag Run,
// which is opened alone (content/starts.ts). Each fight is a case won by clearing the room (no step: `beats: []`), named as
// the story names its scene (bible/story.ts), with its trouble mark (`mech.train.trouble`; synthesis 10.4, L23), shown on
// its stop of the chart before the stop is chosen in the story's words (`marks`, story strings chart/mark; LN360); the
// Hangman Express's close brings the back car home (`bringsBackCar`, LN286, promise 23). Its way out, where Daisy says
// it, is the case's closing line (`told`).
//
// Each act has one cold open (Act 1's Heelers; Act 2's Rail Gang, section 9's fight; Act 3's Outriders), the one stop
// of the chart's first row; two plain fights, dealt on its Fight stops; a hard fight in Acts 1 and 3 (the Brand
// Inspector, the Drovers), dealt on its Hard fight stops (Act 2 has none, 12.5); and its boss at the end of the line.
// Each piece stands no lower than the story's row for it (`OWN_ROWS`, the chart's `caseRows`).
//
// Core's act still names leads (rules 106 to 122): each act names its fights' leads as the lead board did, and a run on
// the chart reads none of them.

import type { ActDef, CaseDef, CaseId, EnemySlot, LeadDef, LeadId, LeadKind, NonEmpty } from "../../../packages/core/src/index.ts";
import { leadId } from "../../../packages/core/src/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import type { CaseData, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { FightKey, FoeKey } from "./keys.ts";
import { startOf } from "./foes.ts";
import { DEALT_FIGHTS, FIGHTS, FIGHT_KEYS, fight, foe } from "./keys.ts";
import { seamsOf } from "./seams.ts";

/** The foes in each fight's room, in board order. */
export const ROOMS: Readonly<Record<FightKey, NonEmpty<FoeKey>>> = {
  a1_gate: ["yard_bull"],
  a1_heelers: ["heeler", "heeler"],
  a1_rustlers: ["rustler", "rustler"],
  a1_inspector: ["brand_inspector"],
  // The engine first, so the train's hits land on it and breaking the hook takes played attacks (10.1).
  a1_hangman: ["hangman", "hook_car"],
  a2_gang: ["rail_gang"],
  a2_committee: ["committee_man", "committee_man"],
  a2_repo: ["repo_man", "committee_man"],
  a2_slag: ["slag_ladle", "slag_ladle"],
  a2_town: ["company_town"],
  a3_ties: ["tie_burner"],
  a3_outriders: ["outrider", "outrider"],
  a3_coyotes: ["coyote", "coyote"],
  a3_drovers: ["drover"],
  a3_devil: ["devil"],
};

/** The story's scene a fight plays; a key the bible lacks fails as the pack loads. */
export function sceneOf(key: FightKey): Scene {
  const s = story.scenes.find((x) => x.key === FIGHTS[key].scene);
  if (s === undefined) throw new Error(`content/fights.ts: the bible has no scene ${FIGHTS[key].scene}`);
  return s;
}

/** Where a fight's trouble comes from, as the chart marks its stop: the story's words (bible/story.ts strings chart/mark). */
export function markOf(trouble: Trouble): string {
  const said = story.strings?.find((x) => x.path === `chart/mark/${trouble}`);
  if (said === undefined) throw new Error(`content/fights.ts: the bible has no chart/mark/${trouble}`);
  return said.text;
}

/** The case a fight makes. */
export function caseDefOf(key: FightKey): CaseDef {
  const f = FIGHTS[key];
  const s = sceneOf(key);
  const id = fight(key);
  const data: CaseData = { trouble: f.trouble, ...(key === "a1_hangman" ? { bringsBackCar: true as const } : {}) };
  const told = s.close?.by === "player" && s.close.text !== "" ? s.close.text : null;
  // Two of a kind start a move apart (foes.ts `startOf`).
  const slot = (k: FoeKey, i: number): EnemySlot => {
    const skip = startOf(k, ROOMS[key].slice(0, i).filter((x) => x === k).length);
    return { enemy: foe(k), cast: null, ownStep: null, ...(skip === 0 ? {} : { skip }) };
  };
  return {
    id,
    name: s.title,
    mech: { [TRAIN]: data },
    act: f.act,
    tier: f.tier,
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: ROOMS[key].map(slot),
    waves: [],
    scene: { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    ...(told === null ? {} : { told }),
    marks: [markOf(f.trouble)],
  };
}

/** Every fight, in keys.ts's order. */
export const CASES: readonly CaseDef[] = FIGHT_KEYS.map(caseDefOf);

/**
 * Each dealt fight's own row on the chart, the lowest it may stand on, by case: the story's row for its piece less one (the
 * story counts the act's line coming in as row 0, the chart its first row of stops), the bosses aside. A piece's row is
 * where nothing it says is yet untrue (LN275; bible/story.ts's header).
 */
export const OWN_ROWS: Readonly<Record<CaseId, number>> = Object.fromEntries(
  DEALT_FIGHTS.filter((k) => FIGHTS[k].tier !== "boss").map((k) => [fight(k), Math.max(0, Math.ceil(sceneOf(k).day) - 1)] as const),
);

// ---- the acts' leads, which a run on the chart reads none of ----------------------------------------------------------

/** A lead's id: the fight it leads to. */
export const leadOf = (key: FightKey): LeadId => leadId(`lead_${key}`);

function lead(key: FightKey, kind: LeadKind): LeadDef {
  const f = FIGHTS[key];
  return { id: leadOf(key), act: f.act, kind, title: sceneOf(key).title, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: fight(key) }, reads: [] };
}

/** An act's fights, as the header says. `hard` is null for an act with no hard fight. */
type Board = { readonly act: 1 | 2 | 3; readonly name: string; readonly open: FightKey; readonly pool: FightKey; readonly midpoint: FightKey; readonly hard: FightKey | null; readonly boss: FightKey };

/** The acts' names are the story's (story synthesis 7; the seams' act cards). */
const BOARDS: readonly Board[] = [
  // The dogs open the run and the gate comes later, once there is a train to lose. Regression (two players' looks,
  // 2026-12-21): the run opened on the Yard Bull, whose Drag shuts the coupled carriages off from turn 1, so the first
  // fight was lost by coupling at all. The dogs let a train stand before they go for its back (foes.ts `heeler`).
  { act: 1, name: "The Low Country", open: "a1_heelers", pool: "a1_gate", midpoint: "a1_rustlers", hard: "a1_inspector", boss: "a1_hangman" },
  { act: 2, name: "The Steerworks", open: "a2_gang", pool: "a2_committee", midpoint: "a2_repo", hard: null, boss: "a2_town" },
  { act: 3, name: "Over the Moon", open: "a3_outriders", pool: "a3_ties", midpoint: "a3_coyotes", hard: "a3_drovers", boss: "a3_devil" },
];

/** Every lead of the three acts: each act's pool lead, midpoint, hard fight's lead and street lead. */
export const LEADS: readonly LeadDef[] = BOARDS.flatMap((b) => [lead(b.pool, "pool"), lead(b.midpoint, "midpoint"), ...(b.hard === null ? [] : [lead(b.hard, "elite")]), lead(b.open, "street")]);

const one = (key: FightKey): NonEmpty<CaseId> => [fight(key)];

/** The three acts, each with the scenes the story plays at its seams (seams.ts). */
export const ACTS: NonEmpty<ActDef> = BOARDS.map(
  (b): ActDef => ({
    ...seamsOf(b.act),
    act: b.act,
    name: b.name,
    coldOpens: one(b.open),
    boss: { variants: [], fallback: fight(b.boss) },
    midpoint: leadOf(b.midpoint),
    elites: [leadOf(b.hard ?? b.pool)],
    pool: [leadOf(b.pool)],
    street: [leadOf(b.open)],
  }),
) as unknown as NonEmpty<ActDef>;
