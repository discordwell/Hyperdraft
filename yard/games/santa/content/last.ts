// The last fight as it is looked at: what Krampus has with him and what the clock still gives (krampus.ts plays by it), and
// the words for each, for the page that draws it (client/last.tsx) and for whoever reads it as text (tells.ts).

import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { tokens } from "./foe.ts";
import { clockAhead, eachHits, presentAhead } from "./krampus.ts";
import { HAND, LIMIT, fightOf } from "./night.ts";
import { noRefill, presentsIn, wholeIn, type Sign } from "./signs.ts";
import { fullOf, type LeftOver } from "./things.ts";

/** A thing in his basket: tokens, or one of your cards. */
export type Thing = { readonly limit: number } | { readonly card: number };
export type LastSeen = {
  /** What he has with him: one of the three, or two after five nights won. */
  readonly has: readonly ("list" | "basket" | "chain")[];
  /** The cards on his list, those played off it, and how many of these since the last clock reset. */
  readonly names: readonly number[]; readonly struck: readonly number[]; readonly paid: number;
  /** What is in the basket, the next to come out last, and how many came out this turn. */
  readonly things: readonly Thing[]; readonly out: number;
  /** Links on it, and those he still adds before the clock resets. */
  readonly links: number; readonly more: number;
  /** How much harder each card, thing or link makes his hit on the dry turn: of the one it counts, the first he has with him. */
  readonly hits: number;
  /** What the next three clock resets give, and a present. */
  readonly gives: readonly [number, number, number]; readonly full: number;
  /** What a clock reset gives at the most, whatever was played off his list. */ readonly most: number;
  /** On Hard he has a bar of health for each thing: `of` in all. */
  readonly bars?: { readonly of: number; readonly put?: { readonly way: LastSeen["has"][number]; readonly turn: number } };
};

/**
 * The bar he stands in, of the health the engine counts as one: what is left in it and what it holds, the health it ends at, and how many full ones come after it
 * (the Mac for the owner, 2026-12-25: only the one he stands in is shown as a number, the other as a second bar behind it).
 */
export function barOf(hp: number, maxHp: number, of = 1): { readonly hp: number; readonly max: number; readonly floor: number; readonly behind: number } {
  const ends = (k: number): number => Math.ceil((maxHp * k) / of);
  let behind = 0;
  while (behind + 1 < of && ends(behind + 1) < hp) behind++;
  return { hp: hp - ends(behind), max: ends(behind + 1) - ends(behind), floor: ends(behind), behind };
}
/** What becomes of the thing he has as its bar runs out. */
export const DROPS: Readonly<Record<LastSeen["has"][number], string>> = { list: "Tears up the list", basket: "Drops the basket", chain: "Drops the chain" };
/** What stands on him for the rest of the turn it happened in. */
export const DROPPED: typeof DROPS = { list: "Tore up the list. You can hit him again next turn", basket: "Dropped the basket. You can hit him again next turn", chain: "Dropped the chain. You can hit him again next turn" };

const EMPTY = { names: [], struck: [], paid: 0, things: [], out: 0, links: 0, more: 0, hits: 0 } as const;
/** Null in any other fight, and between fights. */
export function lastSeen(game: Game, state: GameState): LastSeen | null {
  const s = fightOf(state), clock = clockAhead(game, state);
  if (s?.last === undefined || clock === null) return null;
  const seen = { ...EMPTY, ...(s.also as Partial<LastSeen> | undefined), ...(s.last as Partial<LastSeen>), more: clock.more, hits: eachHits(game, state, s.last.way), has: [s.last, s.also].flatMap((x) => (x === undefined ? [] : [x.way])), gives: clock.gives, full: presentAhead(game, state), most: fullOf(state.run), ...(s.bars === undefined ? {} : { bars: s.bars }) };
  return { ...seen, things: seen.things.map((t) => ("card" in t ? t : { limit: t.limit ?? 1 })) };
}

/** How many more things can be got out of the basket this turn. */
export const stillOut = ({ out }: LastSeen): number => Math.max(0, 3 - out);

// ---- in words ------------------------------------------------------------------------------------------------------------

/** How much each `thing` he has with him adds to his hit. */
export const growsBy = (last: LastSeen, thing: string): string => ` On the dry turn he hits for ${last.hits} more for each ${thing}.`;
export const onHisList = (last: LastSeen): Sign => ({ title: `${last.names.length} on his list`, line: `These cards cost double. Play one, and it is off the list and the next clock reset gives 2 more tokens, up to ${last.most} in all.${last.has[0] === "list" ? growsBy(last, "card on the list") : ""}` });
export function inBasket(last: LastSeen): Sign {
  const left = stillOut(last);
  return { title: `${last.things.length} in the basket`, line: `Deal 6 damage to it, and you get the top one back, ${left === 3 ? "up to 3 a turn" : left === 0 ? "but no more this turn" : `up to ${left} more this turn`}.${growsBy(last, "thing in it")}` };
}
/** One thing in it, by the card's `name`; `next`: it is the one that comes out next. */
export function thingIs(of: Thing, name: (card: number) => string, next: boolean): Sign {
  const many = "limit" in of && of.limit > 1, [title, line] = "card" in of ? [name(of.card), "One of your cards. Knock it out, and it comes back into your hand."] : [tokens(of.limit), many ? "Knock them out, and you have them at once." : "Knock it out, and you have it at once."];
  return { title, line: next ? `${line} ${many ? "They come" : "It comes"} out next.` : line };
}
/** The clock he sits on. */
export function lastClock(last: LastSeen, resetsIn: number, left: LeftOver): Sign {
  const [next, then, after] = last.gives;
  return { title: `The clock resets ${wholeIn(resetsIn)}`, line: `${left === "kept" ? `${noRefill(next)} After that it gives you ${then}, then ${after}.` : `It gives you ${tokens(next)}, then ${then}, then ${after}.`} A present still gives you ${last.full}.${left === "saved" ? " With Sonnet you keep what is left and gain 3 more." : ""}${last.has.includes("basket") ? " The tokens it keeps back go into his basket." : ""}${last.has.includes("chain") ? ` Each link takes 1 token. There ${last.links === 1 ? "is" : "are"} ${last.links}${last.more > 0 ? `, and he adds ${last.more} before the clock resets` : ""}. Every hit on him breaks one, and a present breaks them all.${last.has[0] === "chain" ? growsBy(last, "link") : ""}` : ""}` };
}
