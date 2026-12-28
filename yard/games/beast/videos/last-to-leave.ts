import type { VideoFile } from "./index.ts";

/** The rule itself: mechanics/cage/videos.ts `sits` and what asks it. */
export const LAST_TO_LEAVE_THE_CAGE: VideoFile = {
  name: "Last to leave the cage",
  rule: "Whatever you shut in first stays in your cage, counts in every cell and pushes 1 more each room.",
  note: "It's there as each room starts, and no door takes it away. Every cell pays as if it held one more. If the cage bursts it gets out, and the next one you shut in takes its place.",
  counts: "Longest stay, in rooms",
  asks: "whoever sits in the cage",
};
