// The rules of a whole run, as the shell, the tests and the tools take them: the road (play/run/) round the fights
// (play/grid/shadow/). Nothing of them is written a second time here.

import * as fight from "../play/grid/shadow/rules.mjs";
import { road } from "../play/run/road.mjs";

export const run = road(fight);
export { fight };
