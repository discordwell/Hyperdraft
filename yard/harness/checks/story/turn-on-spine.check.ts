// Default 2 of this story's method, advisory: the genre turn is named on the spine.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("turn-on-spine", { rows: [], stages: ["T2", "A4", "F1"], plants: ["story.turn-in-pool"] });
