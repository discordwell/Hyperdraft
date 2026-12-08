// Rule 10's words, a gate for any story: no player-facing string says a thing has no effect.
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("no-text-says-no-effect", { rows: ["B5.14-optional-words"], stages: ["A4", "F1"], plants: ["story.says-no-effect"] });
