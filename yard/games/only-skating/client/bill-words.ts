// What an end of the turn costs her, in words, under the pointer: a sentence for each thing that stands on the page of it
// (bill.ts), with the number that stands there, and one for what her Block takes. So the words, the parts on RIDE ON
// and the blows over the foes say the same, whatever her Block then holds.

import type { Bill, BillPart } from "./bill.ts";
import { heldByBlock, metByBlock, stands } from "./bill.ts";
import { afterLine } from "./line.tsx";
import type { End } from "./shape.tsx";

/** A part of a bill as its own sentence. */
export function partLine(p: BillPart): string {
  const { n } = p;
  switch (p.why) {
    case "closes": return `They close in for ${n}. It doubles each turn${p.through === true ? ", and Block doesn't stop it" : " you don't land"}.`;
    case "falls": return n > 0 ? `You wipe out: ${n} health.` : "You wipe out.";
    case "energy": return `Your next turn begins with ${n} energy instead of ${p.usual}.`;
    case "grip": return `You lose ${n} Grip and stay on.`;
    case "hangs": return `What was hanging over you lands: ${n}.`;
    case "place": return `This place takes ${n}.`;
    case "strikes": return `You're hit at once for ${n}.`;
    case "asks": return `${p.name ?? "This"} takes ${n}.`;
    case "mends": return `You get ${n} back.`;
    case "block": return `${n} more Block comes with it.`;
    case "bares": return `You lose ${n} Block first.`;
  }
}

/** The order the sentences are read in: what meets her Block, her Block, and what it does not stop. */
const billLines = (b: Bill, block: number): readonly string[] => {
  const hits = b.blows.reduce((n, x) => n + (x.n ?? 0), 0), met = metByBlock(b), takes = Math.min(met, stands(b, block));
  const past = (p: BillPart): boolean => p.through === true || p.why === "grip" || p.why === "mends";
  const said = (parts: readonly BillPart[]): readonly string[] => parts.map(partLine);
  return [
    ...(hits > 0 ? [`They hit you for ${hits}.`] : []),
    ...said(b.parts.filter((p) => !past(p))),
    ...(takes > 0 ? [heldByBlock(b, block) ? `Your Block takes all ${takes}.` : `Your Block takes ${takes}.`] : []),
    ...said(b.parts.filter(past)),
  ];
};

/**
 * What a ride comes to: a line for each thing it costs her, what it takes besides, and what else it does, in the line's own
 * words. Where a move of theirs is hidden it says that, and where the ride takes all she has, what becomes of her.
 */
export function rideLines(end: Pick<End, "after" | "bill" | "rides">, hp: number | null, block: number): readonly string[] {
  const a = end.after, more = end.rides?.more ?? "";
  if (a === null || a.bail !== undefined) return [afterLine(end, hp), ...(a === null || more === "" ? [] : [more])];
  const said = billLines(end.bill, block);
  return [
    ...(said.length > 0 ? said : ["You take nothing."]),
    ...(a.wipeOut && !end.bill.parts.some((p) => p.why === "falls") ? ["You wipe out, at no cost this time."] : []),
    ...(a.coin > 0 ? [`You lose ${a.coin} coin.`] : []),
    ...(more === "" ? [] : [more]),
    ...(hp !== null && hp > 0 && a.takes >= hp ? [afterLine(end, hp)] : []),
  ];
}
