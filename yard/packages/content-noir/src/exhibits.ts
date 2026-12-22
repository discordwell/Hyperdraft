// The exhibits a lead stamped Evidence turns up (jobs.ts), and the one the divers came for (act2/fights/air.ts), held for
// the last act like the ones the cases give: each starts a symbol of what you serve on Ashworth (act3/spine.ts BALL_EXHIBITS).

import type { FlagDef, FlagId } from "@yard/core";
import { flagId } from "@yard/core";

export const DOCS_CARBONS = flagId("docs_carbons");
export const TUESDAYS_MAP = flagId("tuesdays_map");
export const DEAD_MANS_RECEIPT = flagId("dead_mans_receipt");
export const BLACK_GLASS_SLAB = flagId("black_glass_slab");
export const KIND_EXHIBITS: readonly FlagId[] = [DOCS_CARBONS, TUESDAYS_MAP, DEAD_MANS_RECEIPT];
export const exhibitFlags: readonly FlagDef[] = [
  { id: DOCS_CARBONS, name: "Doc's carbon copies", meaning: "You have Doc's copies of nine death certificates, signed the day before." },
  { id: TUESDAYS_MAP, name: "Old Tuesday's chalk map", meaning: "You have Old Tuesday's map of every chalked door in Harrow." },
  { id: DEAD_MANS_RECEIPT, name: "a dead man's receipt", meaning: "You have the receipt out of a dead man's pocket." },
  { id: BLACK_GLASS_SLAB, name: "a slab of black glass", meaning: "You have a slab of black glass out of the trunk under Pier Six." },
];
