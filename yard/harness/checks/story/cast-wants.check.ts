// Default 5 of this story's method, advisory: recurring people have wants and placed lines, and the gone stay silent.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("cast-wants", { rows: ["B5.14-outline"], stages: ["T2", "A4", "F1"], plants: ["story.gone-speaks"] });
