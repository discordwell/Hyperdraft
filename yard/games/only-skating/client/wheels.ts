// What Wheels has to say on a won run's page (end.tsx): what she saw in it, and the board it puts her in mind of, which
// she lays down first; and what she remembers of a run won on a board, for its mark on her wall. Every number is the run's
// own. What she remembers is kept by this browser under the game's own key and is never sent.

import { capitalize } from "../../../packages/core/src/index.ts";
import type { DealMark } from "../../../packages/shell/src/game.ts";
import type { Kind, RunTally } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import type { Best } from "./counted.ts";
import { KIND_NAME } from "./line.tsx";
import { whole } from "./sum.tsx";

/** A won run as she looks at it: the board it was on, what the run counted, and what she came home with. */
export type WonRun = {
  readonly board: string | null;
  readonly wall: readonly DealMark[];
  readonly tally: RunTally | null;
  readonly best: Best | null;
  readonly cards: number;
  readonly hp: number;
  readonly maxHp: number;
};

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** A count as she says it aloud. */
export const spelled = (n: number): string => (n < 1 || n > 99 ? String(n) : n < 20 ? ONES[n]! : `${TENS[Math.floor(n / 10)]}${n % 10 === 0 ? "" : `-${ONES[n % 10]}`}`);

/** The kind most of a run's tricks were, with how many of all of them; null where no kind was most of a good many. */
export function mostly(tally: RunTally | null): { readonly kind: Kind; readonly n: number; readonly of: number } | null {
  if (tally === null) return null;
  const of = KINDS.reduce((n, k) => n + tally.did[k], 0);
  const kind = [...KINDS].sort((a, b) => tally.did[b] - tally.did[a])[0]!;
  return of >= 40 && tally.did[kind] * 10 >= of * 7 ? { kind, n: tally.did[kind], of } : null;
}

/** What she says of a run and the board she means by it, the plainest first; the first whose board he has not won on is said. Where none is true of this run she says nothing. */
const SAW: readonly { readonly board: string; readonly says: (r: WonRun) => string | null }[] = [
  { board: "one-trick-pony", says: ({ tally }) => (tally !== null && tally.turn >= 10 ? `${capitalize(spelled(tally.turn))} tricks in one turn. Try one.` : null) },
  { board: "everything-must-go", says: ({ cards }) => (cards <= 10 ? `You won that with ${spelled(cards)} cards. Here's sixty.` : null) },
  { board: "encore", says: ({ best }) => (best !== null && best.of > 0 && best.on !== "" && best.deals >= best.of * 5 ? `${best.on} had ${whole(best.of)}. You landed ${whole(best.deals)}. Let's see that twice.` : null) },
  { board: "no", says: ({ tally }) => { const m = mostly(tally); return m === null ? null : `${m.n} of your ${m.of} tricks were ${KIND_NAME[m.kind].many}. He noticed.`; } },
  { board: "hold-it", says: ({ tally }) => (tally !== null && tally.first >= 4 ? `${capitalize(spelled(tally.first))} of them never got a turn. Hold it.` : null) },
  { board: "the-same-ten", says: ({ cards }) => (cards >= 24 ? `${capitalize(spelled(cards))} cards you lugged round out there. Here's ten.` : null) },
  { board: "all-the-skin", says: ({ hp, maxHp }) => (hp * 10 >= maxHp * 8 ? `${hp} health left over. Here's six hundred. Use it.` : null) },
];

export function wheelsSays(run: WonRun): { readonly line: string | null; readonly meant: string | null } {
  // Said once, by the run that won the last of them.
  if (run.wall.every((m) => m.won > 0)) return { line: run.wall.find((m) => m.deal.id === run.board)?.won === 1 ? "That's the lot." : null, meant: null };
  for (const { board, says } of SAW) {
    if (run.wall.find((m) => m.deal.id === board)?.won !== 0) continue;
    const line = says(run);
    if (line !== null) return { line, meant: board };
  }
  return { line: null, meant: null };
}

// ---- what she remembers of a run won on a board -------------------------------------------------------------------------------

/** The best run won on a board: its biggest landing and on whom, its cards, and the kind most of its tricks were. */
export type Kept = { readonly deals: number; readonly on: string; readonly cards: number; readonly kind: Kind | null };
const KEPT_KEY = "yard.only-skating.boards";

export function keptRead(raw: unknown): Readonly<Record<string, Kept>> {
  if (typeof raw !== "object" || raw === null) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([id, x]: [string, Partial<Kept> | null]) =>
      typeof x?.deals === "number" && typeof x.on === "string" && typeof x.cards === "number" ? [[id, { deals: x.deals, on: x.on, cards: x.cards, kind: KINDS.find((k) => k === x.kind) ?? null }]] : [],
    ),
  );
}
export function keptNow(): Readonly<Record<string, Kept>> {
  try {
    return keptRead(JSON.parse(localStorage.getItem(KEPT_KEY) ?? "{}"));
  } catch {
    return {};
  }
}
/** The run just won on this board is remembered, where its landing is the biggest yet on it. */
export function keep(board: string, run: Kept): void {
  const was = keptNow();
  if ((was[board]?.deals ?? -1) >= run.deals) return;
  try {
    localStorage.setItem(KEPT_KEY, JSON.stringify({ ...was, [board]: run }));
  } catch {
    // No storage: the mark says how often it was won, and no more.
  }
}

const LAID_KEY = "yard.only-skating.laid";
/**
 * The board she laid down first after his last run (`wheelsSays`), which lies there on every page that lays her boards out
 * until she lays another. Regression (a player's evening on Hard, 2026-12-24): she meant one whose turn had not come, he took
 * it, gave the run up, and it lay nowhere any more: on the title as a board he had never met.
 */
export function laidFirst(): string | null {
  try {
    return localStorage.getItem(LAID_KEY);
  } catch {
    return null;
  }
}
export function layFirst(board: string | null): void {
  try {
    if (board === null) localStorage.removeItem(LAID_KEY);
    else localStorage.setItem(LAID_KEY, board);
  } catch {
    // No storage: they lie as their turns have them.
  }
}

/** "Won once: 1,023,000 on the Receiver, with 24 cards, mostly grinds."; null for a board not won on. */
export function wonWords(won: number, k: Kept | undefined): string | null {
  if (won === 0) return null;
  const times = won === 1 ? "once" : won === 2 ? "twice" : `${won} times`;
  if (k === undefined || k.deals === 0) return `Won ${times}.`;
  return `Won ${times}: ${whole(k.deals)}${k.on === "" ? "" : ` on ${k.on.replace(/^The /, "the ")}`}, with ${k.cards} cards${k.kind === null ? "" : `, mostly ${KIND_NAME[k.kind].many}`}.`;
}
