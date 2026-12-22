// The probe pack's fourteen board parts, the run's relics (synthesis 6.3; content/keys.ts `PART_KEYS`). Unit `pool`
// (round 4, 2026-12-20). Their passives are empty: the line and the debt read each by its key at the point of their rules
// (the table of which file reads which is in the T4 architect's report), and its numbers are the line's tuning
// (`LineTuning.parts`, which a fork's arm sets by path).
//
// A part carries no `says`: core words a relic with no `says` through its module (`Mechanic.relicText`, the line's
// `lineRelicText`), which reads the game's own tuning, so the words follow an arm that changes a part's number or, for
// the Dark God's Wheels and Cracked Deck, its rule (synthesis 3).
//
// Rarity (2.11, 5.1; LN325: a part is reached one of three at the start, one of two at a stash or a hard fight, one of
// three at a boss, or for coin at the shop). What helps one kind or covers one turn is common or uncommon; what grows
// with the gods or the mix is rare; the three that grow a whole line by a rule of their own (spin's step, the blessings,
// the paid rides) are the boss's, so a boss's reward has three to offer. None lifts every card a lot, so none is priced
// with a cost of its own (5.2).

import type { RelicDef, RelicRarity } from "../../../packages/core/src/index.ts";
import type { PartKey } from "./keys.ts";
import { PART_KEYS, part } from "./keys.ts";

/** Each part's name and rarity. */
export const PARTS: Readonly<Record<PartKey, { readonly name: string; readonly rarity: RelicRarity }>> = {
  // The first spin trick each turn has one more spin.
  bell_metal_bearings: { name: "Bell-Metal Bearings", rarity: "boss" },
  // A flip saves one more symbol.
  folded_deck: { name: "Folded Deck", rarity: "uncommon" },
  // Each fight starts with 1 Grip.
  slate_tape: { name: "Slate Tape", rarity: "common" },
  // Block for each grind symbol played.
  organ_trucks: { name: "Organ Trucks", rarity: "common" },
  // The owner's (LN603): each arm's, by the blessings she holds.
  gods_wheels: { name: "The Dark God's Wheels", rarity: "boss" },
  // The owner's (LN603): each arm's, by the blessings she holds.
  cracked_deck: { name: "Cracked Deck", rarity: "rare" },
  // Block as a fight opens.
  wire_pads: { name: "Wire Pads", rarity: "common" },
  // The first trick each turn adds more.
  shrine_nose: { name: "Shrine Nose", rarity: "common" },
  // Block for each spin symbol played.
  brass_kicktail: { name: "Brass Kicktail", rarity: "uncommon" },
  // Block each turn.
  toe_caps: { name: "Toe Caps", rarity: "common" },
  // One more card after a ride.
  night_wheels: { name: "Night Wheels", rarity: "uncommon" },
  // Block when she lands an Ultimate.
  marble_bearings: { name: "Marble Bearings", rarity: "uncommon" },
  // Block when she lands three kinds.
  patchwork_deck: { name: "Patchwork Deck", rarity: "rare" },
  // More for each ride she paid for.
  trench_wheels: { name: "Trench Wheels", rarity: "boss" },
};

/** The relic a part makes: its key's id, its name and rarity, and no passives. Its words are the line's (`relicText`). */
export function partDefOf(key: PartKey): RelicDef {
  const p = PARTS[key];
  return { id: part(key), name: p.name, rarity: p.rarity, passives: { triggers: [], statics: [] } };
}

/** The fourteen, in keys.ts's order. */
export const RELICS: readonly RelicDef[] = PART_KEYS.map(partDefOf);
