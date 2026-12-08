// Default 6 of this story's method, advisory: the collectible's dealing rule, played over many routes, keeps its
// promise.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("collectible", { rows: ["B5.14-ritual"], stages: ["T2", "A4", "F1"], plants: ["story.kit-overflows"] });
