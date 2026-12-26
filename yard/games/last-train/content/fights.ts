// The game's fights, made of their rows (fights/, one file for each act). Each is a case won by clearing the room (no
// step: `beats: []`), named as the story names its scene (bible/story.ts), with its trouble mark (`mech.train.trouble`;
// L23), shown on its stop of the chart before the stop is chosen in the story's words (`marks`, story strings chart/mark;
// LN360); the Hangman Express's close brings the back car home (`bringsBackCar`, LN286, promise 23). Its way out, where
// Daisy says it, is the case's closing line (`told`).
//
// They are dealt on the chart of the line (content/map.ts) by their row's kind: an act opens on one of its `open` fights,
// deals its `plain` ones on Fight stops and its `hard` ones on Hard fight stops, and ends on its boss. One that is `alone`
// is on no chart (content/starts.ts). Each stands no lower than the story's row for it (`OWN_ROWS`, the chart's `caseRows`).
//
// Core's act still names leads (rules 106 to 122): each act names its fights' leads as the lead board did, and a run on
// the chart reads none of them.

import type { ActDef, BossDef, CaseDef, CaseId, EnemySlot, LeadDef, LeadId, LeadKind, NonEmpty } from "../../../packages/core/src/index.ts";
import { leadId } from "../../../packages/core/src/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import type { CaseData, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { FightRow } from "./fights/rows.ts";
import type { ActNo, FightKey, FoeKey } from "./keys.ts";
import { startOf } from "./foes.ts";
import { DEALT_FIGHTS, FIGHTS, FIGHT_KEYS, fight, fightsOf, foe } from "./keys.ts";
import { seamsOf } from "./seams.ts";

export { fightsOf };

/** The foes in each fight's room, in board order. */
export const ROOMS = Object.fromEntries(FIGHT_KEYS.map((key) => [key, FIGHTS[key].room.map((f) => (typeof f === "string" ? f : f.foe))])) as unknown as Readonly<Record<FightKey, NonEmpty<FoeKey>>>;

/** The foes in it on Hard: the room's, then who else comes there (rows.ts `onHard`). */
export const HARD_ROOMS = Object.fromEntries(FIGHT_KEYS.map((key) => [key, [...ROOMS[key], ...(FIGHTS[key].onHard ?? []).map((x) => x.foe)]])) as unknown as Readonly<Record<FightKey, NonEmpty<FoeKey>>>;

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
  const data: CaseData = { trouble: f.trouble, ...(f.bringsBackCar === true ? { bringsBackCar: true as const } : {}) };
  // Two of a kind start a move apart (foes.ts `startOf`), unless the room says where one starts.
  const slot = (one: FightRow["room"][number], i: number): EnemySlot => {
    const k = typeof one === "string" ? one : one.foe;
    const skip = typeof one === "string" ? startOf(k, ROOMS[key].slice(0, i).filter((x) => x === k).length) : one.skip;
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
    enemies: f.room.map(slot),
    waves: [],
    ...(f.onHard === undefined ? {} : { hardWaves: [{ hardFromTheStart: true, turn: 2, enemies: f.onHard.map((x) => ({ enemy: foe(x.foe), cast: null, ownStep: null, hp: x.hp })) as unknown as NonEmpty<EnemySlot> }] }),
    scene: { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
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

/** The acts' names are the story's (story synthesis 7; the seams' act cards). */
const ACT_NAMES: Readonly<Record<ActNo, string>> = { 1: "The Low Country", 2: "The Steerworks", 3: "Over the Moon" };
const ACT_NOS: readonly ActNo[] = [1, 2, 3];

/** An act as the lead board had it: its first plain fight is its pool, its second its midpoint. `hard` is null for an act with no hard fight. */
type Board = { readonly act: ActNo; readonly name: string; readonly open: readonly FightKey[]; readonly pool: FightKey; readonly midpoint: FightKey; readonly hard: FightKey | null; readonly bosses: readonly FightKey[] };
const BOARDS: readonly Board[] = ACT_NOS.map((act): Board => {
  const [pool, midpoint] = fightsOf(act, "plain");
  return { act, name: ACT_NAMES[act], open: fightsOf(act, "open"), pool: pool!, midpoint: midpoint!, hard: fightsOf(act, "hard")[0] ?? null, bosses: fightsOf(act, "boss") };
});

/** Every lead of the three acts: each act's pool lead, midpoint, hard fight's lead and street lead. */
export const LEADS: readonly LeadDef[] = BOARDS.flatMap((b) => [lead(b.pool, "pool"), lead(b.midpoint, "midpoint"), ...(b.hard === null ? [] : [lead(b.hard, "elite")]), ...b.open.map((key) => lead(key, "street"))]);

const bossOf = (key: FightKey): BossDef => ({ variants: [], fallback: fight(key) });

/** The three acts, each with the scenes the story plays at its seams (seams.ts). */
export const ACTS: NonEmpty<ActDef> = BOARDS.map(
  (b): ActDef => ({
    ...seamsOf(b.act),
    act: b.act,
    name: b.name,
    coldOpens: b.open.map(fight) as unknown as NonEmpty<CaseId>,
    boss: bossOf(b.bosses[0]!),
    ...(b.bosses.length === 1 ? {} : { others: { bosses: b.bosses.slice(1).map(bossOf) } }),
    midpoint: leadOf(b.midpoint),
    elites: [leadOf(b.hard ?? b.pool)],
    pool: [leadOf(b.pool)],
    street: b.open.map(leadOf) as unknown as NonEmpty<LeadId>,
  }),
) as unknown as NonEmpty<ActDef>;
