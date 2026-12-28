import type { VideoFile } from "./index.ts";

/** The rule itself: mechanics/cage/videos.ts `callsNow` and what asks it. */
export const ONE_MORE: VideoFile = {
  name: "One more!",
  rule: "Nobody left outside, and the bars hold? You may call one more to the door. Frighten it in: it counts as two.",
  note: "Each time everything is in, nobody is still to come and the bars hold, a button by END TURN shows who would come, one of the act's small things. Nobody comes unless you press it. The door stays open until it runs in, and the cell pays for it as for two.",
  counts: "Called and shut in",
  asks: "how many more he dares",
};
