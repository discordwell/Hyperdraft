// The words of the game that mean on a card what they mean anywhere: creatures and what they do on every other card, and
// the things the water itself shows. They look like their sentence; pointed at, each still says what it is. A word that is
// not here is one a player has to learn (Shoal, Rise, Guest, Young, Stung) and stands out where it is written. So is kin,
// which eight cards say and no player took for the hunter's small ones (a stranger, 2026-12-24: "my own followers").
// The lead, 2026-12-23: "Make bold only what few cards carry and a player has to learn."
// Read by the cards' own sheet (client/letters.ts) and by the tooltips of cards, which explain the others (client/meant.ts).

import { TERM } from "./term-ids.ts";

export const EVERYDAY: ReadonlySet<string> = new Set([
  // who and what is there
  TERM.creature, TERM.follower, TERM.hunter, TERM.foe, TERM.body, TERM.size, TERM.floor, TERM.trick, TERM.source, TERM.mana, TERM.spent,
  // what it does
  TERM.join, TERM.sink, TERM.leave, TERM.grows, TERM.fall, TERM.drop, TERM.eat, TERM.strike, TERM.guard, TERM.block, TERM.wait, TERM.fresh, TERM.tapped, TERM.draw,
  // when
  TERM.round,
]);
