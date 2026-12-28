// What of this run an event is about: somebody aboard, a ship she broke, one of her hands. "You have to include pieces that, when you read them, they're connected even if it's just an algorithm throwing shit together" (the owner, 2026-12-27).
// It is settled as she comes to the event, said by name in its first sentence (`{who}` in story/signals-3.ts), carried on to whoever comes back for it, and kept with what she chose, for the comic. Whoever has nothing of the kind yet is told the event without a name.

import type { Book } from "./book.ts";
import { type Die, loose, pick } from "./dice.ts";
import { foesIn, joinedParts } from "./reckon.ts";
import { strongest } from "./run-verbs.ts";
import type { Choice, RunState, Signal, Use } from "./types.ts";

/**
 * `who`: somebody aboard. `left`: somebody who asked to come aboard, and she did not take them along. `foe`: of all kinds of ship she has broken the one that cost her the most blood, no great one, and none without a crew. `part`: the last part that joined her, else her strongest; `best`: her strongest.
 * `boss`: the great ship at the end of the act before; `ahead`: the one at the end of this act; `flagship`: the one at the end of this run. `boxes`: her containers. `day`: the day it is. `broken`: how many ships she has broken.
 */
export type AboutKind = "who" | "left" | "foe" | "part" | "best" | "boss" | "ahead" | "flagship" | "boxes" | "day" | "broken";
/** By its kind the id of each, or the number; of a part also which of them it is (`uid`). */
export type About = { readonly [K in AboutKind | "uid"]?: string | number };

/** One of those there are now; nothing where she has none. */
function one(book: Book, s: RunState, kind: AboutKind, d: Die): About {
  switch (kind) {
    case "who": return s.people.length === 0 ? {} : { who: pick(d, s.people).id };
    case "left": {
      const left = [...new Set(s.story.flatMap((l) => (l.what === "refused" ? [l.id] : [])))].filter((id) => !s.people.some((p) => p.id === id) && !s.story.some((l) => l.what === "off" && l.id === id));
      return left.length === 0 ? {} : { left: pick(d, left.slice(-4)) };
    }
    case "foe": {
      const broken = brokenIn(book, s).filter((id) => book.groups[id]?.rank !== "boss" && book.foes[id]?.empty !== true), cost = (id: string): number => s.cost?.[id] ?? 0;
      return broken.length === 0 ? {} : { foe: broken.reduce((a, b) => (cost(b) > cost(a) ? b : a)) };
    }
    case "part": case "best": { const c = (kind === "part" ? joinedParts(s).at(-1) : undefined) ?? strongest(s.deck, book.tongue); return c === undefined ? {} : { [kind]: c.id, uid: c.uid }; }
    case "boss": case "ahead": { const id = s.bosses[s.act - (kind === "boss" ? 2 : 1)]; return id === undefined ? {} : { [kind]: id }; }
    case "flagship": { const id = s.bosses[book.numbers.acts - 1]; return id === undefined ? {} : { flagship: id }; }
    case "boxes": return s.containers < 2 ? {} : { boxes: s.containers };
    case "day": return { day: s.day };
    case "broken": { const n = s.story.reduce((sum, l) => sum + (l.what === "won" ? foesIn(book, s, l.id).filter((id) => (book.foes[id]?.parts?.length ?? 1) > 0).length : 0), 0); /* a ship is one that leaves a wreck with parts on it: the chain of the Winch was counted as one, and the bill was for 18 (a player who had counted, 2026-12-28) */ return n < 2 ? {} : { broken: n }; }
  }
}
/** Every kind of ship she has broken in this run. */
const brokenIn = (book: Book, s: RunState): string[] => [...new Set(s.story.flatMap((l) => (l.what === "won" ? foesIn(book, s, l.id) : [])))];

/** What this event is about now. `had`: what it was about when she chose that it should come. */
export function settled(book: Book, s: RunState, id: string, d: Die, had: About = {}): About | undefined {
  const kinds = book.signals[id]?.about ?? [], out = kinds.reduce<About>((so, kind) => (kind in had ? { ...so, [kind]: had[kind], ...((kind === "part" || kind === "best") && had.uid !== undefined ? { uid: had.uid } : {}) } : { ...so, ...one(book, s, kind, d) }), {});
  return Object.keys(out).length === 0 ? undefined : out;
}

/** The same, by the die of its own that belongs to the event here: out of the seed and the way she has come, and no roll of the run goes for it. */
export const aboutHere = (book: Book, s: RunState, id: string, had?: About): About | undefined => settled(book, s, id, loose(s.dice.seed + 7919 * s.day + s.shown.signals.filter((x) => x !== id).length + 1), had);

const NAMED = /^\{(\w+)\}$/;
/** What is written `{who}` in a price or a gain is whoever it is about; null: there is nobody. A use in which nothing is written so is itself. */
function filled(use: Use, about: About): Use | null {
  if (!JSON.stringify(use).includes('"{')) return use;
  let whole = true;
  const over = (x: unknown): unknown => {
    if (typeof x === "string") { const kind = NAMED.exec(x)?.[1]; if (kind === undefined) return x; const id = (about as Readonly<Record<string, string | number | undefined>>)[kind]; if (id === undefined) whole = false; return id ?? x; }
    return Array.isArray(x) ? x.map(over) : typeof x === "object" && x !== null ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, over(v)])) : x;
  };
  const out = over(use) as Use;
  return whole ? out : null;
}
/** Made once for an event and what it is about, and kept: what a press came to is found by the very use that was offered (`comes` in observe.ts). */
const MADE = new WeakMap<Signal, Map<string, readonly Choice[]>>();
/** The choices of an event as they stand before her: one that is about somebody she has not is not among them. */
export function choicesOf(signal: Signal | undefined, about: About = {}): readonly Choice[] {
  if (signal === undefined) return [];
  let made = MADE.get(signal);
  if (made === undefined) MADE.set(signal, (made = new Map()));
  const key = JSON.stringify(about), had = made.get(key);
  if (had !== undefined) return had;
  const now = signal.choices.flatMap((c) => {
    if ((c.needs !== undefined && !(c.needs in about)) || (c.lacks !== undefined && c.lacks in about)) return [];
    const price = c.price.map((u) => filled(u, about)), gain = c.gain.map((u) => filled(u, about));
    return [...price, ...gain].some((u) => u === null) ? [] : [{ ...c, price: price as readonly Use[], gain: gain as readonly Use[] }];
  });
  made.set(key, now);
  return now;
}
