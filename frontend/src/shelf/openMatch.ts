/**
 * Play on a card game's box: its even first match, dealt at once.
 *
 * A game this client has a board for is dealt on the table. The others, and one the server does not have on its table
 * yet, are still dealt by the old match route with the decks their Draft config starts on; that half goes when the last
 * of them is on the table.
 */
import { DRAFT_GAMES, type DeckChoice, type DraftDifficulty } from '../draft';
import { getMode, type GameModeId } from '../components/brand/modes';
import { playOf } from '../routes';
import { matchAPI } from '../services/api';
import { useGameStore } from '../stores/gameStore';
import { table, TableError } from '../table/api';
import { hasModule } from '../table/module';
import type { Dealt } from '../table/opening';

export const isOldGame = (id: string): id is GameModeId => id in DRAFT_GAMES;

export async function oldDecks(id: GameModeId): Promise<DeckChoice | null> {
  const { decks } = DRAFT_GAMES[id];
  return decks.kind === 'fixed' ? decks.choice : decks.kind === 'served' ? decks.load() : null;
}

/** Deals a match the old way. Its page finds the person's seat in the store. */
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

/** Deals the first match of a game, whichever way it is played. */
export async function openFirstMatch(id: string): Promise<Dealt> {
  const old = isOldGame(id) ? async () => openOldMatch(id, (await oldDecks(id))?.initial ?? null, 'medium') : null;
  if (old && !hasModule(id)) return old();
  try {
    return { to: playOf((await table.open({ game: id, level: 'regular' })).id) };
  } catch (e) {
    if (old && e instanceof TableError && e.status === 404) return old();
    throw e;
  }
}
