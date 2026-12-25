// The last fight as it is looked at: what Krampus has with him, who has given a present back and what the clock still gives (krampus.ts plays by it), and
// the words for each, for the page that draws it (client/last.tsx) and for whoever reads it as text (tells.ts).

import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { DEVELOPERS } from "./developers.ts";
import { clockAhead, eachHits, linksAhead } from "./krampus.ts";
import { HAND, fightOf } from "./night.ts";
import { presentsIn, wholeIn, type Sign } from "./signs.ts";

/** A thing in his basket: a piece of the limit, one of your cards, the light of somebody he walked past. */
export type Thing = { readonly limit: number } | { readonly card: number } | { readonly light: string };
export type LastSeen = {
  /** What he has with him: one of the three, or two after five nights won. */
  readonly has: readonly ("list" | "basket" | "chain")[];
  /** The cards on his list, those struck off it, and how many of these since the last reset. */
  readonly names: readonly number[]; readonly struck: readonly number[]; readonly paid: number;
  /** What is in the basket, the next to fall out last, and how many fell out this turn. */
  readonly things: readonly Thing[]; readonly out: number;
  /** Links on it, and those he still adds before the next reset. */
  readonly links: number; readonly more: number;
  /** How much harder each name, thing or link makes his blow on the dry turn: of the one it counts, the first he has with him. */
  readonly hits: number;
  /** Who has given it back, by id, whether somebody has this turn, and what the next three resets by the clock give. */
  readonly back: readonly string[]; readonly called: boolean; readonly gives: readonly [number, number, number];
};

const EMPTY = { names: [], struck: [], paid: 0, things: [], out: 0, links: 0, more: 0, hits: 0 } as const;
/** Null in any other fight, and between fights. */
export function lastSeen(game: Game, state: GameState): LastSeen | null {
  const s = fightOf(state), gives = clockAhead(state);
  if (s?.last === undefined || gives === null) return null;
  return { ...EMPTY, ...(s.also as Partial<LastSeen> | undefined), ...(s.last as Partial<LastSeen>), more: linksAhead(state), hits: eachHits(game, state, s.last.way), has: [s.last, s.also].flatMap((x) => (x === undefined ? [] : [x.way])), back: s.back ?? [], called: state.screen.screen === "encounter" && s.called === state.screen.enc.turn, gives };
}

/** How many more things a turn lets fall out of the basket. */
export const stillOut = ({ out }: LastSeen): number => Math.max(0, 3 - out);
export const nameOf = (id: string): string => DEVELOPERS.find((d) => d.id === id)?.name ?? "Somebody";

// ---- in words ------------------------------------------------------------------------------------------------------------

/** What the window of somebody who got a present says: spent, lit but after another of this turn, or lit. */
export const windowSays = (is: "spent" | "called" | "lit"): string => (is === "spent" ? "Gave it back." : is === "called" ? "One a turn. This turn's is open already." : `Gives it back, once: your limit is whole, and you get a new hand of ${HAND}.`);
/**
 * The sack before the last house: what he kept, and with it everything he gave away tonight, which comes back into it (the Mac for the owner,
 * 2026-12-25). `given`: who can still give theirs back; `next`: whose is opened next, one a turn, and null where it is one he kept.
 */
export type LastSack = { readonly kept: number; readonly given: readonly string[]; readonly next: string | null };
export function lastSack(last: Pick<LastSeen, "back" | "called">, gave: readonly string[], kept: number): LastSack {
  const given = gave.filter((id) => !last.back.includes(id));
  return { kept, given, next: last.called ? null : (given[0] ?? null) };
}
export const inAll = ({ kept, given }: LastSack): number => kept + given.length;
export function sackSays(s: LastSack): Sign {
  const n = inAll(s), { title, line } = presentsIn(n), own = s.kept === 0 ? "" : ` ${s.kept} you kept yourself, and ${s.kept === 1 ? "it opens" : "they open"} on any turn.`;
  if (s.given.length === 0) return { title, line };
  return { title, line: s.next === null
    ? `This turn's is open. ${s.given.length} more ${s.given.length === 1 ? "comes" : "come"} back from those you gave one to, one a turn.${own}`
    : `Everything you gave away tonight is back in it: ${s.given.length}, one a turn. The next is from ${nameOf(s.next)}.${own} Each makes your limit whole and gives you a new hand.` };
}
export const onHisList = (last: LastSeen): Sign => ({ title: `${last.names.length} on his list`, line: `They use twice as much of your limit. Play one all the same and it is struck off for good, and the next reset gives 2 more.${last.has[0] === "list" ? ` On the dry turn each name still on it hits you for ${last.hits} more.` : ""}` });
export function inBasket(last: LastSeen): Sign {
  const left = stillOut(last);
  return { title: `${last.things.length} in the basket`, line: `Take 6 health from it and the top thing falls out, ${left === 3 ? "up to 3 a turn" : left === 0 ? "but no more this turn" : `up to ${left} more this turn`}. On the dry turn he hits ${last.hits} harder for each.` };
}
/** One thing in it, by the card's `name`; `next`: it is the one that falls out next. */
export function thingIs(of: Thing, name: (card: number) => string, next: boolean): Sign {
  const [title, line] = "limit" in of ? [`${of.limit} of your limit`, "Knocked out, it is yours again at once."] : "card" in of ? [name(of.card), "A card of yours. Knocked out, it comes back into your hand."] : [`The light of ${nameOf(of.light)}`, "You walked past. Knocked out, it goes home and leaves you 1 of your limit."];
  return { title, line: next ? `${line} It falls out next.` : line };
}
/** The clock he sits on. */
export function lastClock(last: LastSeen, resetsIn: number, saves: boolean): Sign {
  const [next, then, after] = last.gives;
  return { title: `The clock gives ${next} ${wholeIn(resetsIn)}`, line: `He is sitting on it. After that it gives ${then}, then ${after}.${saves ? " Sonnet adds what is left of your limit, and 3 more." : ""}${last.has.includes("basket") ? " What it keeps back goes into his basket." : ""}${last.has.includes("chain") ? ` Each link holds back 1: ${last.links} ${last.links === 1 ? "is" : "are"} on it${last.more > 0 ? `, and he adds ${last.more} before the reset` : ""}. Every blow that hits him breaks one, and a present breaks them all.${last.has[0] === "chain" ? ` On the dry turn each still there hits you for ${last.hits} more.` : ""}` : ""} A present is whole every time.` };
}
