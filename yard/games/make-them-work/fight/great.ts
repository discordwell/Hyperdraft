// One great turn to look at, which the wiki has a button for (`?start=great`): the last day of a won fight, found by players/great.ts.
// It is a fight like any other, and nothing of it is saved; the page plays its keys itself (page.tsx), and any press of one's own goes on from there.

import type { Rules, RunState } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { game } from "../content/index.ts";
import great from "./great.json" with { type: "json" };
import type { Fight } from "./rules.ts";

export const PLAIN_RULES: Rules = { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, energy: 3, cards: 5 };

/** A run that stands in this very fight. */
export function standing(fight: Fight, more: Partial<Pick<RunState<Mine>, "act">> & { readonly far?: number; readonly gear?: readonly string[] } = {}): RunState<Mine> {
  const s = structuredClone(game.rules.newRun({ seed: 1, difficulty: "regular" }));
  return { ...s, act: more.act ?? 1, asks: [], place: { at: "fight", rank: "fight", group: fight.group, then: [], fight }, health: fight.patience, healthMax: fight.most, artifacts: (more.gear ?? []).map((id) => ({ id, counts: {} })), own: { ...s.own, far: more.far ?? 0 } };
}
export const GREAT = "great";
export const greatTurn = (): RunState<Mine> => standing(great.fight as unknown as Fight, great);
/** What is pressed in it, one after the other. */
export const GREAT_KEYS: readonly string[] = great.keys;
