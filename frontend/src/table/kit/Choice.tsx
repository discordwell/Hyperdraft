/** Pick one: of cards, or of words. Resting on one shows on the board what it would do. */
import { useLayoutEffect, useState, type ReactNode } from 'react';
import { usePlay } from '../here';
import type { Move } from '../types';
import { endMoveOf, outOfReach } from './acting';
import { MoveButton } from './things';

export interface ChoiceProps {
  moves: Move[];
  title?: ReactNode;
  /** What one is drawn as. Default: the card it is about, or its words. */
  children?: (move: Move) => ReactNode;
  /** Shown when the choice can be put off. */
  onClose?: () => void;
}

export function Choice({ moves, title, children, onClose }: ChoiceProps) {
  const { game, board, card } = usePlay();
  const { Face } = game;
  const face = (m: Move): ReactNode => {
    const id = m.source !== null && moves.some((o) => o.source !== m.source) ? m.source : m.targets[m.targets.length - 1];
    const c = id === undefined ? undefined : card(id);
    return c && moves.length > 1 && !game.modeName ? <><Face id={id} card={c} size="hand" /><span className="t-choice-name">{c.name}</span></>
      : <span className="t-choice-word">{game.modeName?.(m, board) ?? m.label}</span>;
  };
  return (
    <div className="t-choice" role="dialog" aria-label={typeof title === 'string' ? title : 'Choose one'}>
      <div className="t-choice-head">{title ?? 'Choose one'}</div>
      <div className="t-choice-row">
        {moves.map((m, i) => <MoveButton key={m.id} move={m} twice autoFocus={i === 0} className="t-choice-one">{(children ?? face)(m)}</MoveButton>)}
      </div>
      {onClose && <button type="button" className="t-button t-choice-close" onClick={onClose}>Put back</button>}
    </div>
  );
}

/** The two choices the frame asks itself: the ways a held move can go, and any move that nothing on the board leads to. */
export function AskedChoice() {
  const { game, table, ways, hold, drop, el } = usePlay();
  const { moves, yours, step } = table;
  const [lost, setLost] = useState<Move[]>([]);
  useLayoutEffect(() => {
    if (!yours) {
      setLost((was) => (was.length ? [] : was));
      return;
    }
    const end = (game.endMove ?? endMoveOf)(moves);
    const stands = (key: string) => {
      const at = el(key);
      if (at) return !at.closest('.t-asked');
      const gap = /^place:(.*?)\d+$/.exec(key);
      return gap !== null && el(`row:${gap[1]}`) !== null;
    };
    setLost((was) => {
      const now = outOfReach(moves.filter((m) => m !== end), stands);
      return was.length === 0 && now.length === 0 ? was : now;
    });
  }, [moves, yours, step, game, el]);
  if (ways) return <Choice moves={ways} onClose={hold ? drop : undefined} />;
  if (yours && lost.length && !hold) return <div className="t-asked"><Choice moves={lost} /></div>;
  return null;
}
