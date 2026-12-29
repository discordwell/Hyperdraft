/** The paintings are asked for before they are needed, and kept: none comes late onto a board that is there already. */
import { pic, soon } from '../../kit';
import { cutNamed, cutOf, hallsOf, wreckOf } from './art';
import decks from './decks.json';
import { shopOf, type Card, type Clankers, type Shop } from './types';

const kept = new Map<string, HTMLImageElement>();
export function picture(src: string): HTMLImageElement {
  let img = kept.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    kept.set(src, img);
  }
  return img;
}
const fetched = async (src: string): Promise<void> => {
  await picture(src).decode().catch(() => {}); // one that does not come is asked for again where it stands
};

/** The door: the hall of the two that are picked. The halls of the others come when they are picked, over the one that hangs there. All of them and every robot and part of all four workshops
 *  were fetched from here on, beside the first hand, and a match shows those of two (2026-12-29). */
export async function fetchForDoor(shops: readonly Shop[], phone: boolean): Promise<void> {
  if (typeof Image === 'undefined' || !Image.prototype.decode) return;
  await Promise.all(hallsOf(phone, shops).map(fetched));
}

/** The photographs among these paintings, as large as `Cutout` asks for them: they are not cut out, and stand on the wall, on the crane and in a hand. */
export function fetchPhotographs(cards: Iterable<Pick<Card, 'art' | 'name'>>): void {
  if (typeof Image === 'undefined') return;
  for (const card of cards) if (card.art && !cutOf(card)) void picture(pic(card.art, 512));
}

/** A match that was opened by its address: what is on its board first. */
export async function fetchForMatch(board: Clankers, phone: boolean): Promise<void> {
  if (typeof Image === 'undefined' || !Image.prototype.decode) return;
  await Promise.all(Object.values(board.cards).flatMap((card) => cutOf(card)?.src ?? []).map(fetched));
  const cores = [board.you.core, board.foe.core], shops = cores.map((id) => shopOf(board.cards[id]?.name));
  await fetchForDoor(shops, phone);
  soon(shops.flatMap((shop) => (decks[shop] ?? []).flatMap((name) => cutNamed(name)?.src ?? []))); // what either may draw
  soon(cores.flatMap((id) => (board.cards[id] ? wreckOf(board.cards[id])?.src ?? [] : [])), 'later'); // one of the two will be wanted, at the last blow
}
