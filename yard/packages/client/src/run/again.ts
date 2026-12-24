// What Lt. Strand makes of a run once it is won on Hard: one thing true of it that the next witness will say was
// otherwise, and who that is. Everything here is read from the run as it ended; nothing is said that is not so of it.

import type { CardId, Content, DealBook, DealId, DealOffer, Game, RunView } from "@yard/core";
import { dealTable, winsWith } from "@yard/core";
import type { JournalEntry } from "../shared/session/journal.ts";
import type { ClientProfile, Lately } from "../shared/session/profile.ts";
import { runAccount } from "./account.ts";

/** What a witness can call a lie: the run in the numbers his lines ask for. */
export type Told = {
  readonly days: number;
  /** Ordinary cases closed by beating everybody. */
  readonly byFists: number;
  readonly gold: number;
  readonly relics: number;
  readonly cards: number;
  /** A card was taken out of the deck, at a desk or a counter. */
  readonly threwAway: boolean;
  readonly shopped: boolean;
  readonly drinks: number;
};

const isDrink = (content: Content, id: CardId): boolean => {
  const def = content.cards[id];
  return def !== undefined && "archetype" in def && def.archetype === "drink";
};

export function toldOf(content: Content, run: RunView, journal: readonly JournalEntry[]): Told {
  const account = runAccount(journal, { startHp: run.maxHp, lost: false });
  return {
    days: new Set(account.map((l) => `${l.act}.${l.day}`)).size,
    byFists: run.byFists ?? 0,
    gold: run.gold,
    relics: run.relics.length,
    cards: run.deck.length,
    threwAway: journal.some((e) => e.t === "removeCard"),
    shopped: account.some((l) => l.kind === "fence"),
    drinks: run.deck.filter((c) => isDrink(content, c.card)).length,
  };
}

/**
 * Strand closing the statement on a won run (run-whole R9; the words table, 2026-12-09): shown only on a profile that
 * has lost a run, whose Room 9 set it up, or for the witness who told it. The count of tellings it once carried is cut.
 */
export function strandLine(profile: { readonly deaths: readonly unknown[] }, witness: { readonly called: string } | null): string | null {
  if (witness !== null) return `That'll do, ${witness.called}. We'll keep this one.`;
  return profile.deaths.length === 0 ? null : `That'll do, Mr. Sloane. We'll keep this one.`;
}

const ONES = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** A number under a hundred as it is said across a table. */
export function said(n: number): string {
  if (n >= 100 || n < 0) return String(n);
  if (n < 20) return ONES[n]!;
  return `${TENS[Math.floor(n / 10)]}${n % 10 === 0 ? "" : `-${ONES[n % 10]}`}`;
}
const first = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Whom each true thing calls, and what he says of it, in the order he thinks of them. */
const CALLS: readonly { readonly calls: DealId; readonly when: (t: Told) => boolean; readonly says: (t: Told) => string }[] = [
  { calls: "dot", when: (t) => t.byFists >= 8, says: (t) => `You put ${said(t.byFists)} rooms on the floor. She says you never touched anybody.` },
  { calls: "big-sal", when: (t) => t.gold >= 300, says: (t) => `You walked in here with $${t.gold} on you. He'd like a word about that.` },
  { calls: "judge-birdsall", when: (t) => t.relics >= 14, says: (t) => `${first(said(t.relics))} things in your pockets. He says you never needed one.` },
  { calls: "mrs-abernathy", when: (t) => t.cards >= 28 && !t.threwAway, says: (t) => `${first(said(t.cards))} cards, and you never threw one away. She had a hatchet.` },
  { calls: "sorkin", when: (t) => !t.shopped, says: () => "Never set foot in Sorkin's, you said. He says you lived there." },
  { calls: "old-tuesday", when: (t) => t.drinks === 0, says: (t) => `Not one drink in ${said(t.days)} days, you said. He was there.` },
  { calls: "june", when: (t) => t.days > 12, says: (t) => `${first(said(t.days))} days, that took you. She says it took twelve.` },
];

/**
 * Who is called first after this run, and why: the first true thing whose witness has not signed, did not tell this run
 * or the one before, and is not the one he called last. Null when there is none. Regression (a player's report,
 * 2026-12-23): after a second win he said the same line word for word, and it sent him to the telling he had just lost.
 */
export function calledFirst(deals: readonly { readonly id: DealId }[], book: DealBook, told: Told, lately?: Lately): { readonly id: DealId; readonly says: string } | null {
  const spent = (id: DealId): boolean => winsWith(book, id) > 0 || lately?.before === id || lately?.tellers.includes(id) === true;
  const call = CALLS.find((c) => deals.some((d) => d.id === c.calls) && !spent(c.calls) && c.when(told));
  return call === undefined ? null : { id: call.calls, says: call.says(told) };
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

/** Who stands on the bench after this run, won on Hard, and whom Strand calls first and why. */
export function benchAfter(game: Game, profile: ClientProfile, run: RunView, journal: readonly JournalEntry[]): { readonly witnesses: readonly DealOffer[]; readonly call: { readonly id: DealId; readonly says: string } | null } {
  const table = dealTable(game);
  const book = table?.opened(profile);
  if (table === undefined || book?.deals === undefined) return { witnesses: [], call: null };
  const call = calledFirst(table.list, book.deals, toldOf(game.content, run, journal), profile.lately);
  return { witnesses: benchOf(table.list, freshFirst(table.offered(book), profile.lately), call?.id ?? null), call };
}
