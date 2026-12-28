import type { VideoFile } from "./index.ts";

/** The rule itself: mechanics/cage/videos.ts `viewersMark` and `viewersPlay`. */
export const SUBSCRIBERS_PICK: VideoFile = {
  name: "Subscribers pick",
  rule: "Each turn viewers pick a card of yours. Play it first and it works twice. Play another and it's used up.",
  counts: "Their picks played first",
  asks: "which card he plays first",
};
