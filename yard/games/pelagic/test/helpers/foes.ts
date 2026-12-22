// Test foes for the hunt (T4 unit fall-hunt, 2026-12-19): one foe for each of the hunt's events (Eat, Grow, Wait, a
// Call) and for each hit word (Through, Beckon, Gape, At glow), a dark hunter, and a wall of six kin, each in a fight of
// its own, joined to a game the tests already play (the fall-play unit's fixture until the pack lands). The foes are
// data in the fall's shapes (`FallFoe` on `mech.fall`), built as the pack's are, so `foesCheck` reads them as it reads
// the pack's.

import type { ActionDef, CaseDef, EnemyDef, Game, Json, Op } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById } from "../../../../packages/core/src/index.ts";
import type { FallCase, FallFoe, FoeEv, HitFlag } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";

/** A content id (core ids.ts `isContentId`): lowercase letters, digits and underscores. */
const contentKey = (...parts: readonly (string | number)[]): string => parts.map((p) => String(p).replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`).replaceAll("-", "_")).join("_");
/** A test foe's or fight's key: each starts so, so no test foe meets the fixture's or the pack's. */
export const testKey = (k: string): string => contentKey("test", k);

// ---- the hunt's moves, as the pack writes them ------------------------------------------------------------------------

export const strike = (n: number, ...flags: HitFlag[]): ActionDef => ({
  id: actionId(contentKey("strike", n, ...flags)),
  name: "Strike",
  effect: [flags.length === 0 ? { op: "attack", amount: n, times: 1 } : { op: "attack", amount: n, times: 1, flags }],
  how: "bite",
});
const fallOp = (ev: FoeEv, n: number): Op => ({ op: "mech", id: FALL, ev, n });
export const eat = (n: number): ActionDef => ({ id: actionId(contentKey("eat", n)), name: "Eat", effect: [fallOp("eat", n)] });
export const grow = (n: number): ActionDef => ({ id: actionId(contentKey("grow", n)), name: "Grow", effect: [fallOp("grow", n)] });
export const wait: ActionDef = { id: actionId("wait"), name: "Wait", effect: [fallOp("wait", 0)] };
export const call = (kin: string): ActionDef => ({ id: actionId("call"), name: "Call", effect: [{ op: "summon", enemy: enemyId(testKey(kin)), count: 1, upTo: 6 }] });

/** A foe whose moves come round in the order given. */
export function foe(key: string, name: string, hp: number, data: FallFoe, moves: readonly [ActionDef, ...ActionDef[]]): EnemyDef {
  return {
    id: enemyId(testKey(key)),
    name,
    acts: [1],
    role: data.role === "hunter" ? "elite" : "regular",
    hp,
    pattern: { actions: moves, opener: [], then: { kind: "cycle", order: [moves[0].id, ...moves.slice(1).map((m) => m.id)] }, swaps: [] },
    triggers: [],
    mech: { [FALL]: data as unknown as Json },
  };
}

const hunter = (power: number, extra: Partial<FallFoe> = {}): FallFoe => ({ role: "hunter", family: "teeth", power, ...extra });
const kin = (power: number, extra: Partial<FallFoe> = {}): FallFoe => ({ role: "kin", family: "flashes", power, ...extra });

/** The test foes, by role. */
export const FOES = {
  /** Strike 2, every turn. */
  plain: foe("plain", "Test Plain", 20, hunter(2), [strike(2)]),
  /** Strike 6, every turn. */
  heavy: foe("heavy", "Test Heavy", 20, hunter(6), [strike(6)]),
  /** Strike 2, then Strike 5: F1's deck foe shows whichever its hand plays. */
  twoStrikes: foe("two-strikes", "Test Two Strikes", 20, hunter(2), [strike(2), strike(5)]),
  /** Eat 4, then Strike 2. */
  bigEater: foe("big-eater", "Test Big Eater", 20, hunter(2), [eat(4), strike(2)]),
  /** Eat 3, then Strike 2: the hunter's bites grow its strikes (promise 8). */
  eater: foe("eater", "Test Eater", 20, hunter(2), [eat(3), strike(2)]),
  /** Grow 2, then Strike 2. */
  grower: foe("grower", "Test Grower", 20, hunter(2), [grow(2), strike(2)]),
  /** Call, then Strike 2: each Call brings one small kin. */
  caller: foe("caller", "Test Caller", 20, hunter(2), [call("small"), strike(2)]),
  /** A small kin that strikes 1 and eats 2 by turns: a kin's bites grow it +1/+1. */
  small: foe("small", "Test Small", 2, kin(1), [eat(2), strike(1)]),
  /** A 1/3 kin that waits, then strikes: untapped in her second turn, tapped in her third. */
  waiter: foe("waiter", "Test Waiter", 3, kin(1), [wait, strike(1)]),
  /** A 1/3 kin that waits every turn, so it is never tapped: a wall stone. */
  stone: foe("stone", "Test Stone", 3, kin(1), [wait]),
  through: foe("through", "Test Through", 20, hunter(4), [strike(4, "through")]),
  beckon: foe("beckon", "Test Beckon", 20, hunter(3), [strike(3, "beckon")]),
  gape: foe("gape", "Test Gape", 20, hunter(4), [strike(4, "gape")]),
  atGlow: foe("at-glow", "Test At Glow", 20, hunter(5), [strike(5, "atGlow")]),
  /** A dark hunter (promise 24): its strike shows no number until the floor glows; its Eat always shows. */
  dark: foe("dark", "Test Dark", 20, hunter(3, { dark: true }), [strike(3), eat(2)]),
} as const;

// ---- their fights ----------------------------------------------------------------------------------------------------

/** A fight of a hunter and its kin, won when the hunter falls; `fall`, the food it opens on (the case's `mech.fall`). */
export function hunt(key: string, hunterFoe: EnemyDef, kinFoes: readonly EnemyDef[] = [], fall?: number): CaseDef {
  const slot = (e: EnemyDef) => ({ enemy: e.id, cast: null, ownStep: null });
  const data: FallCase = fall === undefined ? {} : { fall };
  return {
    id: caseId(testKey(key)),
    name: `Test ${key}`,
    mech: { [FALL]: data as unknown as Json },
    act: 1,
    tier: "elite",
    street: false,
    place: { plate: `bg/case/${testKey(key)}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(hunterFoe), ...kinFoes.map(slot)],
    waves: [],
    scene: { name: "Test", pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
  };
}

/** The test fights, by key. */
export const HUNTS: readonly CaseDef[] = [
  hunt("eats", FOES.eater, [FOES.small], 6),
  hunt("grows", FOES.grower),
  hunt("calls", FOES.caller),
  hunt("waits", FOES.through, [FOES.waiter]),
  hunt("through", FOES.through),
  hunt("beckon", FOES.beckon),
  hunt("gape", FOES.gape),
  hunt("at-glow", FOES.atGlow),
  hunt("dark", FOES.dark),
  // Promise 25's states, each as the hunt drives the floor into it: a wall of six kin that block every striker (each
  // waits, so none is ever tapped) before a hunter that strikes 2; a full fall under a hunter's Eat; a hunter alone.
  hunt("wall", FOES.plain, Array.from({ length: 6 }, () => FOES.stone)),
  hunt("full-fall", FOES.bigEater, [], 10),
  hunt("alone", FOES.heavy),
  hunt("plain", FOES.plain),
  hunt("two-strikes", FOES.twoStrikes),
];

/** `base` with the test foes and their fights beside its own. */
export function withTestFoes(base: Game): Game {
  const enemies = { ...base.content.enemies, ...indexById(Object.values(FOES)) };
  const cases = { ...base.content.cases, ...indexById(HUNTS) };
  return { ...base, content: { ...base.content, enemies, cases } };
}
