/** You have looked behind a curtain (Press Conference, Ilya, a photograph): the one a break-in tears, half as big and without its light, over the cell it hangs in.
 *  It goes back into that cell, and the card lies there open. Until 2026-12-24 the card was simply there, and you had to look for what had changed. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { Painting, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { say } from '../../audio';
import { focusOf } from './Face';
import { POWER } from './lamps';
import { Sign } from './marks';
import { doorway, onBoard, type Site } from './plan';
import { Cloth, Threads } from './Reveal';
import { CURTAIN, part } from './tempo';
import { known, placeNumber, type Scp } from './types';
import type { Looked } from './words';

/** Where it hangs: over its cell, and whole on the page. */
export function peekAt(s: Pick<Site, 'w' | 'h' | 'phone'>, over: { x: number; y: number; w: number; h: number }): { x: number; y: number; w: number; h: number } {
  const w = s.w * (s.phone ? 0.86 : 0.5), h = s.h * (s.phone ? 0.36 : 0.5), edge = s.phone ? 12 : 24;
  const within = (at: number, room: number) => Math.max(edge, Math.min(room - edge, at));
  return { x: within(over.x + over.w / 2 - w / 2, s.w - w), y: within(over.y + over.h / 2 - h / 2, s.h - h), w, h };
}

export function Peek({ looked, gone, s, inside }: { looked: Looked; gone: boolean; s: Site; inside: boolean }) {
  const { board, table } = usePlay<Scp>(), after = (table.coming?.board ?? table.step?.board ?? board) as Scp, place = placeNumber(looked.place);
  const card = after.cards[looked.card] ?? board.cards[looked.card], heat = useRef(board.cells[place - 1]?.heat ?? 0).current, k = useRef(part(table.beatMs, 'reveal')).current;
  const from = useRef(onBoard(s, inside ? doorway(s) : s.house.places[place])).current, to = peekAt(s, from);
  useEffect(() => {
    const quiet = still(), at = (ms: number) => (Math.max(0, quiet ? ms - CURTAIN.tears : ms) * k) / 1000, pan = ((from.x + from.w / 2) / s.w - 0.5) * 0.8;
    say('tear', { after: at(CURTAIN.tears - 60), gain: -7, pan });
    if (card?.kind === 'monster') say('monster', { after: at(CURTAIN.tears + 40), gain: -9, pan });
    // Once, as it comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!known(card)) return null;
  const monster = card.kind === 'monster';
  return (
    <div
      className="scp-peek" data-gone={gone ? '' : undefined} role="alert"
      style={{ left: to.x, top: to.y, width: to.w, height: to.h, '--k': k, '--comes': `${CURTAIN.comes * k}ms`, '--tears': `${CURTAIN.tears * k}ms`, '--words': `${CURTAIN.words * k}ms`, '--from': `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.w / to.w}, ${from.h / to.h})` } as CSSProperties}
    >
      <div className="scp-reveal-back"><Painting className="scp-reveal-art" art={card.art} width={640} focus={focusOf(card)} /></div>
      <div className="scp-reveal-shade" />
      {(['l', 'r'] as const).map((side) => <div key={side} className={`scp-tear scp-tear-${side}`}><Cloth power={POWER[Math.min(2, heat)] + 0.15} folds={9} seed={place + 1} small={260} /></div>)}
      <Threads />
      <div className="scp-reveal-words">
        <b className="scp-reveal-name">{card.name}</b>
        <span className="scp-reveal-what"><Sign is={monster ? 'monster' : 'lie'} />{monster ? 'A monster' : 'A lie'}</span>
      </div>
    </div>
  );
}
