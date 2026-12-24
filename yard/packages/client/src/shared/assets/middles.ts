// Where a card's picture is cut from, for the pictures whose subject does not stand in their middle. A card shows a part of
// its painting (CSS `cover`): the whole width and a band of the height in most places, a tall piece from the middle on a
// narrow card in a full hand. One row for each such picture, as `object-position` takes it: how far across the piece lies
// where the sides are cut, and how far down where the top and the foot are, in percent. Any other picture is cut from its
// middle.

export const MIDDLES: Readonly<Record<string, readonly [across: number, down: number]>> = {
  // The whole hand, and the drops under its finger.
  "card/bleed_him_dry": [43, 45],
  // The big man's eyes, over the thumb.
  "card/bluff": [60, 8],
  // The man at the end of the bar, whose hat is near the upper edge, and the glass.
  "card/buy_him_a_drink": [46, 10],
  // The hand on the book, and under it, at the lower edge, the face.
  "card/by_the_book": [32, 94],
  // The smear of chalk on the hat, and at the sides the two who stare at it.
  "card/chalked_hat": [45, 30],
  // His mouth and the hat beside it, with the paper balls.
  "card/clear_your_head": [38, 45],
  // His grin and the hat on his heart, with the clubs behind his shoulder; his head is near the upper edge.
  "card/come_on_in": [47, 14],
  // His grin at the thumb; further left the hand stands without his face.
  "card/crack_wise": [53, 42],
  // The table, with the man at its far side who falls and his own hat at the near one.
  "card/cut_me_in": [48, 20],
  // The bald man with his hand over his mouth, and the edge of the photograph.
  "card/dig_up_dirt": [48, 35],
  // The stool's seat and the face it meets.
  "card/drunk_and_disorderly": [73, 40],
  // The bottle and the hat: the one lies at the upper left, over the other.
  "card/duck": [31, 16],
  // The white palm with the envelope, in the lower half.
  "card/every_man_has_his_price": [52, 78],
  // The big man's face between his two palms; his hat is near the upper edge.
  "card/everybody_freeze": [49, 12],
  // His eyes beside the fist.
  "card/haymaker": [62, 50],
  // The eye over the lid's rim, and the club's end on the lid.
  "card/keep_an_eye_out": [35, 25],
  // The shadow's hat, and the man under its arm.
  "card/lean_on_him": [45, 17],
  // The glass at his mouth, at the upper edge, and the sole.
  "card/one_for_the_road": [46, 0],
  // The striker's face at the upper edge, over his fist in the hat.
  "card/pass_the_hat": [49, 8],
  // the pin, the hand and the photograph; the man beside it is only half in
  "card/pin_it_on_him": [40, 50],
  // The jester from his bells down.
  "card/see_through_him": [47, 20],
  // His closed eyes and mouth over the file's cord.
  "card/sleep_on_it": [44, 45],
  // His eyes and the light in the drawer, which is at his right hand.
  "card/snoop": [62, 50],
  // The fingers with the two cards, over the deck.
  "card/stack_the_deck": [33, 52],
  // The big man's face, and the hand on the other's head.
  "card/stiff_arm": [45, 16],
  // His face and his open hand, clear of the fingers held out to him at the right.
  "card/talk_him_down": [53, 16],
  // The fingers on the chain and the flame.
  "card/the_long_con": [45, 50],
  // The fist, and under it the blade in the turned folds.
  "card/twist_the_knife": [42, 50],
  // His eyes, the mouthpiece, and the hand on the red stain.
  "card/word_gets_around": [46, 25],
};

/** The CSS `object-position` of the picture `key`, or null for one cut from its middle. */
export function middleOf(key: string): string | null {
  const at = MIDDLES[key];
  return at === undefined ? null : `${at[0]}% ${at[1]}%`;
}
