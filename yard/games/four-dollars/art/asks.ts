// What the ask lists for the painter (art-runs/yard-noir/asks/*.json) say of each picture, as the way in reads them
// (arrivals.ts).

export type Kind = "char" | "person" | "bust" | "bgCase" | "card" | "relic";
export type Ask = { readonly key: string; readonly kind: Kind; readonly style?: string; readonly size: readonly [number, number]; readonly drawn_height?: number };
export type AskList = { readonly subjects: readonly Omit<Ask, "kind">[] };

/** An enemy who was asked for as a bystander, looking right: he is taken in as the fighter he is, turned round. */
export const FIGHTERS: Readonly<Record<string, string>> = { "person.jimmy_zelenko": "char.jimmy_zelenko.idle", "person.the_tollman": "char.the_tollman.idle", "person.judge_birdsall": "char.judge_birdsall.idle" };

/**
 * What a picture is, by its key. A list's own `kind` is for whoever judges the picture ("Person in a fight"). Regression
 * (2026-12-24): it was taken for this one, and such a man could not be taken in.
 */
const kindOf = (key: string): Kind => (key.startsWith("bg.") ? "bgCase" : (key.split(".")[0] as Kind));

/** Every picture asked for, by the key it is kept under; a later list says it anew. */
export const asksOf = (lists: readonly AskList[]): ReadonlyMap<string, Ask> =>
  new Map(lists.flatMap((l) => l.subjects.map((s): [string, Ask] => ((key) => [key, { ...s, key, kind: kindOf(key) }])(FIGHTERS[s.key] ?? s.key))));
