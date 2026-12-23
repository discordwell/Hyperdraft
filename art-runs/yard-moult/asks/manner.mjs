// The manner of every picture in Moult, chosen on 23 December from six samples (the owner: "if you have a unified aesthetic that's fine").
// WHICH is the one switch; book.mjs turns every older list over into it. Nothing here says what is in a picture, only how it is made.
export const WHICH = "wood";
const LIMBS = "What it strikes with lies clear of the body, with bare paper to be seen all round it from the joint outward; the joint is a narrow crease or ring that is plainly drawn; no limb crosses the face or the chest, nothing is cut off by the edge.";
const FLAT = "Shade is made with cut lines only, never with grey wash, never with colour. The colour is flat and thin, laid on by hand afterwards in three or four areas a figure, a hair past the line here and there, with bare paper left for the lights; no gradient, no gloss, no airbrush, no photographic detail. Pigments: lobster blue, verdigris, horn yellow, umber, the green of a rose chafer; nothing red, pink or orange. Grave and exact, made by somebody who had the thing in front of them; nothing cute, comic, friendly or fantastic. No text, no lettering, no signature, no border, no old-paper stains.";
export const MANNERS = {
  wood: {
    sample: "woodcut",
    hand: `A woodcut of about 1550, coloured by hand, like the beasts in Gessner's book and the best blocks after Dürer: a strong black contour, closed all the way round, that swells and thins as a knife cuts it, and inside it few, long, sure lines following the form; a black thing is solid black with white lines cut into it. ${FLAT}`,
    ground: "The same woodcut manner but far lighter than the figures that will stand in front of it: thin open lines, no solid black, one single thin wash of colour over some of it, and toward the lower edge the ground thins out into plain empty paper.",
  },
  engraved: {
    sample: "engraving",
    hand: `A copper engraving of about 1700, coloured by hand, as in Merian's and Rösel's books of insects: a firm black contour closed all the way round, and inside it even hatched lines that follow the form. ${FLAT}`,
    ground: "The same engraved manner but far lighter than the figures that will stand in front of it: thin open lines, one single thin wash over some of it, and toward the lower edge the ground thins out into plain empty paper.",
  },
};
export const LIMB = LIMBS;
export const HAND_NOW = MANNERS[WHICH];
