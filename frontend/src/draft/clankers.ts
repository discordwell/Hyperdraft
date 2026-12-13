import type { DeckOption, DraftGame } from '.';

/** Every deck in CLAN_STARTER_DECKS (src/cards/clankers/CLAN/decks.py). */
const CORES: readonly DeckOption[] = [
  { value: 'CLAN_forge', label: 'FORGE-Δ · Brick (welds straight)' },
  { value: 'CLAN_ethos', label: 'ETHOS-7 · Control (cycling subroutine)' },
  { value: 'CLAN_mirth', label: 'MIRTHBOT-1 · Swarm (synchronize-max)' },
  { value: 'CLAN_bulwark', label: 'BULWARK-9 · Artillery (siege workshop)' },
];

export const CLANKERS: DraftGame = {
  id: 'clankers',
  blurb: 'Build robots from a chassis and parts, and break the opposing Core.',
  rack: {
    subtitle: 'chassis + parts · compute',
    stat: `${CORES.length} decks`,
    pickerStats: [
      { k: String(CORES.length), v: 'decks' },
      { k: 'chassis', v: 'core' },
      { k: 'parts', v: 'attach' },
      { k: 'compute', v: 'pool' },
    ],
  },
  rulesSheet: 'clankers',
  difficulties: ['medium', 'hard'],
  watchBot: true,
  decks: {
    kind: 'fixed',
    choice: {
      player: { label: 'Your core', options: CORES },
      opponent: { label: 'Opponent core', options: CORES },
      initial: { player: 'CLAN_forge', opponent: 'CLAN_ethos' },
    },
  },
};
