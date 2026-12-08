// Default 12's tone, of this story's method, advisory: a refrain is said once a speaker.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("refrains", { rows: [], stages: ["T2", "A4", "F1"], plants: ["story.refrain-twice"] });
