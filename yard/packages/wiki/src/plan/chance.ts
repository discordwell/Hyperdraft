// What a plan says of one thing: its chance along the usual way, and every stop and foe that can bring it. The plan page's
// lists say it, and so does a thing's own page in the wiki (site/pages.ts).

import { endsOf } from "./met.ts";
import { Odds, alike, isWare, laidAt } from "./odds.ts";
import type { Point } from "./odds.ts";
import type { Offer, RunPlan, Stop, StopId, Who } from "./plan.ts";
import { usualRoute } from "./plan.ts";
import { besideLike } from "./words.ts";

/** What can bring it: the run's start, a stop, or one who stands at a stop (`page`: its own, as `Who.page`), and how. `acts`: how often one of them has it, act by act, 0 where none stands. */
export type Source = { readonly name: string; readonly page?: string; readonly how: Offer["how"]; readonly acts: readonly number[] };

export type Chance = {
  /** After each stop of the usual way, what the run opens with first. */
  readonly along: readonly Point[];
  /** By the end of each act: his to take, or, of one that is only ever sold, seen. */
  readonly ends: readonly number[];
  readonly from: readonly Source[];
  /** Only ever sold: no stop gives it or lets him choose it. */
  readonly sold: boolean;
};

const KNOWN = new WeakMap<RunPlan, ReadonlyMap<string, Chance>>();
/** Where a build keeps what was worked out before (kept-odds.ts); nowhere in a page. */
type Keep = { readonly get: (plan: RunPlan) => ReadonlyMap<string, Chance> | undefined; readonly set: (plan: RunPlan, all: ReadonlyMap<string, Chance>) => void };
let keep: Keep | undefined;
export const keepChances = (k: Keep): void => void (keep = k);

/** The chance of everything a stop offers, by its id, worked out once for a plan. */
export function chances(plan: RunPlan): ReadonlyMap<string, Chance> {
  const known = KNOWN.get(plan) ?? keep?.get(plan);
  if (known !== undefined) return KNOWN.set(plan, known), known;
  const route = usualRoute(plan);
  const sold = onlySold(plan);
  const out = new Map<string, Chance>();
  for (const kind of plan.kinds) {
    // Things no draw tells apart have one chance and come from the same places.
    for (const { ids } of alike(plan, kind.id)) {
      const odds = new Odds(plan, ids[0]!);
      const along = odds.along(route);
      const [from, by] = [sourcesOf(plan, odds, ids[0]!), sold.has(ids[0]!) ? "seen" : "free"] as const;
      const chance: Chance = { along, ends: endsOf(route).map((at) => along[at]![by]), from, sold: by === "seen" };
      for (const id of ids) out.set(id, chance);
    }
  }
  KNOWN.set(plan, out);
  keep?.set(plan, out);
  return out;
}

function sourcesOf(plan: RunPlan, odds: Odds, id: string): readonly Source[] {
  const holds = (o: Offer): boolean => o.draws.some((d) => plan.pools[d.pool]!.holds.some((h) => h.id === id));
  const source = (of: { readonly name: string; readonly page?: string }, o: Offer, stands: (act: number) => boolean): Source => ({
    name: of.name,
    ...(of.page === undefined ? {} : { page: of.page }),
    how: o.how,
    acts: plan.acts.map((_, a) => (stands(a) && (o.acts === undefined || o.acts.includes(a + 1)) ? odds.inOne(o, a) : 0)),
  });
  const stands = (kind: StopId) => (a: number): boolean => (plan.acts[a]!.holds[kind]?.most ?? 0) > 0 || (plan.acts[a]!.rows ?? []).some((r) => (r[kind] ?? 0) > 0);
  /** What a stop brings that the one it is like does not bring too, wherever this one stands: of two alike, one line says it. */
  const offersOf = (s: Stop): readonly Offer[] => {
    const beside = besideLike(plan, s);
    return beside !== null && plan.acts.every((_, a) => !stands(s.id)(a) || stands(beside.like.id)(a)) ? beside.offers : (s.offers ?? []);
  };
  return [
    ...(plan.opens ?? []).filter(holds).map((o) => source({ name: "As a run starts" }, o, (a) => a === 0)),
    ...plan.stops.flatMap((s) => offersOf(s).filter(holds).map((o) => source({ name: s.name }, o, stands(s.id)))),
    ...plan.stops.flatMap((s) => {
      const crew = new Map<string, Who>();
      for (const a of plan.acts) for (const w of a.who?.[s.id] ?? []) crew.set(w.name, w);
      return [...crew.values()].flatMap((w) => (w.offers ?? []).filter(holds).map((o) => source(w, o, (a) => (plan.acts[a]!.who?.[s.id] ?? []).some((x) => x.name === w.name))));
    }),
  ].filter((s) => s.acts.some((c) => c > 0));
}

/**
 * The things that are only ever sold: no stop gives one or lets him choose it. Who buys nothing never has one, so the page
 * gives how often he sees it, and says so. Regression (2026-12-22): each read 0% in every act, and why ("and buy
 * nothing") was the last line under a list seventeen screens long.
 */
function onlySold(plan: RunPlan): ReadonlySet<string> {
  const offers = [...(plan.opens ?? []), ...plan.stops.flatMap(laidAt), ...plan.acts.flatMap((a) => Object.values(a.who ?? {}).flatMap((all) => all.flatMap((w) => w.offers ?? [])))];
  const brought = (all: readonly Offer[]): Set<string> => new Set(all.flatMap((o) => o.draws.flatMap((d) => plan.pools[d.pool]!.holds.map((h) => h.id))));
  const free = brought(offers.filter((o) => !isWare(o)));
  return new Set([...brought(offers.filter(isWare))].filter((id) => !free.has(id)));
}
