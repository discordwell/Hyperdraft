// What a game's `wiki/hints.ts` (hints.ts) says, as the entries have it: ways to win are plans, what beginners get wrong is
// a mistake with its answer, a line against a foe is that foe's hint, and what goes well together stands on both pages.

import type { Address, Mistake, Plan, Row, Step } from "../entries.ts";
import type { OwnEntries } from "../entries-own.ts";
import type { Hints, Pair } from "../hints.ts";
import { mistakeOf } from "../hints.ts";

const addresses = (p: Pick<Pair, "cards" | "relics">): Address[] => [...(p.cards ?? []).map((id): Address => `c:${id}`), ...(p.relics ?? []).map((id): Address => `r:${id}`)];
/** Said over things that go well together, where the hint gives no reason of its own. */
const WELL = "Goes well with it";

/** Whether a line says the name of a thing. */
type Names = (line: string, to: Address) => boolean;

/** Each pair as rows by address, on the page of the thing it is told of and on the page of each it names. */
function pairRows(pairs: NonNullable<Hints["pairs"]>, isRelic: (id: string) => boolean, names: Names): ReadonlyMap<Address, readonly Row[]> {
  const out = new Map<Address, Row[]>();
  const put = (to: Address, head: string, with_: readonly Address[]): void => {
    const rows = out.get(to) ?? [];
    out.set(to, rows);
    const had = rows.find((r) => r.head === head);
    if (had === undefined) rows.push({ head, with: [...with_] });
    else rows[rows.indexOf(had)] = { head, with: [...new Set([...had.with, ...with_])] };
  };
  for (const [id, p] of Object.entries(pairs)) {
    const to: Address = isRelic(id) ? `r:${id}` : `c:${id}`;
    const others = addresses(p);
    put(to, p.line ?? WELL, others);
    // A line is written for the page of the thing it is told of. It stands on the other's only where it says whose it is and
    // does not name the other: "It counts the Hype you have", over one card on another's page, reads as said of that other.
    for (const x of others) put(x, p.line !== undefined && names(p.line, to) && !names(p.line, x) ? p.line : WELL, [to]);
  }
  return out;
}

/** The group most of a plan's cards are in, where more than half of them are, and more than one. */
function groupMost(cards: readonly string[], groupOf: OwnEntries["groupOf"]): string | undefined {
  const n = new Map<string, number>();
  for (const g of cards.map((id) => groupOf?.(id))) if (g !== undefined) n.set(g, (n.get(g) ?? 0) + 1);
  return [...n].find(([, k]) => k > 1 && 2 * k > cards.length)?.[0];
}

export type Told = { readonly plans: readonly Plan[]; readonly mistakes: readonly Mistake[]; readonly play: readonly Step[]; readonly helps: Readonly<Record<string, string>>; readonly pairs: ReadonlyMap<Address, readonly Row[]>; readonly asks: Readonly<Record<string, readonly string[]>> };

export function toldBy(h: Hints, isRelic: (id: string) => boolean, names: Names, groupOf?: OwnEntries["groupOf"]): Told {
  return {
    plans: h.ways.map((w): Plan => {
      const group = groupMost(w.cards ?? [], groupOf);
      return { name: w.name, text: w.lines, ...(group === undefined ? {} : { group }), begins: addresses(w) };
    }),
    mistakes: h.mistakes.map((line): Mistake => (({ wrong, instead }) => ({ head: wrong, text: instead }))(mistakeOf(line))),
    play: h.play.map((line): Step => (({ wrong, instead }) => ({ head: wrong, text: instead }))(mistakeOf(line))),
    helps: h.helps,
    pairs: pairRows(h.pairs ?? {}, isRelic, names),
    asks: h.asks ?? {},
  };
}
