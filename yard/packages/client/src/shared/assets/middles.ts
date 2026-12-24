// Where a card's picture is cut from, for the pictures whose subject does not stand in their middle. A card shows a part of
// its painting (CSS `cover`): the whole width and a band of the height in most places, a tall piece from the middle on a
// narrow card in a full hand. One row for each such picture, as `object-position` takes it: how far across the piece lies
// where the sides are cut, and how far down where the top and the foot are, in percent. Any other picture is cut from its
// middle.

export const MIDDLES: Readonly<Record<string, readonly [across: number, down: number]>> = {
  // The big man's eyes, over the thumb.
  "card/bluff": [60, 8],
  // The man at the end of the bar, whose hat is near the upper edge, and the glass.
  "card/buy_him_a_drink": [46, 10],
  // The hand on the book, and under it, at the lower edge, the face.
  "card/by_the_book": [32, 94],
  // The bottle and the hat: the one lies at the upper left, over the other.
  "card/duck": [31, 16],
  // His eyes beside the fist.
  "card/haymaker": [62, 50],
  // The eye over the lid's rim, and the club's end on the lid.
  "card/keep_an_eye_out": [35, 25],
  // The shadow's hat, and the man under its arm.
  "card/lean_on_him": [45, 17],
  // The striker's face at the upper edge, over his fist in the hat.
  "card/pass_the_hat": [49, 8],
  // The jester from his bells down.
  "card/see_through_him": [47, 20],
  // His eyes and the light in the drawer, which is at his right hand.
  "card/snoop": [62, 50],
  // The big man's face, and the hand on the other's head.
  "card/stiff_arm": [45, 16],
  // His face and his open hand, clear of the fingers held out to him at the right.
  "card/talk_him_down": [53, 16],
  // The fingers on the chain and the flame.
  "card/the_long_con": [45, 50],
};

/** The CSS `object-position` of the picture `key`, or null for one cut from its middle. */
export function middleOf(key: string): string | null {
  const at = MIDDLES[key];
  return at === undefined ? null : `${at[0]}% ${at[1]}%`;
}
