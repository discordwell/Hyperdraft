// What Ashworth says as he falls, whichever of the act's last cases he falls in: the close before the ending's pictures.

import type { CaseStory } from "../story/types.ts";

export const lastWord = {
  speaker: "bust/ashworth", knows: [],
  cracked: ["I find I'm overdrawn, Mr. Sloane."],
} as const satisfies Omit<CaseStory, "case">;
