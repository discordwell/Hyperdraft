// Default 7 of this story's method, advisory: the genre turn is teased, never sprung. A reader judges the cover
// stories.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("turn-teased", { rows: ["B5.14-tease"], stages: ["T2", "A4", "F1"], plants: ["story.turn-sprung"] });
