// She at rest and beaten, and the shell fallen. (Her soft poses were here; they come again from the soft sheet that list 24 settles.)
import { SAME, cut, list } from "./style.mjs";
const she = (name, size, words) => cut(`hero/${name}.png`, size, `${SAME} ${words}`, ["hero/idle.png"]);

list(3, [
  she("beaten", "1536x1024", "She is down: on her knees and one elbow on the ground, the great claw lying open in front of her where it fell, cracks all through the plates and several of them gone, her head hanging, still breathing."),
  she("rest", "1024x1536", "She sits on nothing visible as on a low stool, legs apart, tired, the great claw resting on the ground beside her, and works something out from under a plate on her thigh with the tip of the small claw, looking down at what she is doing."),
  cut("cast/fallen.png", "1536x1024", "The empty shell in the reference picture, with nobody in it, fallen on its face and collapsed: the same deep lobster blue and horn yellow fluted plates, the back split open from neck to hips and gaping, black and hollow inside, one arm folded under, the huge crusher claw lying open on its side, the legs come apart at the knee. An empty collar and no head.", ["cast/stand.png"]),
]);
