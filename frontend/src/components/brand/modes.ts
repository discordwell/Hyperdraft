/**
 * Game mode metadata — single source of truth for the brand surface.
 *
 * Every visible game mode in HYPERDRAFT lives here. Component code reads
 * the registry instead of switching on raw string game modes; this keeps
 * the order of the games, their names and codes, and per-mode routing in
 * one auditable place.
 */

export type GameModeId =
  | 'mtg'
  | 'hearthstone'
  | 'pokemon'
  | 'yugioh'
  | 'minecraft'
  | 'finance'
  | 'depths'
  | 'scp'
  | 'cats'
  | 'clankers';

export interface GameModeMeta {
  id: GameModeId;
  /** Short uppercase code rendered in monograms and stat lines. */
  code: string;
  /** Display name shown on tiles + breadcrumbs. */
  name: string;
  /** Long ceremonial title for the hero / detail header. */
  title: string;
  /**
   * Per-mode top-of-game route. For modes that piggyback on GameView, this
   * is /game/:matchId; mode-specific views go to /game/:matchId/<suffix>.
   */
  gameViewSuffix:
    | ''
    | '/hs'
    | '/pkm'
    | '/ygo'
    | '/mc'
    | '/fin'
    | '/depths'
    | '/scp'
    | '/cats'
    | '/clankers';
}

export const GAME_MODES: GameModeMeta[] = [
  {
    id: 'mtg',
    code: 'MTG',
    name: 'Magic',
    title: 'Magic: The Gathering',
    gameViewSuffix: '',
  },
  {
    id: 'hearthstone',
    code: 'HS',
    name: 'Hearthstone',
    title: 'Hearthstone',
    gameViewSuffix: '/hs',
  },
  {
    id: 'pokemon',
    code: 'PKM',
    name: 'Pokémon',
    title: 'Pokémon TCG',
    gameViewSuffix: '/pkm',
  },
  {
    id: 'yugioh',
    code: 'YGO',
    name: 'Yu-Gi-Oh!',
    title: 'Yu-Gi-Oh!',
    gameViewSuffix: '/ygo',
  },
  {
    id: 'minecraft',
    code: 'MNR',
    name: 'Minecraft',
    title: 'Minecraft Card Game',
    gameViewSuffix: '/mc',
  },
  {
    id: 'finance',
    code: 'FIN',
    name: 'Finance',
    title: 'Finance TCG',
    gameViewSuffix: '/fin',
  },
  {
    id: 'depths',
    code: 'DPT',
    name: 'Depths',
    title: 'Submarine Fleet: Depths',
    gameViewSuffix: '/depths',
  },
  {
    id: 'cats',
    code: 'CATS',
    name: 'Cats',
    title: 'Cats: A Day in the Life',
    gameViewSuffix: '/cats',
  },
  {
    id: 'clankers',
    code: 'CLAN',
    name: 'Clankers',
    title: 'Clankers: Workshop Wars',
    gameViewSuffix: '/clankers',
  },
  {
    id: 'scp',
    code: 'SCP',
    name: 'SCP: Subvert',
    title: 'SCP: Secure / Contain / Subvert',
    gameViewSuffix: '/scp',
  },
];

const MODE_BY_ID = Object.fromEntries(GAME_MODES.map((m) => [m.id, m])) as Record<
  GameModeId,
  GameModeMeta
>;

export function getMode(id: GameModeId | string): GameModeMeta | undefined {
  return MODE_BY_ID[id as GameModeId];
}
