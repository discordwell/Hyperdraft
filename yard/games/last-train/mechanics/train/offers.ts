// The words of a Berth's offer between fights. An offer's name is read with its price after it, "<name>, for <price>" and
// "<name> (<price>)" (protocol names.ts), so it reads whole before its price.

/** An offer between fights as the board says it: its name, its price, and what taking it makes where the name does not say. */
export type OfferWords = { readonly name: string; readonly price: string; readonly gives?: string };

/**
 * A Berth's offer between fights: the card it would take, on its flatcar. Regression (ask T7-cold-words): "Berth on
 * flatcar 2: Brace, for free" did not read cold (readers: "Put Brace on flatcar 2, free").
 */
export function berthOffer(flatcar: number, card: string): OfferWords {
  return { name: `${card} starts every fight on carriage ${flatcar}`, price: "free" };
}
