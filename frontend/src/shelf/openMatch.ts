/** Deals a match by the old match route, for the games that have no board on the table yet (OldDoor.tsx). It goes when the
 * last of them has one. */
import { DRAFT_GAMES, type DeckChoice, type DraftDifficulty } from '../draft';
import { getMode, type GameModeId } from '../components/brand/modes';
import { matchAPI } from '../services/api';
import { useGameStore } from '../stores/gameStore';
import type { Dealt } from '../table/opening';

export const isOldGame = (id: string): id is GameModeId => id in DRAFT_GAMES;

export async function oldDecks(id: GameModeId): Promise<DeckChoice | null> {
  const { decks } = DRAFT_GAMES[id];
  return decks.kind === 'fixed' ? decks.choice : decks.kind === 'served' ? decks.load() : null;
}

/** Its page finds the person's seat in the store. */
export async function openOldMatch(id: GameModeId, seats: DeckChoice['initial'] | null, level: DraftDifficulty): Promise<Dealt> {
  const { variants } = DRAFT_GAMES[id];
  const variant = variants?.options.find((v) => v.id === variants.initial);
  const match = await matchAPI.create({
    mode: 'human_vs_bot',
    game_mode: id,
    variant: variant?.id ?? undefined,
    hero_class: variant?.heroes[0],
    player_name: 'You',
    ai_difficulty: level,
    player_deck_id: seats?.player || undefined,
    ai_deck_id: seats?.opponent || undefined,
  });
  await matchAPI.start(match.match_id);
  return {
    to: `/game/${match.match_id}${getMode(id)?.gameViewSuffix ?? ''}`,
    enter: () => useGameStore.getState().setConnection(match.match_id, match.player_id, false),
  };
}
