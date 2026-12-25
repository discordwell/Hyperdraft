// What stands in the way: each its moves in order, all of it shown beforehand.

import type { ActionDef, EnemyDef, Op } from "../../../packages/core/src/index.ts";
import { actionId, cardId, enemyId } from "../../../packages/core/src/index.ts";

const strikes = (amount: number, times = 1): Op => ({ op: "attack", amount, times });
const move = (id: string, name: string, how: ActionDef["how"] | null, ...effect: Op[]): ActionDef => ({ id: actionId(id), name, effect, ...(how === null || how === undefined ? {} : { how }) });
/** A foe that goes through its moves in order, then round again. */
const foe = (id: string, name: string, role: "regular" | "boss", hp: number, first: ActionDef, ...rest: ActionDef[]): EnemyDef => ({
  id: enemyId(id), name, acts: [1], role, hp, hardBaseHp: Math.round(hp * 1.15), triggers: [],
  pattern: { actions: [first, ...rest], opener: [], then: { kind: "cycle", order: [first.id, ...rest.map((m) => m.id)] }, swaps: [] },
});

const grows = (stacks: number): Op => ({ op: "applyStatus", status: "grit", stacks, target: { sel: "self" } });
const holds = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
export const FOES: readonly EnemyDef[] = [
  foe("flaky", "Flaky Test", "regular", 34, move("pass", "Passes", null, holds(4)), move("fail", "Fails", "bite", strikes(13))),
  foe("cron", "Cron Job", "regular", 52, move("tick", "Tick", null, holds(6)), move("tock", "Tock", null, holds(6)), move("strike", "Strikes the hour", "club", strikes(24))),
  foe("leak", "Memory Leak", "regular", 44, move("drip", "Drips", "water", strikes(4), grows(2))),
  foe("zombie", "Zombie Process", "regular", 24, move("grab", "Grabs", "hook", strikes(6)), move("moan", "Hangs", null, { op: "applyStatus", status: "shaken", stacks: 1, target: { sel: "player" } })),
  foe("legacy", "Legacy Code", "boss", 150, move("fall", "Something else falls over", "club", strikes(12)), move("warn", "Warns", null, { op: "addJunk", card: cardId("warning"), to: "discard" }, holds(12)), move("break", "Breaks in production", "club", strikes(26)), move("grow", "One more special case", null, grows(3), holds(8))),
];
