/** What on the board and in the hand has an entry in the game's wiki: every card that is a `Thing` and says its place there (`About.wiki`), and what lies there undrawn. */
import type { OnPage, Pointed } from '../wiki/here';
import { listAt } from './kit/compare';
import { headOf, liesOn, undrawn, type Named } from './lies';
import { aboutOf, turnIn, type GameModule } from './module';
import type { Board } from './types';
import { whyNot } from './why';

/** So wide a card is at the least that is shown to be read, in px; what is smaller is a sign or a name. */
const CARD = 56;

/** What is shown and lies nowhere, to be chosen or made or grown into, stands under what the page says over it: `data-under`, else the name of its dialog or group. */
const shownAs = (el: HTMLElement): string | null =>
  el.closest<HTMLElement>('[data-under]')?.dataset.under ?? el.parentElement!.closest('[role=dialog], [role=group]')?.getAttribute('aria-label') ?? null;

export function onTable(game: GameModule, board: Board, table: Parameters<typeof whyNot>[1]): OnPage {
  const all = (which: string) => [...document.querySelectorAll<HTMLElement>(`.t-play ${which}`)];
  const lies = liesOn(board), piles = all('[data-pile]').map(({ dataset }): Named => ({ of: dataset.pile!, label: dataset.called! }));
  const things = all('[data-thing]:not([data-ghost])').flatMap((el) => of(el, el.dataset.thing!, el.closest('[data-hand], .t-hand-card') ? 'card' : 'thing'));
  // A card shown to be chosen, or in a first hand, is no thing of the table and is asked about all the same (Finance's first seven cards, 2026-12-24).
  const there = new Set(things.map((p) => p.id));
  const shown = all('[data-look]:not([data-small="no"])').filter((el) => !there.has(el.dataset.look!) && !el.closest('[data-thing]') && el.getBoundingClientRect().width >= CARD);
  things.push(...shown.flatMap((el) => of(el, el.dataset.look!, 'card')));
  // Two alike in the hand may lie there as one: the other is held all the same.
  const drawn = new Set(things.map((p) => p.id));
  things.push(...listAt(board, 'you.hand').flatMap((id) => (typeof id !== 'string' || drawn.has(id) ? [] : of(null, id, 'card'))));
  const whys = whyNot(game, table, board).map(({ asks, card, says }) => ({ asks, says, of: card === null ? null : { name: board.cards[card].name, wiki: aboutOf(game, board.cards[card], card, board).wiki } }));
  return { turn: turnIn(game, board), things, whys, heaps: undrawn(game, board, piles, new Set(things.map((p) => p.id))) };

  function of(el: HTMLElement | null, id: string, kind: Pointed['kind']): Pointed[] {
    const card = board.cards[id], wiki = card && aboutOf(game, card, id, board).wiki, zone = lies.get(id)?.zone;
    const under = zone === undefined ? el && shownAs(el) : headOf(game, board, zone, piles) ?? null;
    return wiki ? [{ el, id, wiki, name: card.name, kind, hand: zone === 'you.hand', under }] : [];
  }
}
