// The words the foes are written in. A foe is its moves, the order they come in, and the lunge it makes when it smells a
// moult (mechanics/moult.ts): every foe with a move that is no attack has one. A rule of a foe's own is a name in
// mechanics/beasts.ts.

import type { ActionDef, CaseDef, CaseTier, EnemyDef, Op, PatternDef } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId } from "../../../../packages/core/src/index.ts";

export const strikes = (amount: number, times = 1): Op => ({ op: "attack", amount, times });
export const plates = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
export const grows = (n: number): Op => ({ op: "applyStatus", status: "grit", stacks: n, target: { sel: "self" } });
export const allGrow = (n: number): Op => ({ op: "applyStatus", status: "grit", stacks: n, target: { sel: "allEnemies" } });
export const cracks = (n: number): Op => ({ op: "applyStatus", status: "exposed", stacks: n, target: { sel: "player" } });
export const numbs = (n: number): Op => ({ op: "applyStatus", status: "shaken", stacks: n, target: { sel: "player" } });
export const leaks = (n: number): Op => ({ op: "applyStatus", status: "bleeding", stacks: n, target: { sel: "player" } });

/** `how` is the blow's shape for the page: how the beast comes at her. */
export const move = (id: string, name: string, how: ActionDef["how"] | null, ...effect: Op[]): ActionDef => ({ id: actionId(id), name, effect, ...(how === null || how === undefined ? {} : { how }) });

type Order = { readonly opener?: readonly string[]; readonly cycle: readonly string[] };
type Beast = { readonly hp: number; readonly lunge?: ActionDef; readonly moves: readonly ActionDef[]; readonly order?: Order; readonly role?: EnemyDef["role"]; readonly acts?: EnemyDef["acts"] };

/** A beast: its health is Hard's. */
export function beast(id: string, name: string, b: Beast): EnemyDef {
  const order: Order = b.order ?? { cycle: b.moves.map((m) => m.id) };
  const pattern: PatternDef = {
    actions: [...b.moves, ...(b.lunge === undefined ? [] : [{ ...b.lunge, id: actionId("lunge") }])] as unknown as PatternDef["actions"],
    opener: (order.opener ?? []).map((m) => actionId(m)) as unknown as PatternDef["opener"],
    then: { kind: "cycle", order: order.cycle.map((m) => actionId(m)) as unknown as Extract<PatternDef["then"], { kind: "cycle" }>["order"] },
    swaps: [],
  };
  return { id: enemyId(id), name, acts: b.acts ?? [1], role: b.role ?? "regular", hp: Math.round(b.hp * 0.85), hardBaseHp: b.hp, triggers: [], pattern };
}

/** A fight: who stands there. */
export const fight = (act: CaseDef["act"], id: string, name: string, tier: CaseTier, ...foes: string[]): CaseDef => ({
  id: caseId(id), name, act, tier, street: false,
  place: { plate: `bg/act/${act}`, mirror: false, ways: [] },
  enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })),
  opening: null, people: [], waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [],
});
