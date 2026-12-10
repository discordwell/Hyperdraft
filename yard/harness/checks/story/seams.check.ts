// Default 8 of this story's method, advisory: cutscenes cap each act, the player heals, and no forced fight follows a
// boss.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("seams", { rows: ["B5.14-seams"], stages: ["T2", "A4", "F1"], plants: ["story.fight-after-boss", "story.act-ends-bare"] });
