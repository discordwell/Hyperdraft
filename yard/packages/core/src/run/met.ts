// Who is met once a run (content `MapRules.meetsOnce`, `RelicDef.is`; the Beast, 2026-12-25): the one place that says who
// is out. A map's stops ask it as they are dealt (map.ts), and an offer of relics as it is rolled (rewards.ts, fence.ts).

import type { MapRules, RelicDef } from "../content.ts";
import type { CaseId, RelicId } from "../ids.ts";
import type { Game } from "../rules.ts";
import type { RunState } from "../state.ts";

/** Everybody in a case who is the only one there is, by name; none in a game that meets anybody again. */
export const namesIn = (rules: MapRules | undefined, c: CaseId): readonly string[] => rules?.meetsOnce?.who[c] ?? [];

/** Everybody this run has met: in a case it closed, or as a relic it holds or was offered. */
export function namesMet(game: Game, run: Pick<RunState, "closed" | "relics" | "seen">): ReadonlySet<string> {
  const met = new Set(run.closed.flatMap((c) => namesIn(game.content.map, c)));
  for (const r of [...run.relics, ...(run.seen ?? [])]) {
    const is = game.content.relics[r]?.is;
    if (is !== undefined) met.add(is);
  }
  return met;
}

/** Whether a case is out for this run: it has closed it, or somebody there is among `names`. False for every case where a pool comes round again. */
export const isOut = (rules: MapRules, run: Pick<RunState, "closed">, names: ReadonlySet<string>, c: CaseId): boolean =>
  rules.meetsOnce !== undefined && (run.closed.includes(c) || namesIn(rules, c).some((n) => names.has(n)));

/** Whether a relic that is offered once may still be offered: it never was, and nobody among `names` is what it is. */
export const mayOffer = (run: Pick<RunState, "seen">, names: () => ReadonlySet<string>, r: RelicDef): boolean => r.is === undefined || (run.seen?.includes(r.id) !== true && !names().has(r.is));

/** Keeps which of the relics just shown are offered once. */
export function keepSeen(game: Game, run: RunState, relics: readonly RelicId[]): void {
  const once = relics.filter((r) => game.content.relics[r]?.is !== undefined && run.seen?.includes(r) !== true);
  if (once.length > 0) run.seen = [...(run.seen ?? []), ...once];
}

/** A case is closed: whoever got out and stood in it is caged after all, so the flag that says he is loose goes. */
export function closed(game: Game, run: RunState, c: CaseId): void {
  if (!run.closed.includes(c)) run.closed.push(c);
  const rules = game.content.map, here = namesIn(rules, c);
  if (rules?.passed === undefined || here.length === 0) return;
  const caged = Object.entries(rules.passed).flatMap(([room, flag]) => (namesIn(rules, room as CaseId).some((n) => here.includes(n)) ? [flag] : []));
  if (run.flags.some((f) => caged.includes(f))) run.flags = run.flags.filter((f) => !caged.includes(f));
}
