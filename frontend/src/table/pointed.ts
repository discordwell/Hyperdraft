/** What on the board and in the hand has an entry in the game's wiki: every card that is a `Thing` and says its place there (`About.wiki`). */
import type { Pointed } from '../wiki/here';
import { aboutOf, type GameModule } from './module';
import type { Board } from './types';

export function pointedAt(game: GameModule, board: Board): Pointed[] {
  return [...document.querySelectorAll<HTMLElement>('.t-play [data-thing]:not([data-ghost])')].flatMap((el) => {
    const id = el.dataset.thing!, card = board.cards[id], wiki = card && aboutOf(game, card, id, board).wiki;
    return wiki ? [{ el, wiki, name: card.name, hand: el.closest('[data-hand], .t-hand-card') !== null }] : [];
  });
}
