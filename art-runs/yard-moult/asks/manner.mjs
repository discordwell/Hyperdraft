// The manner of every picture in Moult, chosen on 23 December from six samples (the owner: "if you have a unified aesthetic that's fine").
// WHICH is the one switch; book.mjs turns every older list over into it. Nothing here says what is in a picture, only how it is made.
export const WHICH = "bestiary";
const LIMBS = "What it strikes with lies clear of the body, with bare paper to be seen all round it from the joint outward; the joint is a narrow crease or ring that is plainly drawn; no limb crosses the face or the chest, nothing is cut off by the edge.";
const FLAT = "Shade is made with cut lines only, never with grey wash, never with colour. The colour is flat and thin, laid on by hand afterwards in three or four areas a figure, a hair past the line here and there, with bare paper left for the lights; no gradient, no gloss, no airbrush, no photographic detail. Pigments: lobster blue, verdigris, horn yellow, umber, the green of a rose chafer; nothing red, pink or orange. Grave and exact, made by somebody who had the thing in front of them; nothing cute, comic, friendly or fantastic. No text, no lettering, no signature, no border, no old-paper stains.";
const TEMPERA = "a miniature from a great bestiary of about 1280, egg tempera on vellum: one firm dark brown-black contour of even weight, closed all the way round every form; inside it flat clear opaque colour in a few areas, with a few simple folds of one darker tone and a thin line of ochre or gold along the edges of plates; no photographic light, no soft shading, no cast shadow, no gloss, no fine texture of skin or hair. Colours: ultramarine, green earth, verdigris, ochre, umber, slate, lead white and bone; nothing alive is red, pink or orange. The animals keep their true anatomy, number of legs and proportions exactly and could hurt somebody. An insect's or a crab's eye is one plain dark bead of a single flat colour: no white, no ring, no pupil, no highlight, and no line or ridge above it that could be read as a brow. A hard shell is smooth: the few lines on it run along its true seams and ridges, never loose wrinkles. The paint is laid by hand with a brush, a little uneven inside the contour, not the even fill of a drawing program. The people are grown, tired and plain. These painters were in earnest: nothing cute, comic, friendly or fantastic. No text, no lettering, no signature, no border and no frame.";
export const MANNERS = {
  bestiary: {
    sample: "bestiary",
    hand: `The whole picture is one thing made by one hand in this manner: ${TEMPERA}`,
    // The painter, 23 December: the manner comes from the key picture, first among the references, and not from a paragraph of words.
    key: "The FIRST reference picture is a page of the book this belongs to. Make it in exactly that manner: the weight of its dark contour, its flat opaque colour, its few folds, its thin line of ochre along edges. Copy nobody and nothing out of it.",
    care: "Colours: ultramarine, green earth, verdigris, ochre, umber, slate, bone; brown stays umber and never turns red. Beasts keep their true anatomy and number of legs; an insect's or a crab's eye is one plain dark bead. Shells are smooth. People are grown, tired and plain. No shadow, no gloss, no lettering, no border.",
    ground: "The picture is a very wide strip, 3 to 1, a frieze: it is composed for that width from the start and not cropped from a taller picture. Trees, houses and rocks are patterned ornaments with the same firm contour, few, standing well apart from each other across the whole width, each upright thing no wider than a twentieth of the picture, their tops cut off by the upper edge. Everything between and behind them, where a painter of that time laid gold instead of a sky, is left fully transparent, with clean real alpha: the gold is laid in later. At the very bottom one level strip of floor from edge to edge, no higher than an eighth of the picture, flat colour with a small sparse sprig pattern in a slightly darker tone of the same colour, quiet, never red, so that figures can stand in front of it.",
    field: "It is a miniature on a leaf of that book. Everything behind the people and things, where a painter of that time laid gold instead of a wall or a sky, is left fully transparent, with clean real alpha: the gold is laid in later. Only what matters is painted, large and few, standing on one narrow level strip of floor.",
  },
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
