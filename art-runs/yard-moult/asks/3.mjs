// The same woman while she is Soft, the shell fallen, and she at rest and beaten.
import { PALE, SAME, cut, list } from "./style.mjs";
const refs = ["hero/idle.png", "concept/moult.png"];
const soft = (name, size, words) => cut(`hero/${name}.png`, size, `${SAME} ${PALE} ${words}`, refs);
const she = (name, size, words) => cut(`hero/${name}.png`, size, `${SAME} ${words}`, ["hero/idle.png"]);

list(3, [
  soft("soft-windup", "1536x1024", "She has swung the great pale claw right back behind her at shoulder height, body coiled and twisted, back knee deeply bent, the small claw stretched out in front, the soft plates dragging and flapping with the swing."),
  soft("soft-crush", "1536x1024", "The moment the blow lands: a long low lunge to the right, front leg far forward, the great pale claw at the full length of the arm in front of her at chest height, just slamming shut, water flying off it, teeth set."),
  soft("soft-jab", "1536x1024", "A quick straight thrust with the small slender pale left claw at throat height, the whole left arm out to the right; the great pale claw hangs low by her knee."),
  soft("soft-slip", "1536x1024", "She slips under a blow: folded almost double at the waist and turned sideways, one hand on the ground, back flat, the great pale claw trailing behind her, looking up from under at what has just gone over her head."),
  soft("soft-hurt", "1024x1536", "She has just been hit hard from the right with nothing hard on her: folded around the blow, both feet leaving the ground, the great pale claw flung out behind, mouth open."),
  she("beaten", "1536x1024", "She is down: on her knees and one elbow on the ground, the great claw lying open in front of her where it fell, cracks all through the plates and several of them gone, her head hanging, still breathing."),
  she("rest", "1024x1536", "She sits on nothing visible as on a low stool, legs apart, tired, the great claw resting on the ground beside her, and works something out from under a plate on her thigh with the tip of the small claw, looking down at what she is doing."),
  cut("cast/fallen.png", "1536x1024", "The empty shell of the woman in the first reference picture, with nobody in it, fallen on its face and collapsed: the same deep lobster blue and horn yellow fluted plates, the back split open from neck to hips and gaping, black and hollow inside, one arm folded under, the huge crusher claw lying open on its side, the legs come apart at the knee. An empty collar and no head.", refs),
]);
