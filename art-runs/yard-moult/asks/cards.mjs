// What every picture of a card is asked for with.
import { PALE, scene } from "./style.mjs";

export const SHE = "The woman in the reference picture is Dame Gunnora: keep her tired weathered face, her cropped grey-brown hair, her broad lopsided body, the huge crusher claw on her right arm, the small slender claw on her left, and her fluted lobster-blue and horn-yellow plates exactly as they are there.";
const PLATE = "A picture for a playing card, to be read at the size of a thumb: one thing happening, seen close, large in the frame, a strong simple shape against plain pale chalk-coloured vellum with a hard cast shadow and almost nothing else. Every beast in it is the real animal, very large, with no human expression.";
const REFS = { hard: ["hero/idle.png"], soft: ["hero/idle.png", "concept/moult.png"], cast: ["concept/moult.png"], none: undefined };
export const card = (id, who, words) => scene(`card/${id}.png`, "1536x1024", `${PLATE} ${who === "hard" ? SHE : who === "soft" ? `${SHE} ${PALE}` : who === "cast" ? "The empty blue shell on the left of the reference picture is the shell meant here: keep its forms and colours." : ""} ${words}`, REFS[who]);
