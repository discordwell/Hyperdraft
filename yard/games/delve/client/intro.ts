// The run's introduction (packages/shell/src/game.ts `Intro`; L109, LN33), drawn by the shell over a new run: the
// story's first two scenes (bible/story.ts `a1.intro`, `a1.call`) told as one would tell them across a table, held to
// docs/yard/harness/WORDS.md (LN34, the owner 2026-12-09), and read cold by a reader shown only the title page and these
// lines. `who` and `doing` are what that reader should say back; they are never shown.

import type { Intro } from "../../../packages/shell/src/game.ts";

export const INTRO: Intro = {
  lines: [
    "You're Wren. Where you live, the sun really does go down into the ground each night and come back up each morning.",
    "One night the village well filled with light. You pulled up the bucket and found a splinter of the sun in it. The splinter kept tugging toward the ground.",
    "When morning should have come, it stayed dark. Then an old man named Aldous Stowe climbed out of the well. He said he had taken the sun down to his hall below, where it would always be day, and he asked everyone to come down too. Half the village went, and your mother was the first to go.",
    "Since then something has blocked the well, so you're digging your own way down, and the splinter shows you which way to go. You want to get the sun back and bring your mother home.",
  ],
  who: "Wren",
  doing: "digging down to bring back the sun and her mother",
};
