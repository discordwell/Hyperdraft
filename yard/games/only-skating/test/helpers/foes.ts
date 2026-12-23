// The parties' words on test foes of their own (unit line-foes, T4 round 4, 2026-12-20): one foe for each word a foe
// says to the line (types.ts `LineFoeEv`) and each hit word the line reads (`HitFlag`), each saying it every turn; the
// foes 4.3's plants need (a mending bite, the Forewarned, a brood at its cap); test cards of their own (a trick of each
// kind, a plain card, a Block card that joins no line), so the foes' tests name no card of the pool; and a fight for
// each foe. Laid over a base game (the fixture until the pack lands, the pack after), with the foes' statuses
// (`FOE_STATUSES`) added to its table where it lacks them.

import type { ActionCardDef, ActionDef, CardFace, CaseDef, EnemyDef, EnemyId, Game, Json, Op } from "../../../../packages/core/src/index.ts";
import { actionId, cardId, caseId, enemyId, indexById } from "../../../../packages/core/src/index.ts";
import type { PartyId, SpotShape } from "../../bible/story.ts";
import { FOE_STATUSES } from "../../mechanics/line/foes.ts";
import type { CardLine, CaseLine, FoeLine, HitFlag, Kind, LineFoeEv } from "../../mechanics/types.ts";
import { LINE, SHAPE_KIND } from "../../mechanics/types.ts";

// ---- cards ------------------------------------------------------------------------------------------------------------

/** A test card's key: `tk_<what it is>`. A trick of each kind prints one symbol for 5 points; `plain` adds 6 points; `guard` is 5 Block and joins no line. */
export const TEST_CARDS = ["spin", "grind", "hands", "flip", "plain", "guard"] as const;
export type TestCard = (typeof TEST_CARDS)[number];
export const testCard = (k: TestCard): string => `tk_${k}`;

/** Points a test trick adds, and a plain card's. */
export const TRICK_POINTS = 5;
export const PLAIN_POINTS = 6;
export const GUARD_BLOCK = 5;

function cardDef(k: TestCard): ActionCardDef {
  const trick = (k === "spin" || k === "grind" || k === "hands" || k === "flip") ? (k as Kind) : null;
  const points = trick !== null ? TRICK_POINTS : k === "plain" ? PLAIN_POINTS : 0;
  const face: CardFace =
    k === "guard"
      ? { cost: 1, keywords: [], effect: [{ op: "block", amount: GUARD_BLOCK }] }
      : { cost: 1, keywords: [], effect: [{ op: "mech", id: LINE, ev: "trick", n: points }] };
  const data: CardLine | null = k === "guard" ? null : { key: testCard(k), kind: trick, points: [points, points], symbols: trick === null ? [{}, {}] : [{ [trick]: 1 }, { [trick]: 1 }] };
  return {
    id: cardId(testCard(k)),
    name: `Test ${k[0]!.toUpperCase()}${k.slice(1)}`,
    rarity: "common",
    archetype: "neutral",
    type: trick !== null ? "attack" : "skill",
    symbols: [],
    base: face,
    upgraded: face,
    ...(data === null ? {} : { mech: { [LINE]: data as unknown as Json } }),
  } as ActionCardDef;
}

// ---- foes -------------------------------------------------------------------------------------------------------------

/** A test foe's key: `tf_<what it does>`. */
export type TestFoe = LineFoeEv | Exclude<HitFlag, `due-${string}`> | "bite" | "seer" | "dummy" | "brood" | "crawler";

const hit = (amount: number, flags?: readonly string[]): Op => ({ op: "attack", amount, times: 1, ...(flags === undefined ? {} : { flags }) });
const say = (ev: LineFoeEv, n: number): Op => ({ op: "mech", id: LINE, ev, n });

/**
 * Each test foe: its party (the word's own, synthesis 2.12; the Lantern Men are no party yet, ask T3-page-adds), its
 * health and its one act, said every turn. A load's foe is a boss (its hits grow as its words say).
 */
const SPECS: Readonly<Record<TestFoe, { readonly party: PartyId; readonly hp: number; readonly act: readonly Op[]; readonly boss?: true }>> = {
  polish: { party: "keepers", hp: 70, act: [hit(4), say("polish", 1)] },
  pocket: { party: "collectors", hp: 70, act: [hit(4), say("pocket", 1)] },
  rope: { party: "keepers", hp: 70, act: [hit(4), say("rope", 1)] },
  grab: { party: "brutes", hp: 70, act: [hit(4), say("grab", 1)] },
  whistle: { party: "officers", hp: 70, act: [hit(4), say("whistle", 1)] },
  net: { party: "hunter", hp: 70, act: [say("net", 10)] },
  fee: { party: "privateers", hp: 30, act: [hit(4), say("fee", 8)] },
  sand: { party: "keepers", hp: 70, act: [hit(4), say("sand", 6)] },
  eat: { party: "swarm", hp: 12, act: [hit(2), say("eat", 1)] },
  seize: { party: "priests", hp: 30, act: [hit(4), say("seize", 1)] },
  penance: { party: "nuns", hp: 30, act: [hit(3), say("penance", 1)] },
  mark: { party: "debtors", hp: 30, act: [hit(4), say("mark", 1)] },
  heckle: { party: "troupe", hp: 70, act: [hit(4), say("heckle", 1)] },
  frame: { party: "keepers", hp: 70, act: [hit(4), say("frame", 1)] },
  aim: { party: "hunter", hp: 70, act: [hit(9), say("aim", 15)] },
  collect: { party: "collectors", hp: 70, act: [hit(4), say("collect", 1)] },
  lift: { party: "privateers", hp: 70, act: [hit(4), say("lift", 1)] },
  load: { party: "conscripts", hp: 60, act: [hit(4), say("load", 10)], boss: true },
  // It calls a dummy (20 health) and pays 20 of its own for each it called.
  wages: { party: "conscripts", hp: 60, act: [{ op: "summon", enemy: enemyId("tf_dummy"), count: 1, upTo: 2 }, say("wages", 20), hit(4)] },
  cue: { party: "troupe", hp: 30, act: [hit(4, ["cue"])] },
  loot: { party: "conscripts", hp: 30, act: [hit(5, ["loot"])] },
  lantern: { party: "hunter", hp: 30, act: [hit(4, ["lantern"])] },
  oath: { party: "turncoats", hp: 70, act: [hit(4, ["oath"])] },
  bite: { party: "brutes", hp: 70, act: [hit(5), { op: "mend", amount: 5, target: { sel: "self" } }] },
  seer: { party: "seers", hp: 30, act: [hit(6)] },
  dummy: { party: "conscripts", hp: 20, act: [hit(3)] },
  // The Teeming's brood (4.3's "a full brood"): it calls a crawler each turn up to four, and they bite in numbers.
  brood: { party: "swarm", hp: 40, act: [{ op: "summon", enemy: enemyId("tf_crawler"), count: 1, upTo: 4 }, hit(2)] },
  crawler: { party: "swarm", hp: 8, act: [hit(2)] },
};
export const TEST_FOES = Object.keys(SPECS) as TestFoe[];

export const testFoe = (k: TestFoe): EnemyId => enemyId(`tf_${k}`);

function foeDef(k: TestFoe): EnemyDef {
  const spec = SPECS[k];
  const hits = spec.act.some((o) => o.op === "attack");
  const act: ActionDef = { id: actionId("act"), name: `Test ${k}`, effect: spec.act, ...(hits ? { how: "fist" } : {}) };
  const data: FoeLine = spec.boss === true ? { party: spec.party, role: "boss" } : { party: spec.party };
  return {
    id: testFoe(k),
    name: `Test ${k}`,
    acts: [1],
    role: spec.boss === true ? "boss" : "regular",
    hp: spec.hp,
    pattern: { actions: [act], opener: [], then: { kind: "cycle", order: [act.id] }, swaps: [] },
    triggers: [],
    mech: { [LINE]: data as unknown as Json },
  };
}

// ---- fights -----------------------------------------------------------------------------------------------------------

/** A fight's key: `tc_<name>`. */
export const testFight = (name: string): string => `tc_${name}`;

/** A fight of `foes`, left to right, at `spot` (its shape's kind alone), on the base game's first fight's frame. */
export function fightDef(base: Game, name: string, foes: readonly EnemyId[], spot: SpotShape = "rail"): CaseDef {
  const frame = Object.values(base.content.cases)[0];
  if (frame === undefined) throw new Error("the base game has no fight to frame the test fights on");
  const data: CaseLine = { spot, kinds: [SHAPE_KIND[spot]] };
  return {
    ...frame,
    id: caseId(testFight(name)),
    name: `Test ${name}`,
    tier: "normal",
    enemies: foes.map((enemy) => ({ enemy, cast: null, ownStep: null })),
    waves: [],
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    mech: { [LINE]: data as unknown as Json },
  };
}

/** The fights the foes' tests play: each foe alone at a rail, the pairs a fall needs a second foe for, and a full brood. */
function fights(base: Game): CaseDef[] {
  return [
    ...TEST_FOES.map((k) => fightDef(base, k, [testFoe(k)])),
    ...(["grab", "seize", "seer", "frame"] as const).map((k) => fightDef(base, `${k}_pair`, [testFoe(k), testFoe("dummy")])),
    fightDef(base, "brood_full", [testFoe("brood"), ...Array.from({ length: 4 }, () => testFoe("crawler"))], "floor"),
  ];
}

/** `base` with more fights. */
export function withFights(base: Game, more: readonly CaseDef[]): Game {
  return { ...base, content: { ...base.content, cases: { ...base.content.cases, ...indexById(more) } } };
}

/** `base` with the test cards, the test foes and their fights, and the foes' statuses in its table. */
export function withTestFoes(base: Game): Game {
  const statuses = base.statuses ?? [];
  const missing = FOE_STATUSES.filter((d) => !statuses.some((x) => x.id === d.id));
  return {
    ...base,
    statuses: [...statuses, ...missing],
    content: {
      ...base.content,
      cards: { ...base.content.cards, ...indexById(TEST_CARDS.map(cardDef)) },
      enemies: { ...base.content.enemies, ...indexById(TEST_FOES.map(foeDef)) },
      cases: { ...base.content.cases, ...indexById(fights(base)) },
    },
  };
}

/** A deck of test cards by key, n of each in turn. */
export const deckOf = (...parts: readonly (readonly [TestCard, number])[]): string[] => parts.flatMap(([k, n]) => Array.from({ length: n }, () => testCard(k)));
