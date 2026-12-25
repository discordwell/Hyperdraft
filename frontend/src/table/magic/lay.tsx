/** One question that takes several answers: counters shared out among creatures, two cards to throw away, three to tap. Each is laid with a
 * press and can be taken back, and the big button makes them all. */
import { usePlay } from '../kit';
import type { Laying } from '../module';
import type { MagicBoard } from './shape';

export interface Lay {
  /** How many answers it takes, and those it has. */
  of: number;
  got: string[];
  /** Counters shared out: a creature may be given several. */
  again: boolean;
  /** Of +1/+1 counters, how many more each of yours gets that gets any (Conclave Mentor). */
  more: number;
}
type Laid = ReadonlyMap<string, number>;

const NO_MORE = '["pick",null]';
const VERB = /^(Tap|Discard|Find|Put)\b/;

export function lays({ ask }: MagicBoard, laid: Laid): Laying | null {
  if (!ask?.lay) return null;
  const { of, got, again } = ask.lay, due = of - got.length, n = [...laid.values()].reduce((sum, k) => sum + k, 0), upTo = ask.least === 0;
  const verb = again ? 'Put' : VERB.exec(ask.prompt)?.[0] ?? (/\bcounters?\b/.test(ask.prompt) ? 'Put' : 'Choose');
  return { due, ready: n === due || upTo, word: n === due || (upTo && n) ? `${verb} ${n}` : upTo ? 'None' : `${due - n} more`, once: !again, stop: upTo ? NO_MORE : undefined };
}

/** The big button declines ("None", "Discard nothing"): it is pale until something is chosen, for the bright one is what one wants (2026-12-24). */
export const useRefuses = (): '' | undefined => {
  const { board: { ask }, laid, marked, table } = usePlay<MagicBoard>();
  if (!ask || !table.yours || laid.size || marked || ask.picked.length) return undefined;
  return (ask.lay ? ask.least === 0 : table.moves.some((m) => m.kind === 'done' && !m.why_not && / nothing$/.test(m.label))) ? '' : undefined;
};

/** Some of its answers are made: Undo takes back all of them. */
export const between = ({ ask }: MagicBoard): boolean => !!ask?.lay?.got.length;

/** The creatures as large as they will be, with the counters that lie ready. */
export function withLaid(board: MagicBoard, laid: Laid): MagicBoard {
  const lay = board.ask?.lay;
  if (!lay || !laid.size || !(lay.again || /^\+1\/\+1 counter/.test(board.ask!.prompt))) return board;
  const cards = { ...board.cards };
  for (const [id, n] of laid) {
    const card = cards[id], plus = n + (lay.got.includes(id) || !board.you.creatures.includes(id) ? 0 : lay.more);
    if (card?.power !== undefined && card.toughness !== undefined) cards[id] = { ...card, power: card.power + plus, toughness: card.toughness + plus, counters: { ...card.counters, '+1/+1': (card.counters?.['+1/+1'] ?? 0) + plus } };
  }
  return { ...board, cards };
}

/** Takes one counter back from a creature. It stands in the corner, where a finger that presses the creature again and again does not come. */
export function Less({ id }: { id: string }) {
  const { laid, laying, lay, board } = usePlay<MagicBoard>();
  if (!board.ask?.lay?.again || !laid.has(id) || laying?.going) return null;
  return <button type="button" className="mx-less" aria-label={`Take one back from ${board.cards[id]?.name}`} onClick={() => lay(id, true)}><i aria-hidden>−</i></button>;
}
