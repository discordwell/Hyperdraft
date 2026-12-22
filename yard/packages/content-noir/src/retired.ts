// The builds whose saved runs go on. A landing that changes the content adds the hash the content had before it, one line
// at the end: git keeps both sides' lines when two builders add theirs (.gitattributes, merge=union), so keep one a line.

import type { RetiredTuning } from "@yard/core";

/**
 * The builds the owner played whose runs go on, by the content hash their saves carry. A save of any continues on the
 * game as it is (core continueRetired; the client's readSave):
 * - the two tunings the game had before it had one (the trunk at 8e0fca85 and main at f13f237f, whose content was the
 *   same): loose, the default then, whose states named no tuning, and extra loose;
 * - the builds the site hosted before the doubled pool, whose states name no tuning: the release pin 6add46fc, and the
 *   build it serves now, this game's content where the doubled pool began (f116bd26). The doubled pool takes no card or
 *   relic away, so every card such a save holds is still here.
 */
export const retired: readonly RetiredTuning[] = [
  { name: null, contentHash: "6e7f6337d7459390" },
  { name: "extra-loose", contentHash: "585e444188bcfbd9" },
  // 2026-12-19, the owner: "I'd like you to try doubling the number of cards!" His hosted run is carried onto the new pool.
  { name: null, contentHash: "4212ffca37cc7226" },
  { name: null, contentHash: "20155c758bc85603" },
  { name: null, contentHash: "98a3cefde202af9e" },
  { name: null, contentHash: "38d6daea18b6af41" },
  { name: null, contentHash: "cd4cd1a47705a0d0" },
  { name: null, contentHash: "37bd09d7d3f0bcb4" },
];
