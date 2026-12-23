// Runs that stand at a stop, for the page checks (still.browser.ts, letters.browser.ts).

import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import { fresh } from "../../test/helpers/run.ts";

/** A run at the first stop of this act, which is of this kind. */
export function stood(act: 1 | 2 | 3, kind: string): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const first = map.stops[0]!;
  Object.assign(s.run, { act, gold: 300, hp: s.run.maxHp - 20 });
  s.run.map = { ...map, act, at: first.id, taken: [first.id], stops: map.stops.map((x) => (x.id === first.id ? { ...x, kind, ...(kind === STOP.unknown ? { case: null } : {}) } : x)) };
  return Object.assign(s, { screen: { screen: "board" } });
}

/** A run come to its map's first stop of this kind by its own way there. */
export function come(kind: string): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const to = map.stops.filter((x) => x.kind === kind).sort((a, b) => a.row - b.row)[0]!;
  const from = map.stops.find((x) => x.to.includes(to.id))!;
  Object.assign(map, { at: from.id, taken: [from.id] });
  Object.assign(s, { screen: { screen: "board" } });
  Object.assign(s.run, { day: from.row + 2, gold: 900, hp: s.run.maxHp - 20 });
  const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id)!;
  const r = step(game, s, go.action);
  if (!r.ok) throw new Error(`the way to ${kind} was refused`);
  return r.state;
}
