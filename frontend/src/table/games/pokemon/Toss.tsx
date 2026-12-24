/** Who chooses who begins is a coin's to say: it is thrown over the court as the match begins, falls into the middle, and rolls to the side it has fallen for. */
import { useEffect, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import type { Who } from '../../types';
import { Coin } from './signs';
import { still } from './strikes';
import type { PokemonBoard } from './types';

const FALLS_MS = 640; // `pk-coin-…` in pokemon.css, as `.pk-toss` lasts
const ALL_MS = 1000;
const PRESSES = ['pointerdown', 'keydown'] as const;

/** Whom the coin fell for, as long as nobody has said who begins. */
const fellFor = (board: PokemonBoard): Who | null => (board.turn > 0 ? null : board.ask?.where === 'words' ? 'you' : board.foe_is_asked ? 'foe' : null);
/** They answer at once, and nothing of the match begins before the coin has rolled to them, ms. */
export const rolls = (n: number, board: PokemonBoard): number => (n === 0 && fellFor(board) === 'foe' && !still() ? ALL_MS : 0);

/** `up`: it is in the air or has just come down; the question comes when it is gone. */
export function useToss(): { who: Who; up: boolean } | null {
  const { board, table } = usePlay<PokemonBoard>();
  const [who] = useState<Who | null>(() => (table.step?.n !== 0 || table.lookingBack || still() ? null : fellFor(board)));
  const [stage, setStage] = useState<'waits' | 'up' | 'over'>(who ? 'waits' : 'over');
  useEffect(() => {
    if (stage === 'over') return;
    if (stage === 'up') {
      say('coin');
      say(who === 'you' ? 'heads' : 'tails', { after: FALLS_MS / 1000 });
      const timer = setTimeout(() => setStage('over'), ALL_MS);
      return () => clearTimeout(timer);
    }
    const look = setInterval(() => !document.querySelector('.t-covered') && setStage('up'), 60); // not behind the page before
    return () => clearInterval(look);
  }, [stage, who]);
  const { step, coming, lookingBack, skip } = table, runs = step?.n === 0 && !lookingBack && (stage === 'up' || (!!coming && board.turn === 0));
  useEffect(() => { // a press goes on to the first question
    if (!runs) return;
    const goOn = () => { setStage('over'); skip(); };
    PRESSES.forEach((press) => window.addEventListener(press, goOn, true));
    return () => PRESSES.forEach((press) => window.removeEventListener(press, goOn, true));
  }, [runs, skip]);
  return who && stage !== 'over' ? { who, up: stage === 'up' } : null;
}

export const Toss = ({ who }: { who: Who }) => <div className="pk-toss" style={{ '--to': who === 'you' ? -1 : 1 } as CSSProperties} aria-hidden><i /><Coin heads={who === 'you'} /></div>;
