// Rule 2, a gate for any story: what the outline calls needed, each boss and why it must fall, is stated by a scene
// every run sees: by its picture or in talk, never a line written to carry it (docs/yard/harness/WORDS.md rule 2).
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("spine-must", { rows: ["B5.14-boss-reason"], stages: ["T2", "A4", "F1"], plants: ["story.reason-off-spine"] });
