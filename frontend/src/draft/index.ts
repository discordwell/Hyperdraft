/**
 * What the old match route needs to deal each card game: its decks, and the ones picked before anybody changes them.
 * Only games that are not on the table yet are opened this way (shelf/openMatch.ts, shelf/OldDoor.tsx).
 *
 * The game files import only types from here, so the registry below never meets a half-loaded module.
 */

import type { AIDifficulty } from '../types';
import type { GameModeId } from '../components/brand/modes';
import { CATS } from './cats';
import { CLANKERS } from './clankers';
import { DEPTHS } from './depths';
import { FINANCE } from './finance';
import { MINECRAFT } from './minecraft';
import { MTG } from './mtg';
import { POKEMON } from './pokemon';
import { SCP } from './scp';
import { YUGIOH } from './yugioh';

/** The bot levels offered. */
export type DraftDifficulty = Extract<AIDifficulty, 'medium' | 'hard'>;

/** What the selector calls each level; the server still receives `medium` and `hard`. */
export const DIFFICULTY_LABEL: Record<DraftDifficulty, string> = {
  medium: 'Regular',
  hard: 'Hard',
};

export interface DeckOption {
  value: string;
  label: string;
  /** Options with a group render under an <optgroup>. */
  group?: string;
}

export interface DeckList {
  label: string;
  options: readonly DeckOption[];
}

/** The two seats' deck lists and the ids picked before the player changes anything. */
export interface DeckChoice {
  player: DeckList;
  opponent: DeckList;
  initial: { player: string; opponent: string };
}

export type DeckSource =
  /** The server deals both decks; the page only says what they are. */
  | { kind: 'dealt'; note: string }
  | { kind: 'fixed'; choice: DeckChoice }
  /** The list comes from the server when the page loads. */
  | { kind: 'served'; load: () => Promise<DeckChoice> };

export interface HeroVariant {
  /** Sent as `variant`; null sends none. */
  id: string | null;
  label: string;
  /** The heroes this variant offers, sent as `hero_class`; empty sends none. */
  heroes: readonly string[];
}

export interface VariantChoice {
  label: string;
  options: readonly HeroVariant[];
  initial: string | null;
}

export interface DraftGame {
  id: OldGameId;
  decks: DeckSource;
  variants?: VariantChoice;
}

/** The games whose old match route still has a page. */
export type OldGameId = Exclude<GameModeId, 'hearthstone'>;

export const DRAFT_GAMES: Record<OldGameId, DraftGame> = {
  mtg: MTG,
  pokemon: POKEMON,
  yugioh: YUGIOH,
  minecraft: MINECRAFT,
  finance: FINANCE,
  depths: DEPTHS,
  cats: CATS,
  clankers: CLANKERS,
  scp: SCP,
};
