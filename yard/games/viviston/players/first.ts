// A player that never adds a part: it eats or strips every wreck, buys none, and passes by what would give one. So what she sets out with fights alone.

import { book, run } from "../content/index.ts";
import type { CardOffer, RunState } from "../rules/types.ts";
import { choose, type HABITS } from "./captain.ts";

/** Without the parts in it: what a player that adds none sees. */
function bare(s: RunState): RunState {
  const [ask, ...rest] = s.asks;
  const plain = <T extends { readonly parts: readonly CardOffer[] }>(w: T): T => ({ ...w, parts: [] });
  const asks = ask?.ask === "wrecks" ? [{ ...ask, wrecks: ask.wrecks.map(plain) }, ...rest] : ask?.ask === "parts" ? [{ ...ask, cards: [] }, ...rest] : s.asks;
  const place = s.place.at === "graveyard" ? { ...s.place, things: s.place.things.map((t) => ({ ...t, card: null })) } : s.place;
  return { ...s, asks, place } as RunState;
}
/** The keys that would add one. */
function adds(s: RunState, key: string): boolean {
  const [act, which] = key.split(":");
  if (act === "graft" || act === "take" || key === "grow") return true;
  if (act === "deal" && s.place.at === "port") return s.place.deals[Number(which)]?.goods.kind === "part";
  if (act === "choose" && s.place.at === "signal") return (book.signals[s.place.id]?.choices.find((c) => c.id === which)?.gain ?? []).some((g) => ["card", "parts", "twin"].includes(g.v));
  return false;
}
/** What it presses, beside a fight and the chart. */
export function addsNone(s: RunState, habits: typeof HABITS): string {
  const legal = run.legal(s), may = legal.filter((a) => !adds(s, a.key));
  if (s.asks[0]?.ask === "parts") return may[0]?.key ?? (legal[0] as { key: string }).key;
  return choose(bare(s), may.length > 0 ? may : legal, habits);
}
