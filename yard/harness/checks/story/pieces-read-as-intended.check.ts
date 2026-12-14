// Rule 1, a gate for any story: every piece reads as intended in any combination (no one named before a run meets
// them, no one speaking while away), and every case has a way in and a way out (L111).
// Its class (gate or advisory) comes from the rule's kind in packages/lint/src/story (run.ts `storyCheck`).

import { storyCheck } from "./run.ts";

export default storyCheck("pieces-read-as-intended", { rows: ["B5.14-pieces", "L111"], stages: ["T2", "A4", "F1"], plants: ["story.unintroduced-person", "story.away-speaks"] });
