// The opening story before the script, by a mouse in the window it is played in most (story-ways.ts says what is asked of it).

import { test } from "@playwright/test";
import { tells } from "./story-ways.ts";

test.use({ viewport: { width: 1728, height: 934 } });

tells((page, at, times = 1) => page.mouse.click(at.x, at.y, { clickCount: times }));
