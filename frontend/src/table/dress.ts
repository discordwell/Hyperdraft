/** What a page of a game needs before it can stand: its board and its letters. */
import { loadGame, type GameModule } from './module';

/** A game's own letters. Resolves when it is known where they are. */
export function letters(fonts: string | undefined): Promise<unknown> {
  if (!fonts || document.querySelector(`link[href="${fonts}"]`)) return Promise.resolve();
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: fonts });
  document.head.append(link);
  return new Promise((there) => {
    link.onload = link.onerror = there;
    setTimeout(there, 800);
  });
}

export async function dressed(id: string): Promise<GameModule | null> {
  const game = await loadGame(id);
  await letters(game?.fonts);
  return game;
}
