// Why the last of a kept card stays in his deck (core `kept`, run/fence.ts `removable`), said where one is taken out: on
// the page beside the card (client/views.tsx `keptWhy`), in the text game beside what the removal costs (content/index.ts).

import type { KindKey } from "./cards.ts";

/**
 * Synthesis 2.2: every deck can always build a cage, calm it, and frighten what is in
 * the room; by the card's kind, with no person in it. Exact wording asked for, 2026-12-23: "Every deck needs bars for
 * the cage".
 */
export const KEPT_WHY = {
  put_up_bars: "Every deck needs bars for the cage.",
  duck: "Every deck needs a way to calm a thing that's too scared, even if it only calms it halfway.",
  hello: "Every deck needs a way to frighten the whole room.",
} as const satisfies Partial<Record<KindKey, string>>;
