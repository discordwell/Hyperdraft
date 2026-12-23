// Fourteen card pictures again, each from another place: 28 of 98 had come back as the same two shots.
// node art-runs/yard-moult/asks/126.mjs writes 126.json (six) and 127.json (eight). They take the old pictures' names.
//
// manner-bestiary.png shows her at the left and a stag beetle at the right, and cards that asked for neither came back so.
// The manner comes from a finished card without a figure here, and where things stand from a black shape in ../book/black/.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { END } from "./cards.mjs";
import { HAND_NOW as M } from "./manner.mjs";

const CARD = (id) => `../book/card/${id}.png`, BLACK = (id) => `../book/black/${id}.png`;
const PLACE = "It is the picture on a playing card: 180 px wide in the hand, 420 px when it is offered, cut out, on full transparency.";
/** The words of the other cards but for "seen close, large in the frame": how near it is seen is each card's own. */
const FRAME = (far) => `A WIDE picture in landscape format, 3 to 2, to be printed as small as a matchbox: one thing happening, ${far}, few lines, one or two strong plain shapes and nothing else. Nothing that matters lies in the upper or the lower eighth. The heaviest contour is about one part in ninety of the picture's width, and every thing, white and ochre ones too, is closed by its contour, because the picture will stand on fields of several colours. What runs out of the picture is cut off straight by its edge. On a fully transparent background with clean real alpha: the ground behind is laid in later, so no floor, no paper, no shadow.`;
const SHAPE = "The SECOND reference picture is a black shape on white. The composition, and nothing else, is that of the black picture: from where it is seen, where each thing stands, how large it is and what runs out of the picture. Its black and white, its rough outlines and its white lines are not to be copied: every form is drawn properly and painted in colour in the manner of the first, and what is white around the shapes there is transparent here.";
const WINDOW = "In the game this picture is often cut from below and at both sides: what it is about lies in the upper half, between the left and the right quarter.";
const SHELL = "Whatever is seen of her shell is ultramarine with ochre edges, the great claw on her right arm, the small slender one on her left.";
const PIECE = "Every blue thing in the picture is a piece of one woman's shell, ultramarine with ochre edges. The woman herself is not in the picture: no face, no figure.";
const HAIR = "Her hair is short, rough and brown with much grey.";
const FACE = "She is a woman of forty-three, tired, the nose broken once and set a little crooked, heavy eyelids, thin arched brows that are lifted and not drawn into a scowl, a fuller lower lip, a soft jaw, a little slack, that runs in one curve to a small round chin, short rough brown hair with much grey.";
const NTH = ["THIRD", "FOURTH"];
/** What each picture beside the first two is there for. */
const MAKE = {
  joint: [CARD("joint"), "the make of the small blue claw and of a smooth black wing case"],
  holding: [CARD("holding"), "the make of the small blue arm and of a black, spined leg"],
  after: [CARD("after"), "the make of an arm of hers that has been torn off at the shoulder"],
  scab: [CARD("scab"), "the make of her plates seen near, broken edges too"],
  plate: [CARD("plate"), "the make of her plates: smooth, fluted, ochre along the edge"],
  claws: [CARD("twogrew"), "the make of her two claws, the great one and the small one"],
  head: [BLACK("head"), "whose head it is: the hair, the face and its age, not its turn"],
  hair: [BLACK("hair"), "the hair on the back of her head"],
  buckle: [BLACK("buckle"), "the strap and its buckle"],
};

/** `eye`, the place it is seen from, begins the order ("the eye is" would have an eye painted); `far` stands in the frame; `not` is what the old picture had and this one has not. */
const card = (id, { eye, far, what, who, not, make }) => {
  const pieces = make.map((k, i) => `The ${NTH[i]} reference picture is only for ${MAKE[k][1]}; its position and its composition are not to be copied.`).join(" ");
  return { out: CARD(id), size: "1536x1024", transparent: true, refs: [CARD("cut"), BLACK(id), ...make.map((k) => MAKE[k][0])],
    prompt: `${eye} ${M.key} ${PLACE} ${FRAME(far)} ${SHAPE} ${pieces} What it is: ${what} ${who} In this picture there is ${not} ${WINDOW} ${M.care} ${END}` };
};

const SIX = [
  card("wait", {
    eye: "Seen from behind the head of a stag beetle and a little above it, looking out over it between its own two jaws.",
    far: "the beast's head so near that it is cut by the lower edge, the woman beyond it small",
    what: "The back of the beetle's black head lies along the lower edge, and its two great toothed jaws rise from it like the two sides of a gate, wide open, one near the left edge and one near the right, their points bent toward each other at the top; its two elbowed feelers stand out low at the sides. Between the jaws, small and four paces off, stands a broad woman in a blue shell, seen from the front down to the hips. She holds the beast off with one straight arm that comes toward us: the small slender claw of her left arm lies flat on its brow. She does not look at it: her face is turned away to the left, to somebody outside the picture. The great claw of her right arm hangs idle. The beetle is near-black slate, its jaws dark umber.",
    who: `${SHELL} ${FACE}`,
    not: "no beetle seen from the side, no beetle's back or wing cases, no woman at the left with a beast at the right.",
    make: ["head"],
  }),
  card("rap", {
    eye: "Seen from as high as the top of a tree, straight down.",
    far: "seen from far above, the beast so large that it runs out of the picture below and at both sides",
    what: "The back of one enormous black ground beetle fills the picture like a hill: two smooth slate-black wing cases with a few long ribs, and down the middle, from the upper edge to the lower, the one straight seam where they meet, thinly edged with ochre. Of the beast nothing else is to be seen but a piece of a leg at the upper corners. On that back lies one small woman in a blue shell, flat on her front, whole, seen from above, not quite half as long as the picture is wide: her head is at the seam with one ear laid to it, the small slender claw of her left arm is lifted beside her head to knock, on the side of the picture's upper edge, the great claw of her right arm lies slack on the lower side, her legs are stretched out behind her to the left. She is the only blue and the only bright thing in the picture.",
    who: `${SHELL} ${HAIR}`,
    not: "no beetle's head, no jaws, no horns, no other beast, nobody standing, no face to be seen but a cheek.",
    make: ["joint"],
  }),
  card("better", {
    eye: "Seen from close behind a woman's left shoulder, past her head and along her own outstretched arm.",
    far: "her shoulder and head so near that the edge cuts them, the beast an arm's length beyond",
    what: "At the right, very large, is the back of her head, with nothing of the face; at the lower left, just as large, the round top of her left shoulder in blue plate. From that shoulder her left arm, thin and plated, goes away from us and grows small, and at the end of it an ant-lion has her by the wrist: we see the beast from the front, a flat, square, sand-coloured head with umber marks, and from it two long curved slate-grey jaws with three teeth each, which have closed round the arm from both sides. Two of its thin legs are seen at the left. She does not pull. The arm is whole and joined to her shoulder.",
    who: `${SHELL} ${HAIR}`,
    not: "no face, no great claw, no beast seen from the side and none at the right.",
    make: ["holding", "hair"],
  }),
  card("elbow", {
    eye: "Seen from a hand's breadth under a bent elbow, looking up at it.",
    far: "so near that only an elbow and a leg are in the picture",
    what: "From the right edge comes one bent arm in blue plate, foreshortened to a great wedge: the upper arm runs out of the picture above, the forearm below, and the sharp cop of the elbow points to the left, in the middle of the picture. Down from the upper left comes one black foreleg of a sexton beetle, with a spined shin, and it breaks on that point: the upper piece ends there in a jagged edge, the lower piece with its small foot joints and two hooks flies off to the lower left, joined to nothing, and a few black splinters fly round the break.",
    who: PIECE,
    not: "no face, no head, no hand, no claw, no body, no beetle's head or back.",
    make: ["holding"],
  }),
  card("arm", {
    eye: "Seen from the ground, straight in front of an ant that comes toward us.",
    far: "the ant near and large, the woman a long way behind it and very small",
    what: "One wood ant, umber and dark brown, is seen exactly from the front: a broad heart-shaped head with a plain dark eye at each side and two elbowed feelers, and behind it six thin jointed legs that spread to both sides like spokes. In its two toothed jaws it carries, slantwise across the picture, one blue plated arm: the torn end hangs at the lower left, the small slender claw stands up at the upper right. The arm is joined to nothing. Far behind, at the upper left, no higher than a third of the picture, a woman in a blue shell walks away from us, seen from behind. She has ONE arm now, the right one with the great claw; at her left shoulder there is nothing. She does not look round.",
    who: `${SHELL} ${HAIR}`,
    not: "no face of hers, no beetle, no ant from the side, nobody large at the left.",
    make: ["after"],
  }),
  card("pick", {
    eye: "Seen from as near as the tip of a finger, level with the plates.",
    far: "so near that one plate is wider than half the picture",
    what: "Along the lower edge lie a few broad blue plates, one over the other. From the upper left comes the tip of one small claw, a single smooth curved point, bone-white toward its end, and it has got under the edge of one plate and lifts it like a lid: the plate stands up on its right end, thin, its free edge chipped in three places. In the gap under it there is something pale and wet, soft hide with two thin folds and one drop of water.",
    who: PIECE,
    not: "no face, no hand, no arm, no great claw, no thigh, no body.",
    make: ["scab"],
  }),
];

const EIGHT = [
  card("tight", {
    eye: "Seen from straight behind a woman, at the height of her shoulder blades, three paces off.",
    far: "seen from head to hips, wide, exactly even on both sides",
    what: "Her broad back in blue plate fills the middle. The plates are too many and too close: at the neck, the shoulders and the armpits they are jammed over each other like badly stacked dishes, and so her arms cannot come down. Both upper arms stand straight out to the sides, level with the shoulders, both elbows stuck out as far as the picture is wide, and only the forearms hang from them, the great claw at the right, the small slender claw at the left. Between each arm and the body there is a wide empty gap. Of her head only the back of the hair is seen, sunk between the plates.",
    who: `${SHELL} ${HAIR}`,
    not: "no face, no split or seam down the back, no beast, no arm that hangs down close to the body.",
    make: ["plate", "hair"],
  }),
  card("chin", {
    eye: "Seen from the floor at a woman's feet, looking straight up at her.",
    far: "seen from below, steeply foreshortened, broad at the lower edge and narrow at the top",
    what: "Her blue shell rises like a tower of plates: the skirts of it run out of the picture below, each ring above is narrower, and at the very top, small, out of the collar, comes her bare head thrown far back: the throat, the underside of the jaw, and the round chin held up as the highest point but for the tip of the nose; the hair hangs down at the left. From the upper right a smooth black leg of a huge spider reaches over her, and its foot with two curved hooks comes down on that chin. It has not touched her yet.",
    who: `${SHELL} She is a woman of forty-three with a soft jaw and a small round chin, ${HAIR.replace("Her hair is ", "her hair ").replace(/\.$/, "")}.`,
    not: "no hand at the chin, no great claw low at the left, no eyes looking at us, no smile, no body of the spider.",
    make: ["plate"],
  }),
  card("eatone", {
    eye: "Seen from as high as a ceiling, looking straight down on a table.",
    far: "seen from a room's height, few things with wide gaps between them",
    what: "A round plain umber table top, seen from straight above as a circle that runs out of the picture below. At its upper side sits a woman in a blue shell, and from above there is only this of her: the crown of her head, both shoulders, and one arm. The right arm lies round the left side of the table, its great claw near the middle. At her other shoulder there is no arm: the plate ends in a round empty hole. In the middle of the table stands one white dish, and on it lies her own small slender claw, blue, cracked open across, a little white meat in it, a few bits of shell beside it. It is joined to nothing. She has ONE arm.",
    who: `${SHELL} ${HAIR}`,
    not: "no face, no mouth, nobody seen from the front or the side, no second arm, no knife, no other food.",
    make: ["claws", "hair"],
  }),
  card("busy", {
    eye: "Seen from close behind a woman's right hip and at its height.",
    far: "so near that one great claw fills half the picture",
    what: "The huge crusher claw of her right arm comes in from the right edge and holds the end of a brown leather strap between its blunt teeth and draws it through a large ochre buckle in the middle of the picture; behind the strap, along the lower left, is a piece of her blue hip plate. Above, at the upper edge, quite small, the small slender claw of her left arm comes in from the left and has just struck the head of a hornet, which flies off to the right over the great claw: only the head, yellow, with two dark bean-shaped eyes, two feelers and two short jaws. The two claws have nothing to do with each other.",
    who: PIECE.replace("a piece of one woman's shell", "a piece of one woman's shell or one of her two claws"),
    not: "no face, no head of hers, no chest, no beetle, no hornet's body.",
    make: ["claws", "buckle"],
  }),
  card("drop", {
    eye: "Seen from low behind a woman, looking through under her left armpit, between her hanging arm and her side.",
    far: "her arm and her side so near that they are cut by the edges, the beast beyond them far off and small",
    what: "Two great dark masses of blue plate stand at the left and the right edge and meet above in the armpit: at the left the inside of her hanging left arm, at the right her flank. They leave one tall empty arch in the middle. In that arch, small and still a long way off, a green tiger beetle comes running straight at us, seen from the front: a broad head with a big plain dark eye at each side, two crossed ivory jaws, two feelers, and all six long thin legs in full stride. It is the only other thing in the picture.",
    who: PIECE,
    not: "no face, no great claw, no second beast, no beast seen from the side.",
    make: ["plate"],
  }),
  card("letthem", {
    eye: "Seen from straight in front of a woman, at the height of her chin, two paces off.",
    far: "seen from the head to the belt, as even on both sides as a door",
    what: "She stands square to us, her head straight in the middle, her eyes shut, her mouth closed and calm; both arms hang straight down at her sides and she does nothing. From the left edge and from the right edge, at the same height, comes one short stout black pincer, spined, the pincers of a whip scorpion, and each has just pulled a blue plate off one of her shoulders and holds it, bent, with a jagged edge. Under the missing plates there is a green lining and nothing else.",
    who: `${SHELL} ${FACE}`,
    not: "no beast's head or body, no beetle, no horns, no turned body, no raised arm.",
    make: ["head", "scab"],
  }),
  card("isthat", {
    eye: "Seen from a hand's breadth in front of a breastplate, straight at it.",
    far: "so near that the breastplate runs out of the picture at the left, at the right and below",
    what: "One smooth, broad blue breastplate, fluted with a few long lines, fills the picture. Straight across it goes one single thin white scratch, long, a little slanting, and that is all that has happened. At the top, over the ochre rim of the plate, two tired eyes with heavy lids look down at the scratch, with the brows and the rough hair above them; the rim hides everything below the eyes.",
    who: `${SHELL} ${FACE.replace("the nose broken once and set a little crooked, heavy eyelids", "heavy eyelids").replace(/a fuller lower lip,.*?chin, /, "")}`,
    not: "no nose, no mouth, no arms, no claws, no legs, no beast and no beast's leg.",
    make: ["plate", "head"],
  }),
  card("bigger", {
    eye: "Seen from far off, level with the middle of the thing.",
    far: "seen from far off, whole and small, with much empty space on every side",
    what: "One enormous blue shell stands alone in the middle, seen from the front, as broad as it is high, like a bell: it is made for somebody twice as large as the woman in it. Its collar is a wide open ring with a gap all round her, and over the rim of the collar there is only the hair and the two eyes of a small head. Both sleeves hang straight down as far as the skirts do: at the right side of the picture the sleeve ends in an open empty cuff, at the left side in the great claw, which lies there slack. Skirts, cuff and claw all end on one level line.",
    who: `${SHELL} ${HAIR}`,
    not: "no nose, no mouth, no neck, no hands, no beast, nothing beside the shell.",
    make: ["plate", "head"],
  }),
];

for (const [n, l] of [[126, SIX], [127, EIGHT]]) {
  writeFileSync(fileURLToPath(new URL(`./${n}.json`, import.meta.url)), `${JSON.stringify(l, null, 1)}\n`);
  console.log(`${l.length} pictures in ${n}.json`);
}
