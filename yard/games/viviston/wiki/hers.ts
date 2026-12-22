// What she has in the run the wiki is opened in: her parts and how they have grown, who is aboard, which arms she got.

import type { CardInDeck, Way } from "../rules/types.ts";

/** What of a run is asked for. */
export type OfRun = { readonly deck: readonly CardInDeck[]; readonly people: readonly { readonly id: string }[]; readonly arms: readonly string[] };
/** How many of one part. One that has grown both ways counts in `own` and in `metal`. */
export type Copies = { readonly all: number; readonly both: number } & Readonly<Record<`${Way | null}`, number>>;
export type Hers = { readonly parts: ReadonlyMap<string, Copies>; readonly people: ReadonlySet<string>; readonly arms: ReadonlySet<string> };

export function hersOf({ deck, people, arms }: OfRun): Hers {
  const parts = new Map<string, Copies>();
  for (const { id, way, both } of deck) {
    const { all, both: twice, null: as, own, metal } = parts.get(id) ?? { all: 0, both: 0, null: 0, own: 0, metal: 0 };
    const has = (w: Way): number => (both || way === w ? 1 : 0);
    parts.set(id, { all: all + 1, both: twice + (both ? 1 : 0), null: as + (both || way !== null ? 0 : 1), own: own + has("own"), metal: metal + has("metal") });
  }
  return { parts, people: new Set(people.map((p) => p.id)), arms: new Set(arms) };
}
