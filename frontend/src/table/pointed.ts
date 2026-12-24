/** What on the board and in the hand has an entry in the game's wiki: every card that is a `Thing` and says its place there (`About.wiki`). */
import type { Pointed } from '../wiki/here';
import { aboutOf, type GameModule } from './module';
import type { Board } from './types';

/** So wide a card is at the least that is shown to be read, in px; what is smaller is a sign or a name. */
const CARD = 56;

export function pointedAt(game: GameModule, board: Board): Pointed[] {
  const out = [...document.querySelectorAll<HTMLElement>('.t-play [data-thing]:not([data-ghost])')].flatMap((el) => of(el, el.dataset.thing!, el.closest('[data-hand], .t-hand-card') !== null));
  // A card shown to be chosen, or in a first hand, is no thing of the table and is asked about all the same (Finance's first seven cards, 2026-12-24).
  const lies = new Set(out.map((p) => p.id));
  const shown = [...document.querySelectorAll<HTMLElement>('.t-play [data-look]:not([data-small="no"])')].filter((el) => !lies.has(el.dataset.look!) && !el.closest('[data-thing]') && el.getBoundingClientRect().width >= CARD);
  return [...out, ...shown.flatMap((el) => of(el, el.dataset.look!, true))];

  function of(el: HTMLElement, id: string, hand: boolean): Pointed[] {
    const card = board.cards[id], wiki = card && aboutOf(game, card, id, board).wiki;
    return wiki ? [{ el, id, wiki, name: card.name, hand }] : [];
  }
}
