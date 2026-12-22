// The words of the train's acts between fights, as runstate.ts lists them: a Berth's card, a Pick-up stop's riders and The
// Offer's siding.
// An offer's name is read with its price after it,
// "<name>, for <price>" and "<name> (<price>)" (protocol names.ts), so each name reads whole before its price; `gives`
// says what taking it makes where the name does not (core `HubOffer`). `money` is the game's word for its money
// (core `moneyWord`).

/** An offer between fights as the board says it: its name, its price, and what taking it makes where the name does not say. */
export type OfferWords = { readonly name: string; readonly price: string; readonly gives?: string };

/**
 * A Berth's offer between fights: the card it would take, on its flatcar. Regression (ask T7-cold-words): "Berth on
 * flatcar 2: Brace, for free" did not read cold (readers: "Put Brace on flatcar 2, free").
 */
export function berthOffer(flatcar: number, card: string): OfferWords {
  return { name: `${card} starts every fight on carriage ${flatcar}`, price: "free" };
}

/** A Pick-up's one act, as the stop takes it (promise 22): the riders with one more flatcar, or at the cap their fare. */
export function pickUpOffer(atCap: boolean, fare: number, money: string): OfferWords {
  if (atCap) return { name: "Take the riders' fare", price: `${fare} ${money}`, gives: `Your train has no room for another carriage, so the riders pay ${fare} ${money}.` };
  return { name: "Pick up the riders and their carriage", price: "free", gives: "One more carriage for your train." };
}

/** What a Pick-up stop holds, as the chart says it before the stop is chosen (core `HubActs.says`). */
export function pickUpSays(atCap: boolean, fare: number, money: string): string {
  return atCap ? `a fare of ${fare} ${money}` : "one more carriage";
}

/** The Offer's act for one card (promise 24): the card sold off at the siding for what it pays, gone for the run. */
export function offerOffer(card: string, price: number, money: string): OfferWords {
  return { name: `Sell ${card}`, price: `${price} ${money}`, gives: `You get ${price} ${money}, and ${card} leaves your deck for the rest of the run.` };
}

/** What The Offer's stop holds, as the chart says it once it is reached (core `HubActs.says`). */
export function offerSays(money: string): string {
  return `sell a card from your deck for ${money}`;
}
