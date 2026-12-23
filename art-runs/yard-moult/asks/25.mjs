// Her soft poses, from the one sheet chosen out of list 24 (hero/soft-a). hero/soft-c is the crouch as it is.
import { PALE, cut, list } from "./style.mjs";

const SAME = `The FIRST reference picture is this same woman a moment earlier: keep her face, her age, her wet cropped hair, her broad lopsided body and exactly that soft wet folded hide, its colours and its veins, painted by the same hand at the same scale, her head as large on the page as it is there. Only the pose is new. She faces RIGHT. ${PALE}`;
const soft = (name, size, words, refs = []) => cut(`hero/${name}.png`, size, `${SAME} ${words}`, ["hero/soft-a.png", ...refs]);

list(25, [
  soft("soft-windup", "1536x1024", "She has turned her hips away and dragged the great limp claw far back and down behind her on a long slack arm, leaning the other way to balance the weight of it, one foot already leaving the ground, teeth together, eyes to the RIGHT on the one she means to hit."),
  soft("soft-crush", "1536x1024", "The end of a blow thrown with the whole body: she has swung the great limp claw round overarm and it lands far out to the RIGHT like a wet sandbag, the arm behind it stretched long, both bent fingers of it flattened together by the blow, the folds of her back and side flying after, she herself almost pulled off her feet by it, front knee deep."),
  soft("soft-jab", "1536x1024", "A quick low thrust: long step to the RIGHT, the small left claw shot straight out in front at the end of a soft wrinkled arm, its two thin fingers shut to a point, the great claw left hanging behind her close to the ground, her head tucked behind her shoulder."),
  soft("soft-hurt", "1024x1536", "Hit in the belly: she folds round the blow, the soft side dented deep as dough and the folds thrown up round the dent, feet sliding back to the LEFT, the small arm clapped over the place, mouth open, eyes shut, hair flying forward."),
  soft("soft-out", "1536x1024", "The middle of a moult. At the RIGHT the old hard shell stands empty on its own feet, as in the second reference picture, deep lobster blue and horn yellow, its back split open from neck to hips towards the LEFT, dark and hollow inside, no head in the collar. At the LEFT she has just pulled herself out of that split backwards and is one step clear of it, soft, wet and a good head larger than the shell she came from, bent, the great limp claw only now sliding out of the empty sleeve, the small claw still holding on to the edge, her face turned back to the RIGHT past the shell. She has exactly two arms and two legs.", ["cast/stand.png"]),
]);
