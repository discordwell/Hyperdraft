// Default 3 of this story's method, advisory: each boss's reason is felt before the fight. A reader judges the
// feeling.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("boss-reason-felt", { rows: [], stages: ["T2", "A4", "F1"], plants: ["story.reason-in-fight"] });
