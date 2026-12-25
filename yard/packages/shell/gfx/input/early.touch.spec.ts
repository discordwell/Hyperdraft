// The page that stands before the script, by a finger on a phone held on its side (early-ways.ts says what is asked of it).

import { test } from "@playwright/test";
import { answers } from "./early-ways.ts";

test.use({ viewport: { width: 750, height: 340 } });

// Both at once: one after the other a slow machine makes two presses of them.
answers(async (page, at, times) => void (await Promise.all(Array.from({ length: times }, () => page.touchscreen.tap(at.x, at.y)))));
