/** The curtain torn aside: what lay behind it across the whole screen, its name, and what came of it. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { Painting, pic, usePlay } from '../../kit';
import type { Step } from '../../types';
import { Face, focusOf } from './Face';
import { paintCurtain } from './curtain';
import { POWER } from './lamps';
import { Sign, type SignName } from './marks';
import { known, placeNumber, sideOf, type Scp } from './types';
import type { Shown } from './words';

export function Cloth({ power, folds = 11, seed = 1, className = '', small = 300 }: { power: number; folds?: number; seed?: number; className?: string; small?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el?.clientWidth) return; // out of sight: the door hides its curtain on a phone
    const k = small / el.clientWidth;
    paintCurtain(el, Math.min(700, Math.round(el.clientWidth * k * 2)), Math.min(500, Math.max(40, Math.round(el.clientHeight * k * 2))), power, folds, seed);
  }, [power, folds, seed, small]);
  return <canvas ref={canvas} className={`scp-cloth ${className}`} aria-hidden />;
}

const HEAD: Record<Shown['outcome'], { word: string; sign: SignName; good: 'guards' | 'thieves' | null }> = {
  stolen: { word: 'Stolen', sign: 'open', good: 'thieves' },
  locked: { word: 'Locked up', sign: 'lock', good: 'guards' },
  lie: { word: 'A lie', sign: 'burn', good: 'guards' },
  stays: { word: 'It stays', sign: 'lock', good: 'guards' },
  slips: { word: 'It slips away', sign: 'back', good: 'guards' },
  seen: { word: 'Not a monster', sign: 'eye', good: null },
};

/** Fetches the great paintings of what is about to be turned up, so that no curtain opens on nothing. */
export function usePaintings(steps: readonly Step<Scp>[]) {
  const asked = useRef(new Set<string>());
  useEffect(() => {
    for (const { beats, board } of steps.slice(-40)) {
      for (const raw of beats as unknown as { what: string; card?: string | null }[]) {
        const card = (raw.what === 'open' || raw.what === 'lock') && raw.card ? board.cards[raw.card] : undefined;
        if (!known(card) || asked.current.has(card.art)) continue;
        asked.current.add(card.art);
        new Image().src = pic(card.art, 1280);
      }
    }
  }, [steps]);
}

export function Reveal({ shown, gone }: { shown: Shown; gone: boolean }) {
  const { board, table } = usePlay<Scp>();
  const after = (table.coming?.board ?? table.step?.board ?? board) as Scp;
  const find = (id: string) => after.cards[id] ?? board.cards[id];
  const card = find(shown.shows!), heat = useRef(board.cells[placeNumber(shown.place) - 1]?.heat ?? board.run?.heat ?? 1).current;
  if (!known(card)) return null;
  const head = HEAD[shown.outcome], points = shown.outcome === 'stolen' || shown.outcome === 'locked';
  const mine = head.good === null ? undefined : sideOf(board, head.good) === 'you' ? 'good' : 'bad';
  return (
    <div className="scp-reveal" data-outcome={shown.outcome} data-gone={gone ? '' : undefined} role="alert">
      <Painting className="scp-reveal-art" art={card.art} width={320} focus={focusOf(card)} />
      <Painting className="scp-reveal-art" art={card.art} width={1280} focus={focusOf(card)} />
      <div className="scp-reveal-shade" />
      {(['l', 'r'] as const).map((side) => <div key={side} className={`scp-tear scp-tear-${side}`}><Cloth power={Math.max(0.5, POWER[Math.min(5, heat)])} folds={15} seed={placeNumber(shown.place) + 1} /></div>)}
      {shown.outcome === 'locked' && <><div className="scp-bar scp-bar-t" /><div className="scp-bar scp-bar-b" /></>}
      <div className="scp-reveal-words">
        <b className="scp-reveal-name">{card.name}</b>
        <span className="scp-reveal-what" data-way={mine}>
          <Sign is={head.sign} />{head.word}
          {points && <i>+{shown.n}</i>}
          {!points && shown.n > 0 && <i>{shown.outcome === 'lie' ? '' : 'burns '}−{shown.n}</i>}
        </span>
        {points && shown.burns > 0 && <span className="scp-reveal-what" data-way={sideOf(board, 'guards') === 'you' ? 'good' : 'bad'}><Sign is="burn" />−{shown.burns}<small>{card.text}</small></span>}
      </div>
      {shown.burned.length > 0 && (
        <div className="scp-ashes">
          {shown.burned.map((id, i) => <span key={id} style={{ '--i': i } as CSSProperties}><Face id={id} card={find(id)} size="unit" /></span>)}
        </div>
      )}
    </div>
  );
}

/** Cards that burn, or that are shown, outside a break-in's end. */
export function Spread({ cards, burning }: { cards: string[]; burning: boolean }) {
  const { board, table } = usePlay<Scp>(), after = (table.coming?.board ?? board) as Scp;
  return (
    <div className="scp-spread" data-burning={burning ? '' : undefined}>
      {cards.map((id, i) => <span key={id} style={{ '--i': i } as CSSProperties}><Face id={id} card={after.cards[id] ?? board.cards[id]} size="unit" /></span>)}
    </div>
  );
}
