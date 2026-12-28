// A run that an older build saved, in the shape this one keeps: what stood there stands there, and nobody is lost.

import { whole, wholes } from "../fight/types.ts";
import type { Book } from "./book.ts";
import { bossesOf, stopOf } from "./chart.ts";
import { isCity } from "./reckon.ts";
import { comeBack } from "./returns.ts";
import { somebody } from "./stock.ts";
import type { Ask, Asker, Rank, RunState, Unasked } from "./types.ts";

/** Raised with every change of what a state is made of, so that a run saved before it comes through `broughtUp`. */
export const SHAPE = 7;

/** Until 2026-12-22 people in a lifeboat asked one at a time, and whoever else came was aboard without being asked for. */
type OldPlace = { readonly at: "lifeboat"; readonly who: string; /** How many were still to ask after this one, and those of them she had been told of. */ readonly behind: number; readonly known: readonly string[] }
  | /** Until 2026-12-23 the end did not say what wounds she died with. */ { readonly at: "end"; readonly won: boolean; readonly wounds?: undefined };
type OldAsk = { readonly ask: "aboard"; readonly who: string; readonly from: Unasked } | /** Until 2026-12-23 somebody bought in a port was asked about once more, and nothing was paid yet. */ { readonly ask: "aboard"; readonly who: readonly string[]; readonly from: Asker; readonly deal: number };
type Older = Omit<RunState, "place" | "asks" | "returns" | "bosses"> & { place: RunState["place"] | OldPlace; asks: (Ask | OldAsk)[]; returns?: RunState["returns"]; bosses?: RunState["bosses"]; /** Until 2026-12-26 only the last act's was known, and on Hard another lay behind it. */ last?: string; second?: string };

/** Until 2026-12-26 the city fired in the last fight, and she had not landed there. That fight begins again: she has unloaded, and has the blood and the containers she came with. */
function landed(book: Book, s: RunState): void {
  const { place } = s;
  if (place.at !== "fight" || !isCity(book, s, { kind: place.rank })) return;
  const was = place.fight as { readonly battle?: unknown; readonly begins?: RunState["begins"] } | null;
  if (was !== null && was.battle !== undefined) return;
  s.begins = [...(was?.begins ?? []), ...s.begins];
  s.landed = s.containers;
  s.place = { at: "arrival", cargo: s.containers, lights: { before: Math.max(0, s.lights - s.containers * book.numbers.relights), after: s.lights }, flagship: place.group, ...(was === null ? {} : { again: true as const }) };
}

/** Until 2026-12-24 nobody wrote down which ship cost her how much. Whoever she has beaten did cost her something, and a hard one more: about so much blood for each ship, by the rank of its fight. */
const COST: Readonly<Record<Rank, number>> = { fight: 8, hard: 24, boss: 24 };
const costOf = (book: Book, s: Pick<RunState, "story">): Record<string, number> => {
  const cost: Record<string, number> = {};
  for (const l of s.story) if (l.what === "won") for (const kind of book.groups[l.id]?.foes ?? []) cost[kind] = (cost[kind] ?? 0) + COST[l.rank];
  return cost;
};

/** The state given is never changed. */
export function broughtUp(book: Book, saved: RunState): RunState {
  const s = structuredClone(saved) as Older;
  s.asks = s.asks.filter((a) => !(a.ask === "aboard" && "deal" in a && a.deal !== null)).map((a) => (a.ask === "aboard" && typeof a.who === "string" ? { ask: "aboard", who: [a.who], from: a.from as Unasked, deal: null } : a));
  if (s.place.at === "lifeboat") {
    const { who, behind, known } = s.place;
    s.place = { at: "chart" };
    const now = s as RunState;
    // Nobody had decided who else sits there, unless she had been told.
    const others = Array.from({ length: behind }, (_, i) => known[i] ?? somebody(book, now)).filter((id) => id !== null);
    now.asks.push({ ask: "aboard", who: [who, ...others], from: "lifeboat", deal: null });
  }
  if (s.place.at === "end" && s.place.wounds === undefined) s.place = { at: "end", won: s.place.won, wounds: [] };
  s.cost = wholes(s.cost ?? costOf(book, s));
  s.blood = whole(s.blood); s.tally.bloodLost = whole(s.tally.bloodLost);
  // Until 2026-12-24 whoever came back took a signal of the act. They stand on its chart now, or on the next one, where this one is behind her.
  if (s.returns === undefined) {
    s.promises = s.promises.map(({ id, act }) => ({ id, act }));
    s.returns = [];
    if (s.place.at !== "seam" && s.place.at !== "end" && stopOf(s.chart, s.at).kind !== "boss") comeBack(book, s as RunState);
  }
  if (s.bosses === undefined) {
    const { last, second: _, ...rest } = s, lies = s.place.at === "fight" && s.place.rank === "boss" ? s.place.group : s.chart.stops.find((x) => x.kind === "boss")?.group;
    const met = (act: number): string | null | undefined => (act === s.act ? lies : act === book.numbers.acts ? last : s.road?.find((r) => r.act === act && r.kind === "boss")?.group);
    const now = { ...rest, bosses: bossesOf(s.dice.seed, book).map((id, i) => met(i + 1) ?? id) } as RunState;
    landed(book, now);
    return now;
  }
  return s as RunState;
}
