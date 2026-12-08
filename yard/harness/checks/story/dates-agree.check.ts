// Rule 12's facts, a gate for any story: dates, ages and years agree everywhere they appear.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("dates-agree", { rows: [], stages: ["T2", "A4", "F1"], plants: ["story.year-disagrees"] });
