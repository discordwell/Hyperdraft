// Runs that stand at a stop, and one on each kind of page a run has but its map and its end. Read by ../../test/questions/ too.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import { fresh, offered } from "../../test/helpers/run.ts";
import { wonAt } from "./won.ts";

/** A run at the first stop of this act, which is of this kind. */
export function stood(act: 1 | 2 | 3, kind: string): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const first = map.stops[0]!;
  Object.assign(s.run, { act, gold: 300, hp: s.run.maxHp - 20 });
  s.run.map = { ...map, act, at: first.id, taken: [first.id], stops: map.stops.map((x) => (x.id === first.id ? { ...x, kind, ...(kind === STOP.unknown ? { case: null } : {}) } : x)) };
  return Object.assign(s, { screen: { screen: "board" } });
}

/** A run come to its map's first stop of this kind by its own way there. `n`: its seed. */
export function come(kind: string, n?: number): GameState {
  const s = cloneState(fresh(game, n));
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

/** A run in the first hunt of its act. */
function hunting(): GameState {
  const s = fresh(game), go = legalActions(game, s).find((l) => l.action.t === "travel")!;
  const r = step(game, s, go.action);
  if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("the way to the first hunt was refused");
  return r.state;
}

export const EACH_PAGE = {
  "a hunt": hunting,
  "three cards to take": () => offered(fresh(game), ["rockfish", "wreckfish", "nip"]),
  "a boss's keepsakes": () => wonAt("boss-1"),
  "the whale's things": () => come(STOP.whale),
  "a treasure": () => come(STOP.treasure),
  "an unknown": () => stood(1, STOP.unknown),
  "the cleaners": () => come(STOP.shop),
  "a den": () => come(STOP.rest),
} as const satisfies Readonly<Record<string, () => GameState>>;
