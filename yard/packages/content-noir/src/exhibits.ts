// The exhibits a lead stamped Evidence turns up (jobs.ts), a caller's, and what two fights of Act 2 keep (act2/fights/air.ts, last-box.ts),
// held for the last act like the ones the cases give: each starts a symbol of what you serve on Ashworth (act3/spine.ts
// BALL_EXHIBITS).

import type { FlagDef, FlagId } from "@yard/core";
import { flagId } from "@yard/core";

export const DOCS_CARBONS = flagId("docs_carbons");
export const TUESDAYS_MAP = flagId("tuesdays_map");
export const DEAD_MANS_RECEIPT = flagId("dead_mans_receipt");
export const BLACK_GLASS_SLAB = flagId("black_glass_slab");
export const KIND_EXHIBITS: readonly FlagId[] = [DOCS_CARBONS, TUESDAYS_MAP, DEAD_MANS_RECEIPT];
/** What Feld the cobbler gives who pays for three pairs (act1/callers.ts). */
export const FELDS_NAMES = flagId("felds_names");
/** What the men on the Hill's payroll were given to drink (act2/callers.ts). */
export const TONIC_BOTTLE = flagId("tonic_bottle");
/** What the president of the bank kept in his own bank (act2/fights/last-box.ts). */
export const MERCHANTS_LETTERS = flagId("merchants_letters");
export const exhibitFlags: readonly FlagDef[] = [
  { id: MERCHANTS_LETTERS, name: "a bundle of letters", meaning: "You have the letters the Merchants' Bank's president locked up the day it failed. Half of them are from Crown Hill." },
  { id: FELDS_NAMES, name: "Feld's names", meaning: "You have the names of forty people who never came back for their shoes." },
  { id: TONIC_BOTTLE, name: "the company doctor's tonic", meaning: "You have a bottle of the company doctor's tonic, with salt water in it." },
  { id: DOCS_CARBONS, name: "Doc's copies", meaning: "You have Doc's copies of nine death certificates, signed the day before." },
  { id: TUESDAYS_MAP, name: "a map of the chalked doors", meaning: "You have a map of every door in Harrow with a chalk mark on it." },
  { id: DEAD_MANS_RECEIPT, name: "a dead man's receipt", meaning: "You have a receipt out of a dead man's pocket. He had paid the Ragman back in full." },
  { id: BLACK_GLASS_SLAB, name: "a slab of black glass", meaning: "You have a slab of black glass out of the trunk under Pier Six." },
];
