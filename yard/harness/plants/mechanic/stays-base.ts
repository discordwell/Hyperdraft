// A game whose beaten things stay (harness unit HW-b; asks beast T4-cleared-stays, T4-held-falls-masked, T4-probe-held),
// the shape of the third game's cage on the scaffold's pack, so `mechanic.contract`'s probe and its plants are read on
// it. The defining module, the pen, keeps a foe at 0 on the board (`atZero: "stays"`): pressed, the turn's end shuts the
// pen on everyone at 0 (core `defeatEnemies`, caged); waited, they stay held across the turn. Its progress rises with
// every press and never falls, as the cage's did on the third game (each press shuts a door): half a press, up to 1. The risk module, the tally, states a cleared say that brings no
// one, as the third game's dare does. Pressing is the turn that does nothing else, as the third game's press is.

import type { CaseDef, EncSim, EnemyDef, EnemyUid, Game, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { actionId, caseId, defeatEnemies, enemyId, indexById } from "../../../packages/core/src/index.ts";

type Pen = { presses: number; held: number };
const penOf = (s: Json): Pen => s as unknown as Pen;

export const pen: Mechanic = {
  id: "pen",
  role: "defining",
  secondWay: false,
  atZero: "stays",
  writes: ["pen", "defeated"],
  tuning: {},
  rules: [],
  check: () => [],
  init: () => ({ presses: 0, held: 0 }) satisfies Pen,
  hooks: {
    turnEnd: (es, s, end) => {
      const p = penOf(s);
      const down = es.enc.enemies.filter((e) => e.hp <= 0).map((e) => e.uid);
      if (end.payload === "wait") {
        p.held = down.length;
        return;
      }
      p.held = 0;
      p.presses += 1;
      defeatEnemies(es, down as EnemyUid[], "caged");
    },
  },
  progress: (_es, s) => Math.min(1, penOf(s).presses / 2),
  endTurn: {
    none: () => "press",
    menu: () => ["press", "wait"],
    problem: (_es, payload) => (payload === "press" || payload === "wait" ? null : `"${payload}" is not press or wait`),
    name: (payload) => (payload === "wait" ? "End turn: wait" : "End turn"),
    cards: () => [],
    search: { seeds: () => ["press", "wait"] },
  },
};

/** The tally: nothing in a fight but its cleared say, which brings no one in (the third game's dare judges dares there). */
export const tally: Mechanic = {
  id: "tally",
  role: "risk",
  secondWay: false,
  writes: ["tally"],
  tuning: {},
  rules: [],
  check: () => [],
  init: () => ({ said: 0 }),
  hooks: {},
  cleared: { most: 1, say: (_es: EncSim, s: Json) => void ((s as { said: number }).said += 1) },
};

/** A rat: two strikes put it at 0. A room holds six, so a hand puts two at 0 a turn and each press cages them. */
const RAT: EnemyDef = {
  id: enemyId("scaffold_rat"),
  name: "Rat",
  acts: [1],
  role: "regular",
  hp: 9,
  pattern: { actions: [{ id: actionId("nip"), name: "Nip", effect: [{ op: "attack", amount: 1, times: 1 }], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("nip")] }, swaps: [] },
  triggers: [],
};

/** The scaffold's pack with the pen and the tally, every room six rats, each case won by clearing its room (no step). */
export function staysGame(scaffold: Game): Game {
  const six = Array.from({ length: 6 }, () => ({ enemy: RAT.id, cast: null, ownStep: null }));
  const cases = Object.fromEntries(Object.entries(scaffold.content.cases).map(([k, c]) => [k, { ...c, enemies: six, beats: [] } satisfies CaseDef])) as Game["content"]["cases"];
  return {
    ...scaffold,
    content: { ...scaffold.content, enemies: { ...scaffold.content.enemies, ...indexById([RAT]) }, cases },
    rules: { ...scaffold.rules, mechanics: { defining: pen, risk: tally } },
  } as Game;
}
