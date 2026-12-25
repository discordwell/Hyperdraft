// The player who knows the genre and not this game (BRIEF 5.171, 2026-12-25), laid on Hold Fast: a first run by somebody
// who has played ten games of this kind. What goes together, which deck is in mind and what is left out of it is
// packages/sim/src/genre.ts, out of the parts' own words. Here is only what a part looks like by itself, what this
// player reckons a fight will take before one was fought, and who fights: one turn ahead, and a slip now and then.
//
// What it is not told: what a part, a person or a fight has been measured to be worth (content/worths.ts, learnt.json).

import { Mind, Reading, type Face, type Whole } from "../../../packages/sim/src/genre.ts";
import { lexicon } from "../content/game.ts";
import { KINDS } from "../content/foes.ts";
import { book } from "../content/index.ts";
import type { Door } from "../fight/door.ts";
import { plain, player, two } from "../fight/players.ts";
import type { State } from "../fight/types.ts";
import type { CardInDeck, Rank, RunState, Way } from "../rules/types.ts";
import { HABITS, type Habits } from "./captain.ts";
import { KNOWN } from "./road.ts";

type Part = Pick<CardInDeck, "id" | "way"> & { readonly uid?: string };

/** In ordinary parts of a first reward: how rare it is, and its grip beside a Palm's, for each place it takes. Grown further it is worth one more. */
const RARE: Readonly<Record<string, number>> = { starter: 0.35, common: 1, uncommon: 1.4, rare: 1.9, burden: -1 };
function looksOf(id: string, way: Way | null): number {
  const c = book.cards[id];
  if (c === undefined) return 0;
  const f = way === null ? c : (c.ways?.[way] ?? c);
  return (RARE[c.rarity] ?? 1) + 0.12 * (f.grip / Math.max(1, f.places) - 3) + (way === null ? 0 : 0.8);
}
const FACES = new Map<string, Face>();
export function faceOf(id: string, way: Way | null = null): Face {
  const key = `${id}/${way}`;
  let f = FACES.get(key);
  if (f === undefined) FACES.set(key, (f = printed(id, way)));
  return f;
}
function printed(id: string, way: Way | null): Face {
  const c = book.cards[id];
  const words = way === null ? c?.text : (c?.ways?.[way]?.text ?? c?.text);
  return { id, words: typeof words === "string" ? words : "", looks: looksOf(id, way), ...(c?.rarity === "starter" ? { starter: true } : {}) };
}
const READING = new Reading(Object.keys(book.cards).map((id) => faceOf(id)));

/** Blood an ordinary part saves in a fight, as somebody would guess who has seen none: the measure the captain weighs in. */
const ORDINARY = 2;
/** Somebody aboard helps in every fight; one whose words belong to the deck in mind, more. */
const ABOARD = 26, FITTING = 14;
/** What games of this kind take of all the health there is: a fight, a hard one, a boss. */
const TAKES: Readonly<Record<Rank, number>> = { fight: 0.1, hard: 0.2, boss: 0.3 };
/** In one turn of so many a thing is overlooked, or a worse way taken. */
const SLIP = 0.15;

/** From here on this process knows no measured number. */
export function forget(bloodMax: number): void {
  const known: { takes: Readonly<Record<Rank, readonly number[]>>; tail: Readonly<Record<Rank, readonly number[]>> } = KNOWN;
  const guess = Object.fromEntries(Object.entries(TAKES).map(([rank, share]) => [rank, [1, 2, 3].map(() => share * bloodMax)]));
  Object.assign(known.takes, guess);
  Object.assign(known.tail, guess);
  Object.assign(lexicon.worth as object, { card: (id: string, way: Way | null) => 10 * looksOf(id, way), person: () => ABOARD });
}

export type Newcomer = { readonly habits: Habits; readonly see: (s: RunState) => void; readonly whole: (s: Pick<RunState, "deck">) => Whole };
/** One run's head. */
export function newcomer(): Newcomer {
  const mind = new Mind(READING);
  const deckOf = (s: Pick<RunState, "deck">, but?: string): Face[] => s.deck.filter((c) => c.uid !== but).map((c) => faceOf(c.id, c.way));
  const part = (s: Pick<RunState, "deck">, c: Part): number => ORDINARY * mind.worth(faceOf(c.id, c.way), deckOf(s, c.uid));
  let shown = "", boss = "", held = "";
  return {
    habits: { ...HABITS, taste: "looks", judge: {
      part,
      person: (s, id) => { const { fight, run } = (book.people[id] ?? book.arms[id] ?? {}) as { fight?: { text?: string }; run?: { text?: string } }; const f: Face = { id, words: `${fight?.text ?? ""} ${run?.text ?? ""}`, looks: 1 }; return ABOARD + (mind.belongs(f) ? FITTING : 0); },
      // A burden first, then what the run set out with, then what is worth least to the deck in mind.
      missed: (s, c) => (book.cards[c.id]?.rarity === "starter" ? -5 : 0) + part(s, c) - (book.cards[c.id]?.rarity === "burden" ? 10 : 0),
    } },
    see: (s) => {
      const last = s.chart.stops.find((x) => x.kind === "boss")?.group ?? "";
      if (last !== boss) { boss = last; const foes = book.groups[last]?.foes ?? []; mind.faces([...new Set(foes)].map((id) => { const k = KINDS[id]; return (s.difficulty === "hard" ? k?.hard?.text : undefined) ?? k?.text ?? ""; }).join(" ").replace(/\{[^}]*\}/g, ""), foes.length); }
      const [ask] = s.asks;
      const cards = ask?.ask === "parts" ? ask.cards : ask?.ask === "wrecks" ? ask.wrecks.flatMap((w) => w.parts) : [];
      const key = cards.map((c) => c.id).join(" ");
      if (cards.length > 0 && key !== shown) mind.saw(cards.map((c) => faceOf(c.id, c.way)));
      if (cards.length > 0) shown = key;
      const deck = s.deck.map((c) => `${c.id}/${c.way}`).join(" ");
      if (deck !== held || cards.length > 0) mind.think(deckOf(s));
      held = deck;
    },
    whole: (s) => mind.whole(deckOf(s)),
  };
}
/** Fights as somebody does who thinks this turn through and looks at the next, no further, and now and then plays a turn by the first idea. */
export const novice = (seed: number): ((f: unknown) => string) => {
  const play = player((book.door as Door).known, (k, s, d) => (d() < SLIP ? plain : two)(k, s, d), seed);
  return (f) => play(f as State);
};
