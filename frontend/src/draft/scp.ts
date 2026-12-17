import type { DeckOption, DraftGame } from '.';

// The ten served decks (src/cards/scp/decks.py). The person plays the faction of the deck they pick and
// the bot the other; a pick of two decks of one faction is refused by the server with its reason.
const DECKS: readonly DeckOption[] = [
  { value: 'SCP_site19_containment', label: 'Site-19 Containment', group: 'Foundation' },
  { value: 'SCP_blackfile_bait', label: 'Black-File Bait', group: 'Foundation' },
  { value: 'SCP_recontainment', label: 'Recontainment', group: 'Foundation' },
  { value: 'SCP_sentry_aggro', label: 'Sentry Aggro', group: 'Foundation' },
  { value: 'SCP_dr_light', label: "Dr. Light's Special", group: 'Foundation' },
  { value: 'SCP_blacksite_interrogation', label: 'Black-Site Interrogation', group: 'Foundation' },
  { value: 'SCP_black_queen_cell', label: 'Black Queen Cell', group: 'Insurgency' },
  { value: 'SCP_containment_breach', label: 'Containment Breach', group: 'Insurgency' },
  { value: 'SCP_black_lodge_cell', label: 'Black Lodge Cell', group: 'Insurgency' },
  { value: 'SCP_discordwell_gambit', label: "Discordwell's Gambit", group: 'Insurgency' },
];

export const SCP: DraftGame = {
  id: 'scp',
  blurb: 'Asymmetric. The Foundation contains anomalies; the Chaos Insurgency breaks them loose.',
  rack: {
    subtitle: 'asymmetric · Netrunner-style · fog of war',
    stat: `2 factions · ${DECKS.length} decks`,
    pickerStats: [
      { k: '2', v: 'factions' },
      { k: String(DECKS.length), v: 'decks' },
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
      player: { label: 'Your deck', options: DECKS },
      opponent: { label: "Bot's deck", options: DECKS },
      initial: { player: 'SCP_site19_containment', opponent: 'SCP_black_queen_cell' },
    },
  },
};
