import type { VideoFile } from "./index.ts";

/** The rule itself: mechanics/cage/videos.ts `callsNow` and what asks it. */
export const ONE_MORE: VideoFile = {
  name: "One more!",
  rule: "All in, and the bars hold? Call one more. The door stays open until it runs in, and it counts as two.",
  note: "You call with a button by END TURN, each time everything is in and the bars hold. Nobody comes unless you press it. The cell pays for it as for two.",
  counts: "Called and shut in",
  asks: "how many more he dares",
};
