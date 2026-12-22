// The page that stands before the script, by a mouse at a desk (early-ways.ts says what is asked of it).

import { answers } from "./early-ways.ts";

answers((page, at, times) => page.mouse.click(at.x, at.y, { clickCount: times }));
