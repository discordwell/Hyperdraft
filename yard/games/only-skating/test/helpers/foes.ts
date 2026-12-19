// One test foe for each of the parties' words to the line (unit line-foes; types.ts `LineFoeEv`, `HitFlag`), each
// saying its word on every act, and a fight for each, over a base game: line-turn's fixture until the pack lands, so
// the foes' tests wait on no act. A fight is won by clearing the room (no step) at a spot of the fight's own.

import type { ActionDef, CaseDef, EnemyDef, EnemyId, Game, Op } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById } from "../../../../packages/core/src/index.ts";
import type { PartyId, SpotShape } from "../../bible/story.ts";
import { STRONGBOX, STRONGBOX_STATUS } from "../../mechanics/line/foes.ts";
import type { HitFlag, LineFoeEv } from "../../mechanics/types.ts";
import { LINE } from "../../mechanics/types.ts";

/** A test foe's key: `tf_<what it does>`. */
export type TestFoe = LineFoeEv | HitFlag | "bite" | "seer" | "dummy";

const hit = (amount: number, flags?: readonly string[]): Op => ({ op: "attack", amount, times: 1, ...(flags === undefined ? {} : { flags }) });
const say = (ev: LineFoeEv, n: number): Op => ({ op: "mech", id: LINE, ev, n });

/** Each test foe: its party, its health and its one act, said every turn. Promise 22's driven states stand at 70, so its fights run some turns under them. */
/** `boss`: the load, whose hits grow as its words say (promise 30 reads it as a boss's growing act). */
const SPECS: Readonly<Record<TestFoe, { readonly party: PartyId; readonly hp: number; readonly act: readonly Op[]; readonly boss?: true }>> = {
  polish: { party: "keepers", hp: 70, act: [hit(4), say("polish", 1)] },
  rope: { party: "keepers", hp: 70, act: [hit(4), say("rope", 1)] },
  grab: { party: "brutes", hp: 70, act: [hit(4), say("grab", 1)] },
  whistle: { party: "officers", hp: 70, act: [hit(4), say("whistle", 1)] },
  mark: { party: "hunter", hp: 70, act: [say("mark", 10), hit(4)] },
  fee: { party: "privateers", hp: 30, act: [hit(4), say("fee", 8)] },
  heave: { party: "keepers", hp: 70, act: [hit(4), say("heave", 2)] },
  sand: { party: "keepers", hp: 70, act: [hit(4), say("sand", 6)] },
  eat: { party: "swarm", hp: 12, act: [hit(2), say("eat", 1)] },
  seize: { party: "priests", hp: 30, act: [hit(4), say("seize", 1)] },
  penance: { party: "nuns", hp: 30, act: [hit(3), say("penance", 1)] },
  load: { party: "conscripts", hp: 60, act: [hit(4), say("load", 10)], boss: true },
  squeeze: { party: "brutes", hp: 70, act: [hit(4), say("squeeze", 6), say("grab", 1)] },
  // T5 r4: it calls a dummy (20 health) and pays 20 of its own for each it called.
  wages: { party: "conscripts", hp: 60, act: [{ op: "summon", enemy: enemyId("tf_dummy"), count: 1, upTo: 2 }, say("wages", 20), hit(4)] },
  cue: { party: "troupe", hp: 30, act: [hit(4, ["cue"])] },
  loot: { party: "conscripts", hp: 30, act: [hit(5, ["loot"])] },
  example: { party: "officers", hp: 30, act: [hit(9, ["example"])] },
  bite: { party: "brutes", hp: 70, act: [hit(5), { op: "mend", amount: 5, target: { sel: "self" } }] },
  seer: { party: "seers", hp: 30, act: [hit(6)] },
  dummy: { party: "conscripts", hp: 20, act: [hit(3)] },
};
export const TEST_FOES = Object.keys(SPECS) as TestFoe[];

export const testFoe = (k: TestFoe) => enemyId(`tf_${k}`);

function foeDef(k: TestFoe): EnemyDef {
  const spec = SPECS[k];
  const act: ActionDef = { id: actionId("act"), name: `Test ${k}`, effect: spec.act, how: "fist" };
  return {
    id: testFoe(k),
    name: `Test ${k}`,
    acts: [1],
    role: spec.boss === true ? "boss" : "regular",
    hp: spec.hp,
    pattern: { actions: [act], opener: [], then: { kind: "cycle", order: [act.id] }, swaps: [] },
    triggers: [],
    mech: { [LINE]: spec.boss === true ? { party: spec.party, role: "boss" } : { party: spec.party } },
  };
}

/** A fight's key: `tc_<name>`. */
export const testFight = (name: string): string => `tc_${name}`;

/** A fight of `foes`, left to right, at `spot`, on the base game's first fight's frame. */
export function fightDef(base: Game, name: string, foes: readonly EnemyId[], spot: SpotShape): CaseDef {
  const frame = Object.values(base.content.cases)[0];
  if (frame === undefined) throw new Error("the base game has no fight to frame the test fights on");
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
    mech: { [LINE]: { spot } },
  };
}

/** The fights the foes' tests play: each foe alone at a rail, and the pairs promise 26 needs. */
function fights(base: Game): CaseDef[] {
  return [
    ...TEST_FOES.map((k) => fightDef(base, k, [testFoe(k)], "rail")),
    ...(["rope", "eat", "seize", "grab"] as const).map((k) => fightDef(base, `${k}_pair`, [testFoe(k), testFoe("dummy")], "rail")),
  ];
}

/** `base` with more fights. */
export function withFights(base: Game, more: readonly CaseDef[]): Game {
  return { ...base, content: { ...base.content, cases: { ...base.content.cases, ...indexById(more) } } };
}

/** `base` with the test foes and their fights, and the strongbox among its statuses. */
export function withTestFoes(base: Game): Game {
  const statuses = base.statuses ?? [];
  return {
    ...base,
    statuses: statuses.some((d) => d.id === STRONGBOX) ? statuses : [...statuses, STRONGBOX_STATUS],
    content: {
      ...base.content,
      enemies: { ...base.content.enemies, ...indexById(TEST_FOES.map(foeDef)) },
      cases: { ...base.content.cases, ...indexById(fights(base)) },
    },
  };
}
