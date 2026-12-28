import type { VideoFile } from "./index.ts";

/** The rule itself: mechanics/cage/videos.ts `callsNow` and what asks it. */
export const ONE_MORE: VideoFile = {
  name: "One more!",
  rule: "All in, and the bars hold? Call one more. The door stays open until it runs in, and it counts as two.",
  counts: "Called and shut in",
  asks: "how many more he dares",
};
