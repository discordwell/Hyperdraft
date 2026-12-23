// A run that an older build saved, in the shape this one keeps: what stood there stands there, and nobody is lost.

import type { Book } from "./book.ts";
import { somebody } from "./stock.ts";
import type { Ask, Asker, RunState } from "./types.ts";

/** Raised with every change of what a state is made of, so that a run saved before it comes through `broughtUp`. */
export const SHAPE = 2;

/** Until 2026-12-22 people in a lifeboat asked one at a time, and whoever else came was aboard without being asked for. */
type OldPlace = { readonly at: "lifeboat"; readonly who: string; /** How many were still to ask after this one, and those of them she had been told of. */ readonly behind: number; readonly known: readonly string[] };
type OldAsk = { readonly ask: "aboard"; readonly who: string; readonly from: Asker };
type Older = Omit<RunState, "place" | "asks"> & { place: RunState["place"] | OldPlace; asks: (Ask | OldAsk)[] };

/** The state given is never changed. */
export function broughtUp(book: Book, saved: RunState): RunState {
  const s = structuredClone(saved) as Older;
  s.asks = s.asks.map((a) => (a.ask === "aboard" && typeof a.who === "string" ? { ask: "aboard", who: [a.who], from: a.from, deal: null } : a));
  if (s.place.at === "lifeboat") {
    const { who, behind, known } = s.place;
    s.place = { at: "chart" };
    const now = s as RunState;
    // Nobody had decided who else sits there, unless she had been told.
    const others = Array.from({ length: behind }, (_, i) => known[i] ?? somebody(book, now)).filter((id) => id !== null);
    now.asks.push({ ask: "aboard", who: [who, ...others], from: "lifeboat", deal: null });
  }
  return s as RunState;
}
