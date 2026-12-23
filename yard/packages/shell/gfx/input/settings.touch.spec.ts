// The settings under a finger (settings-ways.ts).

import { volumes } from "./settings-ways.ts";

volumes(
  (page, box, _, to) => page.touchscreen.tap(box.x + 8 + (box.width - 16) * to, box.y + box.height / 2),
  (page) => page.locator('[data-control="settings"]').first().tap(),
);
