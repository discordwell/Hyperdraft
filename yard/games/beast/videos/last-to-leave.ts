import type { VideoFile } from "./index.ts";

/** The rule itself: mechanics/cage/videos.ts `sits` and what asks it. */
export const LAST_TO_LEAVE_THE_CAGE: VideoFile = {
  name: "Last to leave the cage",
  rule: "Whatever you shut in first stays in your cage, counts in every cell and pushes 1 more each room.",
  counts: "Longest stay, in rooms",
  asks: "whoever sits in the cage",
};
