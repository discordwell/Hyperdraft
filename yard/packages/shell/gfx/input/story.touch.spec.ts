// The opening story before the script, by a finger on a phone held on its side (story-ways.ts says what is asked of it).

import { test } from "@playwright/test";
import { tells } from "./story-ways.ts";

test.use({ viewport: { width: 750, height: 340 } });

tells(async (page, at, times = 1) => {
  // Both at once: one after the other a slow machine makes two presses of them.
  await Promise.all(Array.from({ length: times }, () => page.touchscreen.tap(at.x, at.y)));
});
