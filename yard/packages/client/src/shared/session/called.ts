// Who may tell the next run on Hard: those the end of a won one calls (run/Bench.tsx), and whoever he has already played as.
// The title shows them, and the page's first script draws the title before the game has come: so everything here is worked
// out of what the browser keeps, with their names alone, and nothing of the game is imported.

import type { DealId, DealOffer, TuningName } from "@yard/core";
// By their files, for the packages bring the whole game with them.
import { WITNESS_NAMES } from "../../../../content-noir/src/witnesses/names.ts";
import { NO_DEALS, dealsOffered, openedBook, parseDealBook, winsWith } from "../../../../core/src/deals.ts";

/**
 * Who told the last two runs, newest first (null for Augie), and whom Strand called: over the newest of them (`called`),
 * and the last time before it (`before`). He says no remark twice in a row, and sends nobody back where he has just been.
 */
export type Lately = { readonly tellers: readonly (DealId | null)[]; readonly called?: DealId; readonly before?: DealId };

export function parseLately(raw: unknown): { readonly lately?: Lately } {
  const l = raw as Partial<Lately> | null | undefined;
  if (!Array.isArray(l?.tellers)) return {};
  return { lately: { tellers: l.tellers.map((t: unknown) => (typeof t === "string" ? t : null)).slice(0, 2), ...(typeof l.called === "string" ? { called: l.called } : {}), ...(typeof l.before === "string" ? { before: l.before } : {}) } };
}

/** Whoever told one of the last two runs stands behind those who did not: the next telling offered is a new one. */
export function freshFirst<D extends { readonly id: DealId }>(offered: readonly D[], lately: Lately | undefined): readonly D[] {
  const told = (d: D): boolean => lately?.tellers.includes(d.id) === true;
  return [...offered.filter((d) => !told(d)), ...offered.filter(told)];
}

/** The bench: who is called first, then whoever's turn it is, three in all. */
export function benchOf<D extends { readonly id: DealId }>(deals: readonly D[], offered: readonly D[], called: DealId | null): readonly D[] {
  const one = deals.find((d) => d.id === called);
  return (one === undefined ? offered : [one, ...offered.filter((d) => d.id !== one.id)]).slice(0, 3);
}

/** One of them, as the title names them. `signed`: a run is won as they tell it. */
export type Teller = { readonly id: DealId; readonly tuning: TuningName; readonly name: string; readonly signed: boolean };

const ALL: readonly DealOffer[] = Object.entries(WITNESS_NAMES).map(([id, name]) => ({ id, tuning: `deal-${id}`, name, face: "" }));

/** Those who stand on the title: the bench as it would be laid out now, then whoever else he has played as; nobody before a win on Hard. `profile`: as the browser keeps it. */
export function tellersOf(profile: unknown, winsOnHard: number): readonly Teller[] {
  const p = (typeof profile === "object" ? profile : null) as { readonly deals?: unknown; readonly lately?: unknown } | null;
  const kept = p?.deals === undefined ? NO_DEALS : parseDealBook(p.deals);
  const book = winsOnHard > 0 ? openedBook(ALL, kept) : kept;
  const { lately } = parseLately(p?.lately);
  const bench = benchOf(ALL, freshFirst(dealsOffered(ALL, book), lately), lately?.called ?? null);
  const played = ALL.filter((d) => book.runs[d.id] !== undefined && !bench.includes(d));
  return [...bench, ...played].map(({ id, tuning, name }) => ({ id, tuning, name, signed: winsWith(book, id) > 0 }));
}
