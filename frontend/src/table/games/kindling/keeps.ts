/** Whose shadows stand on a side's part of the wall while a turn is told. They are the largest thing on the screen: once they have gone to whoever
 *  is fed they stay there, card after card and as it grows, and go back only for somebody else who is given light or comes to the front, or as the blow is struck. */
import type { Beat, Step, Who } from '../../types';
import { sideOf } from './beat';
import { list, type KinBoard, type Told } from './types';

const GIVEN = /^(feed|eat|light|unlight|dye|grow|shrink)$/;
const begins = (step: Step<KinBoard>): boolean => step.beats.some((b) => b.kind === 'turn');

/** Of each side, who was last given light in this turn; null: whoever stands in front. `beats`: what has been told of `coming` so far. */
export function keepsTheWall({ steps, step, coming, beats }: {
  steps: readonly Step<KinBoard>[]; step: Step<KinBoard> | null; coming: Step<KinBoard> | null; beats: readonly Beat[];
}): Record<Who, string | null> {
  const kept: Record<Who, string | null> = { you: null, foe: null };
  let struck = false;
  const nobody = () => { kept.you = kept.foe = null; };
  const given = (id: string | undefined, ...boards: KinBoard[]) => {
    const side = boards.map((b) => sideOf(b, id)).find((s) => s !== null);
    if (side && id && !struck) kept[side] = id;
  };
  const tells = (b: Told, ...boards: KinBoard[]) => {
    if (b.kind === 'turn') struck = false;
    if (/^(attack|blow)$/.test(b.kind)) struck = true;
    if (/^(attack|blow|turn)$/.test(b.kind)) nobody();
    else if (b.kind === 'front' && b.who) kept[b.who] = null;
    else if (GIVEN.test(b.kind)) given(b.to ?? b.id, ...boards);
  };
  const last = step?.n ?? -1;
  let from = last;
  while (from > 0 && !begins(steps[from])) from--;
  for (let n = Math.max(0, from); n <= last; n++) {
    const { undoes, board } = steps[n];
    if (undoes !== null) nobody();
    else for (const b of steps[n].beats) tells(b as unknown as Told, board, steps[Math.max(0, n - 1)].board);
  }
  if (coming && step) {
    if (coming.kind === 'attack') { struck = true; nobody(); }
    if (coming.placement?.startsWith('mouth_')) given(coming.placement.slice('mouth_'.length), step.board);
    for (const b of beats) tells(b as unknown as Told, coming.board, step.board);
    // Who is about to come to the front has it already, while whoever makes room pays his light for that.
    const comes = (b: Beat) => b.kind === 'front';
    if (!beats.some(comes)) given((coming.beats.find(comes) as Told | undefined)?.id, step.board);
  }
  return kept;
}

/** Whose shadows stand on a side's part of the wall. First whoever is `meant`: held, fed or pointed at. While something is told, whoever was fed last keeps
 *  it and the pointer comes after that, for then it may lie anywhere. At rest it belongs to whoever can grow now, the one in front before one on the bench,
 *  and only then to whoever was fed last, else to the one in front: a creature stood ready to grow and the wall told of another one (2026-12-24).
 *  Who becomes nothing more casts no shadow, and leaves the wall to the others: once Petal had been fed it was bare (2026-12-24). */
export function hasTheWall(board: KinBoard, who: Who, kept: string | null, now: { rests: boolean; meant: readonly (string | null | undefined)[]; pointed: string | null }): string | null {
  const { front, bench } = board[who];
  const forms = (id: string | null | undefined) => (id && (id === front || bench.includes(id)) && list(board.cards[id]?.can_become)) || [];
  const grows = [front, kept, ...bench].find((id) => forms(id).some((b) => b.ready === true));
  return [...now.meant, ...(now.rests ? [now.pointed, grows, kept] : [kept, now.pointed, grows])].find((id) => forms(id).length) ?? front;
}
