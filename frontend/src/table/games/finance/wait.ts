/** The breath before the blow: an attack has set out, and the other side makes up its mind who blocks. Who may block stands open in the
 *  street, so all that is drawn of it, and for how long, hangs on what both sides know. Pure. */
import type { Table } from '../../useTable';
import type { Who } from '../../types';
import { list, type FinanceBoard } from './types';

export interface Wait {
  /** Who makes up their mind. */
  side: Who;
  /** It is the person themselves: nobody is hurried. */
  mine: boolean;
  /** Who attacks. */
  line: string[];
  /** Who may still step in front of one of them. */
  may: string[];
  /** The answer is there: the blow comes. */
  decided: boolean;
}

/** `pressed`: the person has pressed Attack, and the page has not heard yet what comes of it. In an empty street nobody has to choose. */
export function waitOf({ phase, active, attack, foe }: FinanceBoard, { coming, beats, lookingBack, over, page }: Pick<Table<FinanceBoard>, 'coming' | 'beats' | 'lookingBack' | 'over' | 'page'>, pressed: boolean): Wait | null {
  const line = list(attack?.line), side: Who = active === 'you' ? 'foe' : 'you', mine = side === 'you' && !page?.watch;
  if (!line.length || lookingBack || over || beats.length || !(phase === 'block' || (pressed && phase === 'main' && foe.floor.length))) return null;
  const blocks = blocksIn(attack, coming), blocked = Object.values(blocks);
  const may = phase === 'block' ? [...new Set(line.filter((a) => !blocked.includes(a)).flatMap((a) => list(attack?.may_block?.[a])))].filter((b) => !(b in blocks)) : [];
  return { side, mine, line, may, decided: phase === 'block' && coming?.kind === 'done' };
}

/** Who blocks whom, from the moment it is decided and not only once it has been told. */
export const blocksIn = (attack: FinanceBoard['attack'], coming: Table<FinanceBoard>['coming']): Record<string, string> =>
  (coming?.kind === 'block' ? coming.board.attack?.blocks : attack?.blocks) ?? {};
