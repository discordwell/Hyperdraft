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
  decks: {
    kind: 'fixed',
    choice: {
      player: { label: 'Your starter', options: MINECRAFT_DECKS },
      opponent: { label: 'Opponent starter', options: MINECRAFT_DECKS },
      initial: { player: 'builder', opponent: 'raider' },
    },
  },
};
