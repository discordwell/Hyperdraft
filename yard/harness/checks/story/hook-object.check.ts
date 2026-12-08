// Default 11 of this story's method, advisory: one object carries the hook, with no gap and no coincidence. Whether
// the hook fits the tone is a reader's.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("hook-object", { rows: ["B5.14-hook"], stages: ["T2", "A4", "F1"], plants: ["story.hook-coincidence"] });
