// The words of the game that mean on a card what they mean anywhere: creatures and what they do on every other card, and
// the things the water itself shows. They look like their sentence; pointed at, each still says what it is. A word that is
// not here is one a player has to learn (Shoal, Rise, Guest, Young, Stung) and stands out where it is written.
// The lead, 2026-12-23: "Make bold only what few cards carry and a player has to learn."
// Read by the cards' own sheet (client/skin.tsx) and by the tooltips of cards, which explain the others first.

import { TERM } from "./term-ids.ts";

export const EVERYDAY: ReadonlySet<string> = new Set([
  // who and what is there
  TERM.creature, TERM.follower, TERM.kin, TERM.hunter, TERM.foe, TERM.body, TERM.size, TERM.floor, TERM.copy,
  TERM.source, TERM.mana, TERM.stones, TERM.glow, TERM.drift, TERM.heat, TERM.trick, TERM.held, TERM.spent,
  // what it does
  TERM.join, TERM.sink, TERM.leave, TERM.grows, TERM.fall, TERM.drop, TERM.eat, TERM.strike, TERM.guard, TERM.wait, TERM.block, TERM.tapped, TERM.ink, TERM.draw, TERM.look,
  // when
  TERM.round,
]);
