// A run on a small map drawn by hand, for the tests of the roads (route-price.test.ts, road.test.ts).

import type { Game, GameState, MapState, MapStop } from "@yard/core";
import { LAST_STOP, newRun, seed } from "@yard/core";

export type Drawn = Readonly<Record<string, readonly [kind: string, ...to: string[]]>>;

/** A run on a small map, drawn as stop: [kind, where it leads]. A stop's id is its row from 1 and a letter; "end" is the boss. */
export function onMap(game: Game, drawn: Drawn, hp: number, taken: readonly string[] = []): GameState {
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const does = (kind: string) => game.content.map!.kinds[kind]?.does;
  const caseOf = (kind: string) => {
    const d = does(kind);
    return d?.does === "fight" ? Object.values(game.content.cases).find((c) => c.tier === d.tier)!.id : null;
  };
  const last = Math.max(...Object.keys(drawn).map((id) => parseInt(id, 10))) + 1;
  const end = `${last}a`;
  const stops: MapStop[] = Object.entries(drawn).map(([id, [kind, ...to]]) => ({ id, row: parseInt(id, 10) - 1, col: id.charCodeAt(id.length - 1) - 97, kind, case: caseOf(kind), to: to.map((t) => (t === "end" ? end : t)) }));
  stops.push({ id: end, row: last - 1, col: 0, kind: LAST_STOP, case: null, to: [] });
  stops.sort((a, b) => a.row - b.row || a.col - b.col);
  const at = taken.at(-1) ?? null;
  const map: MapState = { act: 1, stops, at, taken: [...taken], passed: [] };
  return { ...base, screen: { screen: "board" }, run: { ...base.run, maxHp: 80, hp, day: taken.length + 1, map } };
}
