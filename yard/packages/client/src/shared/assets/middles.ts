// Where a card's picture is cut from, for the pictures whose subject does not stand in their middle. A card shows a part of
// its painting (CSS `cover`): the whole width and a band of the height in most places, a tall piece from the middle on a
// narrow card in a full hand. One row for each such picture, as `object-position` takes it: how far across the piece lies
// where the sides are cut, and how far down where the top and the foot are, in percent. Any other picture is cut from its
// middle.

export const MIDDLES: Readonly<Record<string, readonly [across: number, down: number]>> = {
  // The bottle and the hat: the one lies at the upper left, over the other.
  "card/duck": [31, 16],
  // His eyes and the light in the drawer, which is at his right hand.
  "card/snoop": [62, 50],
};

/** The CSS `object-position` of the picture `key`, or null for one cut from its middle. */
export function middleOf(key: string): string | null {
  const at = MIDDLES[key];
  return at === undefined ? null : `${at[0]}% ${at[1]}%`;
}
