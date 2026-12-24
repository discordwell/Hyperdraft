// A game's own pages (registry.ts `GameTerms.pages`) are written for a wiki with no events and no stops in it. Where another
// entry has the page's name it says the same thing, so the page is left out and its address leads to that entry.

import type { Address } from "../entries.ts";

/** A name as it is compared: "The Dead Yard" and "Dead Yard" are one place. */
const same = (name: string): string => name.toLowerCase().replace(/^(the|an?) /, "");

/** By a page's address, that of the entry which tells it: the one with its id too, else the first of `among` with its name. */
export function movedPages(pages: readonly { readonly id: string; readonly title: string }[], among: readonly { readonly to: Address; readonly name: string }[]): ReadonlyMap<Address, Address> {
  return new Map(pages.flatMap((p) => {
    const all = among.filter((x) => same(x.name) === same(p.title));
    const to = (all.find((x) => x.to.slice(2) === p.id) ?? all[0])?.to;
    return to === undefined ? [] : [[`u:${p.id}`, to] as const];
  }));
}
