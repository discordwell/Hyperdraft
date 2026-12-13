/**
 * The Draft page's games. Home.tsx renders the selected game from
 * DRAFT_GAMES and holds no per-game branch; everything one game shows on the
 * Draft page (its line, its rack row, deck lists, bot levels, rules sheet,
 * extra bot matches) lives in `draft/<game>.ts`, which that game's later
 * units own (docs/draft-door/PLAN.md §4.2).
 *
 * The game files import only types from here, so the registry below never
 * meets a half-loaded module.
 */

import type { AIDifficulty, StartBotGameRequest } from '../types';
import type { GameModeId } from '../components/brand/modes';
import { CATS } from './cats';
import { CLANKERS } from './clankers';
import { DEPTHS } from './depths';
import { FINANCE } from './finance';
import { HEARTHSTONE } from './hearthstone';
import { MINECRAFT } from './minecraft';
import { MTG } from './mtg';
import { POKEMON } from './pokemon';
import { SCP } from './scp';
import { YUGIOH } from './yugioh';

/** The bot levels the Draft door offers (PLAN §6 ask 2: Easy and Ultra left the selector). */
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

/** What a bot-match preset reads from the page when its button is pressed. */
export interface BotPresetContext {
  playerDeck: string;
  opponentDeck: string;
  difficulty: DraftDifficulty;
  /** Values of the panels' text inputs, by key. */
  text: Record<string, string>;
  /** Values of the panels' checkboxes, by key. */
  flags: Record<string, boolean>;
}

export interface BotPreset {
  label: string;
  /** Shown when the server refuses and gives no message. */
  failure: string;
  request: (ctx: BotPresetContext) => Partial<StartBotGameRequest>;
}

export interface BotPresetPanel {
  eyebrow: string;
  tone: 'sodium' | 'plasma';
  title: string;
  body: string;
  textInputs?: readonly { key: string; label: string; initial: string }[];
  flags?: readonly { key: string; label: string }[];
  presets: readonly BotPreset[];
}

/** Bot-vs-bot matches beyond "Watch Bot vs Bot", shown in their own section. */
export interface BotPresets {
  title: string;
  panels: readonly BotPresetPanel[];
}

/** The game's row on the engine rack and its card in the ⌘E picker. */
export interface RackCopy {
  subtitle: string;
  stat: string;
  pickerStats: Array<{ k: string; v: string }>;
}

export interface DraftGame {
  id: GameModeId;
  /** The line under "Configure <game>". */
  blurb: string;
  rack: RackCopy;
  /** Which rules sheet `?` and the Rules button open. */
  rulesSheet: GameModeId;
  difficulties: readonly DraftDifficulty[];
  /** Offer "Watch Bot vs Bot" (the bot-game route plays this game). */
  watchBot: boolean;
  decks: DeckSource;
  variants?: VariantChoice;
  botPresets?: BotPresets;
}

export const DRAFT_GAMES: Record<GameModeId, DraftGame> = {
  mtg: MTG,
  hearthstone: HEARTHSTONE,
  pokemon: POKEMON,
  yugioh: YUGIOH,
  minecraft: MINECRAFT,
  finance: FINANCE,
  depths: DEPTHS,
  cats: CATS,
  clankers: CLANKERS,
  scp: SCP,
};
