// The rest of the page's tables (tables.ts), in scripts of their own behind the first scene: whatever is known of one
// figure, place or card lies in one of them, so a new painting costs a returning player that one. A build writes them in
// here (scripts/carry.ts); in a checkout known.ts has them all, and there is no rest.

import type { Tables } from "./tables.ts";

export const REST: (() => Promise<readonly Tables[]>) | null = null;
