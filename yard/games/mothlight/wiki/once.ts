// What the cards, relics and foes that were renamed since 2026-12-24 were called before, by address: whoever types the old name in the
// wiki finds them (packages/wiki/src/entries-own.ts `once`). It is read by the search alone, and can go after January 2027.

import type { OwnEntries } from "../../../packages/wiki/src/entries-own.ts";

export const once: NonNullable<OwnEntries["once"]> = {
  "c:moth_rust": "Rust Water",
  "r:moth_gaff": "Gaff Hook",
  "r:moth_hook": "Lantern Hook",
  // 2026-12-27: the last enemy has one name.
  "e:moth_3_boss": "The Last Eclipse",
  "e:moth_3_heart": "The Swallowed Eclipse",
  "e:moth_2_bell": "The Great Bell",
};
