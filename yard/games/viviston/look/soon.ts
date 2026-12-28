// Whom she meets at each stop of the chart, for the pictures alone: they are fetched while the chart lies open, which itself does not say who waits there (`TELLS` in rules/observe.ts).

import { groupOn } from '../rules/reckon.ts';
import { GROUPS } from '../content/groups.ts';
import type { RunState } from '../rules/types.ts';

let all: ReadonlyMap<string, readonly string[]> = new Map();
export const knows = ({ chart, difficulty }: Pick<RunState, 'chart' | 'difficulty'>): void => { all = new Map(chart.stops.flatMap(({ id, group }) => { const g = group === null ? undefined : GROUPS[group]; return g === undefined ? [] : [[id, groupOn(g, difficulty).foes] as const]; })); };
/** The kinds of ship at that stop. */
export const soonAt = (stop: string): readonly string[] => all.get(stop) ?? [];
