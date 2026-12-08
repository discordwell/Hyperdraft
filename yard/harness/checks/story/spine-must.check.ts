// Rule 2, a gate for any story: what the outline calls needed, each boss and why it must fall, is on lines every run
// sees.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("spine-must", { rows: ["B5.14-boss-reason"], stages: ["T2", "A4", "F1"], plants: ["story.reason-off-spine"] });
