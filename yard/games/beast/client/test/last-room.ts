// SCP-3125's room as the tests walk into it: the states of the last fight, by the engine's own steps from the gate's save.

import { GATE_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { BOSSES_LATER } from "../acts.ts";
import { beforeGate } from "../gate.ts";
import client from "../index.tsx";
import type { BeastState } from "../shape.tsx";

/** The first way on that begins with `start`, taken. */
export const press = (s: BeastState, start: string): BeastState => {
  const e = client.engine;
  const r = e.step(s, e.legal(e.observe(s)).find((l) => (l.key as string).startsWith(start))!.key);
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};

/** Everybody loose is in the cage, behind bars that hold, and he strong enough to stand through the script whatever hits him. */
export const caught = (s: BeastState): BeastState => edit(s, (es, c) => { es.run.hp = es.run.maxHp = 9999; for (const x of es.enc.enemies) putIn(es, c, x.uid); c.bars = 9999; }, game) as BeastState;

/** The Doorman shut in for good, and the door of SCP-3125's room open before him: he goes in or he walks away. */
export function atTheDoor(): BeastState {
  const s = press(caught(press(beforeGate(11, GATE_DECKS[0]!) as BeastState, "travel:")), "endTurn:press");
  return press(caught(press(s, "endTurn:press")), "endTurn:press");
}

/** SCP-3125's part caught, the turn that shuts it in still to end. */
export const caughtPart = (): BeastState => caught(press(atTheDoor(), "endTurn:enter"));

/** Every spider still loose is in the cage, behind so many bars. */
export const spidersIn = (s: BeastState, bars: number): BeastState => edit(s, (es, c) => { for (const x of es.enc.enemies) if (x.enemy === BOSSES_LATER.enemies.spider) putIn(es, c, x.uid); c.bars = bars; }, game) as BeastState;

/** The script's seventh turn, with every spider in a cage that will not hold them. */
export function cageBursts(from: BeastState): BeastState {
  let s = from;
  for (let turn = 2; turn <= 7; turn++) s = press(s, "endTurn:press");
  return spidersIn(s, 0);
}
