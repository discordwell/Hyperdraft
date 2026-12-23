// What every picture of a card is asked for with.
import { PALE, scene } from "./style.mjs";

export const SHE = "The woman in the reference picture is Dame Gunnora: keep her tired weathered face, her cropped grey-brown hair, her broad lopsided body, the huge crusher claw on her right arm, the small slender claw on her left, and her fluted lobster-blue and horn-yellow plates exactly as they are there.";
// The painter found (23 December): "a picture for a playing card" comes back upright whatever size is asked, so it begins and
// ends with its shape; and a blue plate with no reference becomes a beetle's, so a card with any part of her in it names her.
export const PLATE = "A WIDE picture in landscape format, 3 to 2, to be printed small: one thing happening, seen close, large in the frame, a strong simple shape against plain pale chalk-coloured vellum with a hard cast shadow and almost nothing else. Every beast in it is the real animal, very large, with no human expression.";
export const END = "It is not an upright card.";
// The pale woman is painted from hero/soft-a, the one sheet chosen for her out of list 24.
const SOFT = `The FIRST reference picture is Dame Gunnora in the hour after she has cast her shell: keep that face, that wet hair, that lopsided body and exactly that hide. ${PALE}`;
const CAST = "keep the forms and colours of the empty blue shell in it; nobody is inside that shell.";
export const WHO = {
  hard: { refs: ["hero/idle.png"], words: SHE },
  soft: { refs: ["hero/soft-a.png"], words: SOFT },
  both: { refs: ["hero/soft-a.png", "hero/idle.png"], words: `${SOFT} The SECOND reference picture is the same woman in her hard shell: where the words below say that something on her is still hard and blue, it looks as it does there.` },
  leaves: { refs: ["hero/soft-a.png", "cast/stand.png"], words: `${SOFT} The SECOND reference picture is the shell she came out of: ${CAST}` },
  cast: { refs: ["cast/stand.png"], words: `The reference picture is the empty shell meant here: ${CAST}` },
  // Only a piece of her is to be seen: a claw, a plate, an arm somebody has torn off.
  part: { refs: ["hero/idle.png"], words: "The reference picture is for the make and colour of her armour only: the huge crusher claw of her right arm, the small slender claw of her left, the fluted lobster-blue plates with horn-yellow edges. Every blue thing in this picture is a piece of that woman and looks exactly as it does there. The woman herself is not in the picture." },
  owns: { refs: ["cast/stand.png", "hero/idle.png"], words: `The FIRST reference picture is the empty shell meant here: ${CAST} The SECOND is the living woman it belongs to, in the hard shell she wears now, for whatever of her is to be seen.` },
  none: { refs: undefined, words: "" },
};
export const card = (id, who, words) => {
  const asked = scene(`card/${id}.png`, "1536x1024", `${PLATE} ${WHO[who].words} ${words}`, WHO[who].refs);
  return { ...asked, prompt: `${asked.prompt} ${END}` };
};
