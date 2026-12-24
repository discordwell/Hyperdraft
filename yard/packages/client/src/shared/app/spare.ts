// The one ear this page has for a moment to spare: it is idle, and no finger and no button is down (the shell's
// ui/spare.ts). Whatever is made beforehand waits for it, a piece at a time, so that a card in the hand is never held up.

import { sparing } from "../../../../shell/src/ui/spare.ts";

export const spare: () => Promise<void> = typeof window === "undefined" ? () => new Promise((go) => setTimeout(go, 0)) : sparing(window);
