import type { VideoFile } from "./index.ts";

/** The rule itself: mechanics/cage/videos.ts `sits` and what asks it. */
export const LAST_TO_LEAVE_THE_CAGE: VideoFile = {
  name: "Last to leave the cage",
  rule: "The first thing you shut in stays in your cage all act. It counts in every cell and pushes 1 more each room.",
  counts: "Rooms it sat through",
  asks: "whoever sits in the cage",
};
