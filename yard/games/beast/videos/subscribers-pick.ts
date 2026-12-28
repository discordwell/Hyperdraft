import type { VideoFile } from "./index.ts";

/** The rule itself: mechanics/cage/videos.ts `viewersMark` and `viewersPlay`. */
export const SUBSCRIBERS_PICK: VideoFile = {
  name: "Subscribers pick",
  rule: "Viewers pick one of your cards each turn. Play it first: it works twice. Play another first: their pick is used up.",
  note: "Their pick has ×2 on it in your hand. End your turn without playing a card and nothing happens to it.",
  counts: "Their picks played first",
  asks: "which card he plays first",
};
