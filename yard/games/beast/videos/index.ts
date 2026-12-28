// The Beast's videos: before an act he picks one of three to shoot in it, a rule for that act's cage and a goal that pays
// as the act's boss falls. One file a video, named by its file (`last-to-leave.ts` is "last-to-leave"), in the order they
// are offered in to somebody who has shot none.
//
// To add one: write `<id>.ts` with its `name`, its `rule` (22 words at most, in the cards' words), a `note` on it, what it `counts` and what
// it `asks` of him, and list it here; its numbers go into mechanics/cage/videos-numbers.ts, its rule into
// mechanics/cage/videos.ts, and its thumbnail into client/video-thumbs.tsx.

import { LAST_TO_LEAVE_THE_CAGE } from "./last-to-leave.ts";
import { ONE_MORE } from "./one-more.ts";
import { SUBSCRIBERS_PICK } from "./subscribers-pick.ts";

export type VideoFile = {
  readonly name: string;
  /** The rule in one sentence or two, 22 words at most: every page reads it from here. */
  readonly rule: string;
  /** What the rule leaves open to somebody who has not fought yet, told where one points at it before the pick. */
  readonly note: string;
  /** What its goal counts, said beside the number. */
  readonly counts: string;
  /** What it has him watch: two that say the same are never offered together. */
  readonly asks: string;
};

export const VIDEOS: Readonly<Record<string, VideoFile>> = {
  "last-to-leave": LAST_TO_LEAVE_THE_CAGE,
  "one-more": ONE_MORE,
  "subscribers-pick": SUBSCRIBERS_PICK,
};
