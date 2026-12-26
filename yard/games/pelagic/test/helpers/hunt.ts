// A made-up hunt beside the pack's own: a hunter whose turns a test writes out, in the shapes content/foes.ts builds the
// pack's in.

import type { ActionDef, CaseDef, EnemyDef, Game, Json, Op } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById } from "../../../../packages/core/src/index.ts";
import { fallTuning } from "../../mechanics/fall/tuning.ts";
import type { FallCase, FallFoe, HitFlag } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";

/** The key of the made-up fight, and its hunter. */
export const HUNT = "test_hunt";
export const HUNTER = enemyId("test_hunter");

export const strike = (n: number, ...flags: HitFlag[]): Op => ({ op: "attack", amount: n, times: 1, ...(flags.length === 0 ? {} : { flags }) });
export const grow = (n: number): Op => ({ op: "mech", id: FALL, ev: "grow", n });

/** What the hunter does in one turn. */
type Turn = readonly Op[];
export type TestHunt = {
  /** Its turns from turn 1, one each, until its frenzy; then the frenzy's, round and round. */
  readonly turns: readonly Turn[];
  readonly frenzy: readonly [Turn, ...Turn[]];
};

function hunterOf(h: TestHunt): EnemyDef {
  const named = (what: string, all: readonly Turn[]): ActionDef[] => all.map((effect, i) => ({ id: actionId(`${what}_${i + 1}`), name: `${what}_${i + 1}`, effect: [...effect], how: "bite" }));
  const turns = named("turn", h.turns);
  const [first, ...more] = named("frenzy", h.frenzy);
  const data: FallFoe = { role: "hunter", family: "teeth", power: 0, stages: { hunts: 2, frenzies: turns.length + 1, grow: 1 } };
  return {
    id: HUNTER, name: "Test Hunter", acts: [1], role: "elite", hp: 200,
    pattern: { actions: [first!, ...more, ...turns], opener: turns.map((a) => a.id), then: { kind: "cycle", order: [first!.id, ...more.map((a) => a.id)] }, swaps: [] },
    triggers: [], mech: { [FALL]: data as unknown as Json },
  };
}

/** `base` with this hunt beside its own, and a draw of two cards a turn, so that what a row counts in her hand moves with no tuning of the game's. */
export function withHunt(base: Game, h: TestHunt): Game {
  const own: FallCase = { arrivals: {} };
  const fight: CaseDef = {
    id: caseId(HUNT), name: "Test Hunt", mech: { [FALL]: own as unknown as Json }, act: 1, tier: "elite", street: false,
    place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [], enemies: [{ enemy: HUNTER, cast: null, ownStep: null }], waves: [],
    scene: { name: "Test", pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [],
  };
  const draw = { ...fallTuning(base).draw, perTurn: 2 };
  const tuning = { ...base.content.tuning, mech: { [FALL]: { ...fallTuning(base), draw } } };
  return { ...base, content: { ...base.content, tuning, enemies: { ...base.content.enemies, ...indexById([hunterOf(h)]) }, cases: { ...base.content.cases, ...indexById([fight]) } } };
}
