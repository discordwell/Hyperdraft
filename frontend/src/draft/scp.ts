import type { DeckOption, DraftGame } from '.';

// The human sits in seat 0, the Foundation, and the server takes only a Foundation
// deck for that seat and an Insurgency deck for the bot (src/server/routes/match.py,
// the `scp` branch). So each seat lists only its own faction until SCP-8 lets a human
// play the Insurgency.
const FOUNDATION: readonly DeckOption[] = [
  { value: 'SCP_site19_containment', label: 'Site-19 Containment' },
  { value: 'SCP_blackfile_bait', label: 'Black-File Bait' },
];

const INSURGENCY: readonly DeckOption[] = [
  { value: 'SCP_black_queen_cell', label: 'Black Queen Cell' },
  { value: 'SCP_containment_breach', label: 'Containment Breach' },
];

export const SCP: DraftGame = {
  id: 'scp',
  blurb: 'Asymmetric. The Foundation contains anomalies; the Chaos Insurgency breaks them loose. You play the Foundation.',
  rack: {
    subtitle: 'asymmetric · Netrunner-style · fog of war',
    stat: `2 factions · ${FOUNDATION.length + INSURGENCY.length} decks`,
    pickerStats: [
      { k: '2', v: 'factions' },
      { k: String(FOUNDATION.length + INSURGENCY.length), v: 'decks' },
      { k: 'contain', v: 'vs subvert' },
      { k: 'fog', v: 'of war' },
    ],
  },
  rulesSheet: 'scp',
  difficulties: ['medium', 'hard'],
  watchBot: false,
  decks: {
    kind: 'fixed',
    choice: {
      player: { label: 'Foundation', options: FOUNDATION },
      opponent: { label: 'Insurgency (bot)', options: INSURGENCY },
      initial: { player: 'SCP_site19_containment', opponent: 'SCP_black_queen_cell' },
    },
  },
};
