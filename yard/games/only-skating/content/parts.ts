// The probe pack's board parts, the run's relics (T4 unit pack, round 1; docs/yard/only-skating/mechanic/synthesis.md
// section 8; content/keys.ts `PART_KEYS`): the twelve of section 8. Their passives are empty: the line and the debt
// read each by its key at the point of their rules, and its words are the line's (`partWords`), shown as the relic's
// (core `RelicDef.says`).
//
// Rarity (section 6, LN325: a part is reached behind a hard fight or a boss, one of two at a Stash, or for coin): what
// pushes one kind or softens one cost is common; what lifts a limit (a bail, a Bailiff, the gifts) is uncommon; the two
// that change what a whole line lands for are rare.

import type { RelicDef, RelicRarity } from "../../../packages/core/src/index.ts";
import { partWords } from "../mechanics/line/words.ts";
import type { PartKey } from "./keys.ts";
import { PART_KEYS, part } from "./keys.ts";

/** Each part's name (section 8's) and rarity. */
export const PARTS: Readonly<Record<PartKey, { readonly name: string; readonly rarity: RelicRarity }>> = {
  bell_metal_bearings: { name: "Bell-Metal Bearings", rarity: "rare" },
  slate_grip_tape: { name: "Slate Grip Tape", rarity: "common" },
  organ_pipe_trucks: { name: "Organ-Pipe Trucks", rarity: "common" },
  shrine_nose: { name: "Shrine Nose", rarity: "common" },
  trench_wheels: { name: "Trench Wheels", rarity: "common" },
  brass_kicktail: { name: "Brass Kicktail", rarity: "common" },
  patchwork_deck: { name: "Patchwork Deck", rarity: "rare" },
  wire_pads: { name: "Wire Pads", rarity: "uncommon" },
  marble_bearings: { name: "Marble Bearings", rarity: "uncommon" },
  cracked_deck: { name: "Cracked Deck", rarity: "uncommon" },
  bailiffs_receipt: { name: "Bailiff's Receipt", rarity: "uncommon" },
  hook_bearings: { name: "Hook Bearings", rarity: "uncommon" },
};

/** The relic a part makes: its key's id, its name and rarity, no passives, and the line's words for it. */
export const partDefOf = (key: PartKey): RelicDef => ({ id: part(key), name: PARTS[key].name, rarity: PARTS[key].rarity, passives: { triggers: [], statics: [] }, says: partWords(key) });

/** The twelve, in keys.ts's order. */
export const RELICS: readonly RelicDef[] = PART_KEYS.map(partDefOf);
