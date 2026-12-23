// What the parts of an act are worth, in acts. An act is a card used: a card, and the room to use it. The room is an energy,
// for its deed, or a pitch, for its symbols. The parts are not worth the same, because a turn does not run short of them alike:
// of the cards drawn two or three a turn are thrown away unused, of the energy one, and of the pitches a third of one.
//
// Read from fights played twice, with one thing more and without (tools/acts/try.ts each:..., and keepsakes one by one):
// how much sooner a fight is over for a card, an energy or a pitch, against a symbol put on the case by nobody, which is 1.
export const CARD = 0.25, ENERGY = 0.5, PITCH = 0.75;
/** What a starter card's deed is worth: what it is played with. So a starter card, played, comes to 0. */
export const DEED = CARD + ENERGY;

export type Gave = Partial<Record<"energy" | "draws" | "limit" | "back" | "kept" | "fills", number>>;
/** The acts in what one thing gave. */
export const actsIn = (d: Gave): number => (d.energy ?? 0) * ENERGY + ((d.draws ?? 0) + (d.back ?? 0) + (d.kept ?? 0)) * CARD + (d.limit ?? 0) * PITCH + (d.fills ?? 0);
