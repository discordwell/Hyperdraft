// The painter's lists for Moult are made here, so that every picture is asked for in the same words.
// node art-runs/yard-moult/asks/<n>.mjs writes <n>.json beside it. Pictures come back under ../in/.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const HAND = "Watercolour and opaque body colour on vellum, in the manner of a German nature study of about 1503, as exact as Dürer's stag beetle, his great piece of turf and his blue roller's wing: every hair, pit, seam, spine and joint observed from life and drawn with the point of a very fine brush, small hatched strokes turning the form, matt and dry, never glossy, never airbrushed, no outlines like a cartoon. Cold north daylight from the upper left. Restrained colour: chalk white, lobster blue, verdigris, horn yellow, bone, umber, the green of a rose chafer. Nothing red, pink or orange anywhere. Grave and exact, like a plate made by somebody who had the thing in front of them; nothing cute, comic, friendly or fantastic about it. No text, no lettering, no signature, no border.";
export const CUT = "One figure alone, whole, nothing cut off by the edge, on a fully transparent background with clean real alpha down to the finest hair and spine. No ground, no cast shadow, no other object.";
export const BEAST = "It is the real animal, enlarged, with the real animal's number of legs, joints, proportions and posture and no human features at all: no expression, no eyebrows, no smile, eyes as the real animal has them. It has weight and could hurt somebody. Seen from the side at the eye level of a standing person, facing LEFT, its outline odd and unmistakable as a plain black shape.";
export const HER = "Dame Gunnora Tull, a woman of forty-three. A tired, plain, weathered human face with a broken nose and heavy eyelids, brown hair going grey, cropped by herself, no helmet; the head set low between very broad shoulders. From the neck down she has no skin and wears no armour: she has grown a shell, a living carapace in the forms of fluted German plate of 1510, ribbed and overlapping, with lobster-like bands across the belly and hips, deep lobster blue going to horn yellow at the edges and verdigris in the joints, scarred and chipped. Her right arm is one huge crusher claw, blunt-toothed, as long as her torso, heavy, carried low. Her left arm ends in a small slender claw that has grown back too small. Two sturdy jointed legs, planted wide. Wide, lopsided, heavy, dignified, dangerous, a working soldier and not a heroine.";

export const SAME = "The reference picture is this same woman: keep her face, her age, her cropped grey-brown hair, her broad lopsided body, every plate, its fluting, its colours and its chips exactly as they are there, painted by the same hand at the same scale, her head as large on the page as it is there. Only the pose is new. She faces RIGHT.";
export const PALE = "She has just climbed out of her old shell and the new one has not hardened: the same fluted plates and the same great claw, but soft, thin, wet and a little wrinkled, sagging where they should stand up, the colour of a peeled raw prawn, grey-white and half translucent with faint blue in the folds and no blue or yellow plate left anywhere on her. Her face, hair and hands are as before; her hair is wet.";
export const KIN = "The reference picture is this same animal: the same species, colours, markings, hair and proportions, painted by the same hand at the same scale. Only the pose is new.";

export const list = (n, entries) => {
  const out = fileURLToPath(new URL(`./${n}.json`, import.meta.url));
  writeFileSync(out, `${JSON.stringify(entries, null, 1)}\n`);
  console.log(`${entries.length} pictures in ${out}`);
};
export const cut = (path, size, words, refs) => ({ out: `../in/${path}`, size, transparent: true, ...(refs === undefined ? {} : { refs: refs.map((r) => `../in/${r}`) }), prompt: `${CUT} ${words} ${HAND}` });
export const scene = (path, size, words, refs) => ({ out: `../in/${path}`, size, ...(refs === undefined ? {} : { refs: refs.map((r) => `../in/${r}`) }), prompt: `${words} ${HAND}` });
