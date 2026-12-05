// Content no bot has seen (bots-check, 2026-12-04), for checking that the bots read new content from its data as
// they read today's: the Act 1 retuning will add cards, enemies, cases and relics, and no weight may be refit
// before a bot meets them. Each thing here is written to sit beside an existing one, so a decision about it has a
// right answer a strong player would agree with: a Habit that hurts every enemy each turn, an Attack that hits
// harder than a Jab for the same energy, Snoop at no cost, an enemy that walks in when a step fills, and relics
// that do Matchbook's and Umbrella's jobs a little better. `probeGame` adds them to the reward pool, the relic
// pools and the Jungle, so whole runs meet them too (new-content.test.ts and the bots-check notes).

import type { CardDef, CardId, CaseDef, Content, EnemyDef, EnemyId, Game, Op, RelicDef, RelicId } from "@yard/core";
import { actionId, indexById, stepKey } from "@yard/core";
import { noir } from "@yard/content-noir";

const allEnemies = { sel: "allEnemies" } as const;
const chosen = { sel: "chosen" } as const;

/** A Habit: at the start of each of your turns, 3 damage to every enemy. No existing Habit fires on turnStart. */
export const PROBE_HABIT = "probe_old_grudge" as CardId;
/** An Attack: 9 damage for 1 energy (Jab is 6). */
export const PROBE_ATTACK = "probe_tire_iron" as CardId;
/** A scry card: Snoop's scry 3 and draw 1, at no cost. */
export const PROBE_SCRY = "probe_case_the_joint" as CardId;
/** The scry card without its scry, for a comparison only (never in the reward pool). */
export const PROBE_CANTRIP = "probe_cantrip" as CardId;
/** An enemy that arrives on a step's fill and swings at once: 20 HP, 7 damage every turn. */
export const PROBE_ENEMY = "probe_enforcer" as EnemyId;
/** The same enemy, but its first turn is spent looking around (as the Yard Bull's Lantern Up). */
export const PROBE_ENEMY_SLOW = "probe_lookout" as EnemyId;
/** Relics: 3 Block for every Paired draw (Matchbook gives 2); 3 Block at the start of every turn (Umbrella: 8 once). */
export const PROBE_MATCHBOOK = "probe_brass_matchbook" as RelicId;
export const PROBE_KNUCKLES = "probe_brass_knuckles" as RelicId;

const habit: CardDef = {
  id: PROBE_HABIT, name: "Old Grudge", rarity: "uncommon", archetype: "neutral", type: "habit", symbols: ["boot"],
  base: { cost: 1, keywords: [], effect: [], passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "damage", amount: 3, times: 1, target: allEnemies }] }], statics: [] } },
  upgraded: { cost: 0, keywords: [], effect: [], passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "damage", amount: 3, times: 1, target: allEnemies }] }], statics: [] } },
};

const attack: CardDef = {
  id: PROBE_ATTACK, name: "Tire Iron", rarity: "common", archetype: "neutral", type: "attack", symbols: ["boot"],
  base: { cost: 1, keywords: [], effect: [{ op: "damage", amount: 9, times: 1, target: chosen }] },
  upgraded: { cost: 1, keywords: [], effect: [{ op: "damage", amount: 12, times: 1, target: chosen }] },
};

const scryCard: CardDef = {
  id: PROBE_SCRY, name: "Case the Joint", rarity: "common", archetype: "neutral", type: "skill", symbols: ["lens"],
  base: { cost: 0, keywords: [], effect: [{ op: "scry", n: 3 }, { op: "draw", n: 1 }] },
  upgraded: { cost: 0, keywords: [], effect: [{ op: "scry", n: 4 }, { op: "draw", n: 1 }] },
};

export const cantrip: CardDef = {
  id: PROBE_CANTRIP, name: "Cantrip", rarity: "common", archetype: "neutral", type: "skill", symbols: ["lens"],
  base: { cost: 0, keywords: [], effect: [{ op: "draw", n: 1 }] },
  upgraded: { cost: 0, keywords: [], effect: [{ op: "draw", n: 1 }] },
};

function enemy(id: EnemyId, name: string, opener: "swing" | "look"): EnemyDef {
  const swing = { id: actionId("swing"), name: "Swing", effect: [{ op: "attack", amount: 7, times: 1 }] as Op[] };
  const look = { id: actionId("look_around"), name: "Look around", effect: [] as Op[] };
  return {
    id, name, acts: [1], role: "bruiser", hp: 20,
    pattern: { actions: [swing, look], opener: opener === "look" ? [look.id] : [], then: { kind: "cycle", order: [swing.id] }, swaps: [] },
    triggers: [],
  };
}

const relics: RelicDef[] = [
  { id: PROBE_MATCHBOOK, name: "Brass Matchbook", rarity: "common", passives: { triggers: [{ on: "cardDrawnPaired", when: null, effect: [{ op: "block", amount: 3 }] }], statics: [] } },
  { id: PROBE_KNUCKLES, name: "Brass Knuckles", rarity: "common", passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "block", amount: 3 }] }], statics: [] } },
];

/**
 * The Jungle under the Viaduct with `arrival` walking in (twice) when Dot's bedroll fills, as the refuter's "ja" arm,
 * on the Jungle that arm was written on: one Buzzard opening, no Scene, and the two yard bulls as one last wave on turn
 * 4 or 5 (encounter v2's batch B2, 2026-12-04, staged it with a road kid and the bulls one at a time).
 */
export function jungleWith(arrival: EnemyId): CaseDef {
  const base = noir.content.cases["the_jungle_under_the_viaduct" as keyof typeof noir.content.cases]!;
  const slot = (enemy: EnemyId) => ({ enemy, cast: null, ownStep: null });
  return {
    ...base,
    enemies: [slot("jungle_buzzard" as EnemyId)],
    waves: [{ enemies: [slot("yard_bull" as EnemyId), slot("yard_bull" as EnemyId)], turn: [4, 5] }],
    scene: { ...base.scene, pattern: null },
    beats: base.beats.map((b) => ({ ...b, steps: b.steps.map((s) => (s.key === stepKey("dots_bedroll") ? { ...s, onFill: [{ op: "summon", enemy: arrival, count: 2, upTo: null }] } : s)) })) as unknown as CaseDef["beats"],
  };
}

function withAll<K extends string, T extends { readonly id: K }>(table: Readonly<Record<K, T>>, extra: readonly T[]): Readonly<Record<K, T>> {
  const old = Object.values(table) as T[];
  return indexById<K, T>([...old.filter((x) => !extra.some((e) => e.id === x.id)), ...extra]);
}

/**
 * Noir with the probe content: the three cards in the reward pool, both relics in the relic pools, both enemies,
 * and the Jungle bringing two of `arrival` on Dot's bedroll. `cards: false` leaves the reward pool as it is.
 */
export function probeGame(opts: { arrival?: EnemyId; cards?: boolean; extraCards?: readonly CardDef[] } = {}): Game {
  const c = noir.content;
  const content: Content = {
    ...c,
    cards: withAll(c.cards, [...(opts.cards === false ? [] : [habit, attack, scryCard]), ...(opts.extraCards ?? [])]),
    relics: withAll(c.relics, relics),
    enemies: withAll(c.enemies, [enemy(PROBE_ENEMY, "Enforcer", "swing"), enemy(PROBE_ENEMY_SLOW, "Lookout", "look")]),
    cases: withAll(c.cases, [jungleWith(opts.arrival ?? PROBE_ENEMY)]),
  };
  return { content, rules: noir.rules };
}

/** For the pool's workers (task.ts GameRef): the probe game with the swinging enforcer, and with the slow lookout. */
export const probeSwing: Game = probeGame({ arrival: PROBE_ENEMY });
export const probeLook: Game = probeGame({ arrival: PROBE_ENEMY_SLOW });
