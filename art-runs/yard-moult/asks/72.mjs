// Four relics of bosses more than 7.mjs and 71.mjs have, in the same words.
import { cut, list } from "./style.mjs";
const THING = "One thing alone, no hand holding it, close to and turned a little so that its shape is plain; it fills the page and has a simple strong outline, light parts and dark parts far apart, because it will be seen as small as a thumbnail. Old, used and mended, a real one. Nothing written or stamped on it.";

list(72, [
  cut("relic/bed.png", "1024x1024", `A soldier's folding camp bed, set up: two pairs of crossed wooden legs, two long poles, and a strip of grey canvas laced between them that sags deep in the middle, one lace broken and knotted. ${THING}`),
  cut("relic/grease.png", "1024x1024", `A carter's pot of axle grease: a small squat wooden pot with two iron hoops and a rope handle, no lid, full to the brim with thick yellow grease gone black at the edge, a flat stick standing in it and one fat run of grease down the side. ${THING}`),
  cut("relic/nippers.png", "1024x1024", `A crabber's nippers: a pair of short heavy iron pincers with blunt round jaws made to crack a claw off at the joint, the two handles wound with wet cord, rust in the hinge, lying open. ${THING}`),
  cut("relic/lodger.png", "1024x1024", `A brown hermit crab that lives in the thrown-off steel elbow-piece of a suit of armour: the dented steel cup stands on its rim, and out of its mouth look two eyes on stalks, two feelers, a few jointed legs and one thick claw that nearly shuts the door. The animal is brown and grey-green, nowhere red. ${THING}`),
]);
