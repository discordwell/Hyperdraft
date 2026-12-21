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
  // SURFACE to CRUSH; a turn brings 1 Torpedo and 1 Sonar charge; the Flagship is the life total.
  blurb: 'Five depth bands, Torpedo and Sonar charges. Sink the enemy Flagship.',
  rack: {
    subtitle: '5 depth bands · sonar · torpedoes',
    stat: `${FLEETS.length} fleets`,
    pickerStats: [
      { k: '5', v: 'bands' },
      { k: String(FLEETS.length), v: 'fleets' },
      { k: '25', v: 'Flagship hull' },
    ],
  },
  rulesSheet: 'depths',
  difficulties: ['medium', 'hard'],
  watchBot: false,
  decks: {
    kind: 'fixed',
    choice: {
      player: { label: 'Your fleet', options: FLEETS },
      opponent: { label: 'Opponent fleet', options: FLEETS },
      initial: { player: 'SUBS_wolfpack', opponent: 'SUBS_silent_hunter' },
    },
  },
};
