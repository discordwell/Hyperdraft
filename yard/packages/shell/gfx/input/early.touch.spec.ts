// The page that stands before the script, by a finger on a phone held on its side (early-ways.ts says what is asked of it).

import { test } from "@playwright/test";
import { answers } from "./early-ways.ts";

test.use({ viewport: { width: 750, height: 340 } });

answers(async (page, at, times) => {
  for (let i = 0; i < times; i++) await page.touchscreen.tap(at.x, at.y);
});
