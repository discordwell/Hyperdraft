// What the cards and relics that were renamed on 2026-12-24 were called before, by address: whoever types the old name in the
// wiki finds them (packages/wiki/src/entries-own.ts `once`). It is read by the search alone, and can go after January 2027.

import type { OwnEntries } from "../../../packages/wiki/src/entries-own.ts";

export const once: NonNullable<OwnEntries["once"]> = {
  "c:moth_cover": "Cover the Lamp",
  "c:moth_swarm": "Moth Swarm",
  "c:moth_rust": "Rust Water",
  "c:moth_low": "Low Water",
  "r:moth_gaff": "Gaff Hook",
  "r:moth_hook": "Lantern Hook",
};
