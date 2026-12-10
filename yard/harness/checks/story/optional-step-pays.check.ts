// Default 10's reward, of this story's method, advisory: an optional step pays something at once.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("optional-step-pays", { rows: ["B5.14-optional-pays"], stages: ["T2", "A4", "F1"], plants: ["story.step-pays-nothing", "story.tip-pays-nothing"] });
