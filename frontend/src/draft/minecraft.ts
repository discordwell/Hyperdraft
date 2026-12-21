import type { DeckOption, DraftGame } from '.';

/** Every deck in MINECRAFT_STARTER_DECKS (src/cards/minecraft). */
export const MINECRAFT_DECKS: readonly DeckOption[] = [
  { value: 'builder', label: 'Builder Control' },
  { value: 'miner', label: 'Miner Ramp' },
  { value: 'raider', label: 'Raider Aggro' },
  { value: 'compleated_dominion', label: 'Compleated Dominion' },
  { value: 'box_of_horrors', label: 'Box of Horrors' },
  { value: 'trial_chambers', label: 'Trial Chambers' },
  { value: 'tamed_trails', label: 'Tamed Trails' },
  { value: 'copper_pulse', label: 'Copper Pulse' },
  { value: 'deep_dark_echo', label: 'Deep Dark Echo' },
  { value: 'bastion_raid', label: 'Bastion Raid' },
  { value: 'end_voyage', label: 'End Voyage' },
  { value: 'ender_warboss_midrange', label: 'Ender Warboss Midrange' },
];

export const MINECRAFT: DraftGame = {
  id: 'minecraft',
  // A Bed respawns its avatar; the avatar dies only with no Bed left (src/engine/minecraft.py:571-597).
  blurb: 'Build on a 3×3 grid, mine your biomes, break the Beds, then the avatar.',
  rack: {
    subtitle: 'biomes · 3×3 grid · Beds',
    stat: `${MINECRAFT_DECKS.length} decks`,
    pickerStats: [
      { k: String(MINECRAFT_DECKS.length), v: 'decks' },
      { k: '3×3', v: 'grid' },
      { k: '3', v: 'biomes' },
      { k: '20', v: 'life' },
    ],
  },
  rulesSheet: 'minecraft',
  difficulties: ['medium', 'hard'],
  watchBot: true,
  decks: {
    kind: 'fixed',
    choice: {
      player: { label: 'Your starter', options: MINECRAFT_DECKS },
      opponent: { label: 'Opponent starter', options: MINECRAFT_DECKS },
      initial: { player: 'builder', opponent: 'raider' },
    },
  },
};
