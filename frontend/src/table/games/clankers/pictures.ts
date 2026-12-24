/** The paintings are asked for before they are needed, and kept: none comes late onto a board that is there already. */
import { pic } from '../../kit';
import { cutFiles, cutOf, hallsOf } from './art';
import { shopOf, type Clankers, type Shop } from './types';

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

/** The door: first the hall of the two that are picked, then, when the page has nothing else to do, every robot and part. */
export async function fetchForDoor(shops: readonly Shop[], phone: boolean): Promise<void> {
  if (typeof Image === 'undefined' || !Image.prototype.decode) return;
  await Promise.all(hallsOf(phone, shops).map(fetched));
  const rest = cutFiles().filter((src) => !kept.has(src));
  for (let i = 0; i < rest.length; i += 6) await Promise.all(rest.slice(i, i + 6).map(fetched));
}

/** The photographs of programs, as large as `Cutout` asks for them: they are not cut out, and stand on the wall, on the crane and in a hand. */
export function fetchPrograms(boards: readonly Clankers[]): void {
  if (typeof Image === 'undefined') return;
  for (const board of boards) for (const card of Object.values(board.cards)) if (card.kind === 'program' && card.art) void picture(pic(card.art, 512));
}

/** A match that was opened by its address: what is on its board first. */
export async function fetchForMatch(board: Clankers, phone: boolean): Promise<void> {
  if (typeof Image === 'undefined' || !Image.prototype.decode) return;
  await Promise.all(Object.values(board.cards).flatMap((card) => cutOf(card)?.src ?? []).map(fetched));
  await fetchForDoor([shopOf(board.cards[board.you.core]?.name), shopOf(board.cards[board.foe.core]?.name)], phone);
}
