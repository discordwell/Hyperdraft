// Who is met once a run (content `MapRules.meetsOnce`, `RelicDef.is`; the Beast, 2026-12-25): the one place that says who
// is out. A map's stops ask it as they are dealt (map.ts), and an offer of relics as it is rolled (rewards.ts, fence.ts).

import type { Content, MapRules, PersonDef, RelicDef } from "../content.ts";
import type { CaseId, PersonId, RelicId } from "../ids.ts";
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

type Been = Pick<RunState, "closed" | "called" | "shops">;
type Stranger = PersonDef & Required<Pick<PersonDef, "unmet">>;
const UNMET = new WeakMap<Content, readonly Stranger[]>();

function mayBeStrange(content: Content): readonly Stranger[] {
  let all = UNMET.get(content);
  if (all === undefined) UNMET.set(content, (all = Object.values(content.people).filter((p): p is Stranger => p.unmet !== undefined)));
  return all;
}

/** Whoever this run has not stood before (content `PersonDef.unmet`), and what he is called till then; `here`: the case it is in, or goes into. */
export function strangersTo(content: Content, run: Been, here?: CaseId): readonly Stranger[] {
  return mayBeStrange(content).filter(({ unmet: u }) => !u.cases.some((c) => c === here || run.closed.includes(c)) && run.called?.some((c) => u.callers.includes(c.id)) !== true && run.shops?.some((a) => u.keeps.includes(a)) !== true);
}

/** He goes into the shop, and has stood before whoever keeps it. */
export function shopped(content: Content, run: RunState): void {
  if (run.shops?.includes(run.act) !== true && mayBeStrange(content).some((p) => p.unmet.keeps.includes(run.act))) run.shops = [...(run.shops ?? []), run.act];
}

const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

/** Each of them by id, as his name stands alone. */
export const strangerNames = (strangers: readonly Stranger[]): Readonly<Record<PersonId, string>> => Object.fromEntries(strangers.map((p) => [p.id, capital(p.unmet.as)]));

/** A text as this run may read it, a sentence or a bare name: whoever it has not stood before goes by what he is, and not by his name. */
export const called = (strangers: readonly Stranger[], text: string): string =>
  strangers.reduce((t, p) => (!t.includes(p.name) ? t : t.startsWith(`${p.name} `) ? capital(t.replaceAll(p.name, p.unmet.as)) : t.replaceAll(p.name, p.unmet.as)), text);
