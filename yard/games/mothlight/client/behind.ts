
import type { CaseDef, Game, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseSlots } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";

export type Behind = {

  readonly left: readonly string[];

  readonly waits: { readonly stop: string; readonly enemies: readonly string[] } | null;
};

const byFlags = (g: Game, c: CaseDef, flags: ReadonlySet<string>): string[] => caseSlots(c).flatMap((slot) => (slot.ifFlag !== undefined && flags.has(slot.ifFlag) ? [g.content.enemies[slot.enemy]?.name ?? String(slot.enemy)] : []));

export function behindOf(g: Game, o: Observation | null): Behind {
  const map = o?.run.map;
  const passed = g.content.map?.passed ?? {};
  if (o === null || map === undefined || Object.keys(passed).length === 0) return { left: [], waits: null };
  const cases = Object.values(g.content.cases) as CaseDef[];
  const held = new Set<string>(o.run.flags);
  const read = (flag: string) => cases.some((c) => caseSlots(c).some((slot) => slot.ifFlag === flag));
  const flags = new Set<string>();
  const left = map.stops.flatMap((s) => {
    if (s.been !== "passed" || s.name === undefined) return [];
    const mine = cases.flatMap((c) => (c.name === s.name && passed[c.id] !== undefined ? [passed[c.id]!] : [])).filter((f) => held.has(f) && read(f));
    for (const f of mine) flags.add(f);
    return mine.length > 0 ? [s.id] : [];
  });
  const boss = g.content.acts.find((a) => a.act === o.run.act)?.boss;
  const kase = boss === undefined ? undefined : (boss.variants.find((v) => v.when.every((c) => c.cond === "flag" && held.has(c.flag) === c.set))?.case ?? boss.fallback);
  const last = map.stops.find((s) => s.kind === LAST_STOP && s.been !== "taken");
  const def = kase === undefined ? undefined : g.content.cases[kase];
  const enemies = def === undefined ? [] : byFlags(g, def, flags);
  return { left, waits: last === undefined || enemies.length === 0 ? null : { stop: last.id, enemies } };
}

const listOf = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]!}`);

export function mapWithBehind(g: Game, map: MapFacts, o: Observation | null): MapFacts {
  const b = behindOf(g, o);
  if (b.left.length === 0 && b.waits === null) return map;
  const last = map.kinds[LAST_STOP] ?? "last fight";
  return {
    ...map,
    stops: map.stops.map((s) => ({
      ...s,
      ...(b.left.includes(s.id) ? { left: { says: `Walked past: it waits at the ${last}.` } } : {}),
      ...(b.waits?.stop === s.id ? { waits: { n: b.waits.enemies.length, says: `Waiting here too: ${listOf(b.waits.enemies)}.` } } : {}),
    })),
  };
}

export function behindCount(g: Game, o: Observation | null): number | null {
  const n = behindOf(g, o).left.length;
  return n === 0 ? null : n;
}
