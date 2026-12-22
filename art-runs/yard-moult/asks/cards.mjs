// What every picture of a card is asked for with.
import { PALE, scene } from "./style.mjs";

export const SHE = "The woman in the reference picture is Dame Gunnora: keep her tired weathered face, her cropped grey-brown hair, her broad lopsided body, the huge crusher claw on her right arm, the small slender claw on her left, and her fluted lobster-blue and horn-yellow plates exactly as they are there.";
const PLATE = "A picture for a playing card, to be read at the size of a thumb: one thing happening, seen close, large in the frame, a strong simple shape against plain pale chalk-coloured vellum with a hard cast shadow and almost nothing else. Every beast in it is the real animal, very large, with no human expression.";
// The pale woman is painted from hero/soft-a, the one sheet chosen for her out of list 24.
const SOFT = `The FIRST reference picture is Dame Gunnora in the hour after she has cast her shell: keep that face, that wet hair, that lopsided body and exactly that hide. ${PALE}`;
const CAST = "keep the forms and colours of the empty blue shell in it; nobody is inside that shell.";
const WHO = {
  hard: { refs: ["hero/idle.png"], words: SHE },
  soft: { refs: ["hero/soft-a.png"], words: SOFT },
  both: { refs: ["hero/soft-a.png", "hero/idle.png"], words: `${SOFT} The SECOND reference picture is the same woman in her hard shell: where the words below say that something on her is still hard and blue, it looks as it does there.` },
  leaves: { refs: ["hero/soft-a.png", "cast/stand.png"], words: `${SOFT} The SECOND reference picture is the shell she came out of: ${CAST}` },
  cast: { refs: ["cast/stand.png"], words: `The reference picture is the empty shell meant here: ${CAST}` },
  none: { refs: undefined, words: "" },
};
export const card = (id, who, words) => scene(`card/${id}.png`, "1536x1024", `${PLATE} ${WHO[who].words} ${words}`, WHO[who].refs);
