// What every choice at a signal does to a run: its price and its gain in the game's own words, what those words leave out,
// and which signal follows from it. All of it is read off the verbs the rules act on. It stands behind one press a signal.

import type { Use } from "../rules/types.ts";
import { shownAt } from "../rules/stock.ts";
import { peopleOf } from "./odds.ts";
import { ACT_NAMES, book, signalName, taleOf, tongue } from "./source.ts";
import { FOLLOWS_SAY as SAY, STOPS_SAY } from "./words.ts";

const { signals, numbers } = book;
const LAST = ACT_NAMES[numbers.acts - 1] ?? "";

/** `ifFirst`: only if nobody has gone home before in this run. */
export type Follow = { readonly signal: string; readonly ifFirst: boolean };
export type Outcome = { readonly id: string; readonly label: string; readonly price: string; readonly gain: string; /** What the words of the price leave out. */ readonly dear: readonly string[]; /** What those of the gain leave out. */ readonly more: readonly string[]; /** What the game says after the press. */ readonly said: string | null; readonly follows: readonly Follow[] };

const has = (uses: readonly Use[], v: string): boolean => uses.some((u) => u.v === v);
/** Whether it can stand before her in the last act, where nothing can follow any more. */
const inLast = (id: string): boolean => signals[id]?.after !== undefined || (signals[id]?.acts ?? [numbers.acts]).includes(numbers.acts);

function moreOf(u: Use): string[] {
  const n = Number(u["n"] ?? 0);
  switch (u.v) {
    case "bloodMax": return n > 0 ? [SAY.fuller(n)] : [];
    case "racks": return n < 0 ? [SAY.fewer] : [];
    case "know": return u["what"] === "weak" ? [] : [SAY.awaits];
    case "person": return [SAY.anybody(peopleOf(book).length)];
    case "parts": return [SAY.outOf(shownAt(book, "signal", u["family"] as Parameters<typeof shownAt>[2], u["rarity"] as Parameters<typeof shownAt>[3]).length)];
    case "fight": return [SAY.fight];
    default: return [];
  }
}

export function outcomesOf(id: string): readonly Outcome[] {
  const tale = taleOf(id);
  return (signals[id]?.choices ?? []).map((c) => {
    const uses = [...c.price, ...c.gain], promised = c.gain.flatMap((u) => (u.v === "promise" ? [String(u["id"])] : []));
    const homeward = has(uses, "home") ? Object.keys(signals).filter((s) => signals[s]?.orHome === true && !promised.includes(s)) : [];
    const follows = [...promised.map((signal) => ({ signal, ifFirst: false })), ...homeward.map((signal) => ({ signal, ifFirst: true }))];
    const without = tale.without[c.id];
    return {
      id: c.id, label: tale.choices[c.id] ?? c.id, price: tongue.words(c.price), gain: tongue.words(c.gain.filter((u) => u.v !== "promise")), said: tale.later[c.id] ?? null, follows,
      dear: c.price.flatMap(moreOf),
      more: [
        ...c.gain.flatMap(moreOf), ...(without === undefined ? [] : [SAY.without(without)]),
        ...(follows.length === 0 || !inLast(id) ? [] : [c.gain.every((u) => u.v === "promise") ? SAY.shut(LAST) : SAY.nothing(LAST)]),
      ],
    };
  });
}

/** Where a signal that follows comes from: a choice at this one, or the first who goes home. */
export const fromOf = (id: string): { readonly signal: string; readonly orHome: boolean } | null => { const s = signals[id]; return s?.after === undefined ? null : { signal: s.after, orHome: s.orHome === true }; };
/** The signal anybody can meet that this one goes back to. */
export const rootOf = (id: string): string => { const from = fromOf(id); return from === null ? id : rootOf(from.signal); };

/** Everything a signal's page says once it is open, what follows from it included, in one string. */
export function toldAt(id: string): string {
  const tale = taleOf(id), from = fromOf(id);
  return [
    tale.says, ...(from === null ? [] : [SAY.from(signalName(from.signal), from.orHome)]),
    ...outcomesOf(id).flatMap((o) => [o.label, o.price, ...o.dear, o.gain, ...o.more, o.said ?? "", ...o.follows.flatMap((f) => [SAY.when(f.ifFirst), signalName(f.signal), toldAt(f.signal)])]),
  ].filter((x) => x !== "").join(" ");
}

/** The words of its story, and the names and stories of what follows: what somebody who has read it may look for. */
const storyOf = (id: string): string => {
  const { picture, says, choices, without, later } = taleOf(id);
  return [picture, says, ...Object.values(choices), ...Object.values(without), ...Object.values(later), ...Object.keys(signals).filter((s) => signals[s]?.after === id).flatMap((s) => [signalName(s), storyOf(s)])].join(" ");
};
export const STORIES: ReadonlyMap<string, string> = new Map(Object.keys(signals).filter((id) => rootOf(id) === id).map((id) => [id, storyOf(id)]));
export const signalWhere = (id: string): string => { const acts = signals[id]?.acts; return fromOf(id) !== null ? STOPS_SAY.afterwards : acts === undefined ? STOPS_SAY.anywhere : STOPS_SAY.acts(acts.map((a) => ACT_NAMES[a - 1] ?? "")); };
