import type { DeckOption, DraftGame } from '.';

/** The fleets offered from SUBS_STARTER_DECKS (src/cards/depths/submarine_fleet/decks.py). */
const FLEETS: readonly DeckOption[] = [
  { value: 'SUBS_wolfpack', label: 'Wolfpack · Fast Aggro' },
  { value: 'SUBS_silent_hunter', label: 'Silent Hunter · Stealth Control' },
  { value: 'SUBS_carrier', label: 'Carrier · Drone Swarm' },
  { value: 'SUBS_deep_strike', label: 'Deep Strike · Ambush' },
];

export const DEPTHS: DraftGame = {
  id: 'depths',
  decks: {
    kind: 'fixed',
    choice: {
      player: { label: 'Your fleet', options: FLEETS },
      opponent: { label: 'Opponent fleet', options: FLEETS },
      initial: { player: 'SUBS_wolfpack', opponent: 'SUBS_silent_hunter' },
    },
  },
};
