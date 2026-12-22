/** Pictures outside a match, made of the court's own stones: the two of the introduction, the door, and a deck's face. */
import type { CSSProperties, ReactNode } from 'react';
import { Painting } from '../../kit';
import { useMaybePlay } from '../../here';
import type { Deck } from '../../types';
import { courtOf, solid, type Block, type Court as Place } from './layout';
import { Crack, Sign, Spiral, type SignName } from './signs';
import { Chip, Stone, boxStyle, type Tone } from './Slab';
import floor from './court.webp';
import type { DuelBoard } from './types';

const pic = (n: number) => `ygo/${n}.jpg`;

/** A piece of the court, `w` by `h`, seen round (`x`, `y`) of a whole one that is `W` across. */
function Piece({ w, h, W, x, y, className, children }: { w: number; h: number; W: number; x: number; y: number; className: string; children: (court: Place) => ReactNode }) {
  const court = courtOf(W, (W * 894) / 1728);
  return (
    <span className={`yg-piece ${className}`} style={{ width: w, height: h, '--s': `${court.s}px` } as CSSProperties}>
      <span className="yg-piece-court" data-sun="noon" style={{ left: w / 2 - x * court.s, top: h / 2 - y * court.s, width: court.W, height: court.H }}>
        <img className="yg-floor" src={floor} alt="" style={{ left: court.floor.left, top: court.floor.top, width: court.floor.width, height: court.floor.height }} />
        {children(court)}
      </span>
    </span>
  );
}

function Slab({ court, block, tone, art, className = '', number, sign, crack }: { court: Place; block: Block; tone: Tone; art?: number; className?: string; number?: number; sign?: SignName; crack?: string }) {
  const s = solid(court, block);
  return (
    <span className={`yg-block yg-shown ${className}`} data-tone={tone} data-side={tone === 'foe' ? 'foe' : 'you'} style={{ ...boxStyle(s), '--w': `${s.box.width}px` } as CSSProperties}>
      <span className="yg-body">
        <Stone of={s} still>{art ? <span className="yg-paint"><Painting art={pic(art)} width={s.size[0] * 2}><Spiral /></Painting></span> : <Spiral />}{crack && <Crack id={crack} />}</Stone>
        {number !== undefined && <span className="yg-edge"><Chip tone="attack" className="yg-strength"><Sign name={sign ?? 'blade'} /><b>{number}</b></Chip></span>}
      </span>
    </span>
  );
}

const EMPTY = [null, null, null, null, null];

/** They attack; the card in the floor turns over, and it is the attacker that breaks. */
export function AnswerScreen() {
  const cost = (useMaybePlay()?.board as DuelBoard | undefined)?.guess.cost;
  return (
    <Piece className="yg-answers-screen" w={640} h={340} W={860} x={790} y={402}>
      {(court) => (
        <>
          <Slab court={court} block={court.monster('foe', 1, EMPTY, 'atk', 1900)} tone="foe" art={31553716} number={1900} className="yg-comes" crack="a" />
          <Slab court={court} block={court.monster('you', 1, EMPTY, 'atk', 1200)} tone="you" art={2460565} number={1200} className="yg-stays" />
          <Slab court={court} block={court.back('you', 2, EMPTY, true)} tone="you" className="yg-lies" />
          <span className="yg-turned"><span className="yg-face" data-size="large" data-tone="trap"><span className="yg-face-art"><span className="yg-paint"><Painting art={pic(56120475)} width={260} /></span></span></span></span>
          {cost !== undefined && <span className="yg-price"><Sign name="asks" />Right <Sign name="broken" className="yg-price-falls" /> Wrong <i>-{cost}</i></span>}
        </>
      )}
    </Piece>
  );
}

/** Two numbers meet; the lower one breaks, and the difference comes off its side's life. */
export function StrengthScreen() {
  return (
    <Piece className="yg-strength-screen" w={640} h={340} W={860} x={864} y={402}>
      {(court) => (
        <>
          <Slab court={court} block={court.monster('foe', 2, EMPTY, 'atk', 1500)} tone="foe" art={7572887} className="yg-target" crack="b" />
          <Slab court={court} block={court.monster('you', 2, EMPTY, 'atk', 2400)} tone="you" art={74677422} className="yg-strikes" />
          <span className="yg-fight" data-by="you"><span className="yg-big" data-tone="attack"><Sign name="blade" />1500</span><span className="yg-big" data-tone="attack"><Sign name="blade" />2400</span></span>
          <span className="yg-loss">-900</span>
        </>
      )}
    </Piece>
  );
}

/** The door: the court at noon, empty but for two who wait. */
export function Court() {
  return <span className="yg-door"><img src={floor} alt="" /></span>;
}

export const DeckStone = ({ deck }: { deck: Deck }) => <span className="yg-deck-stone" data-tone="you">{deck.art ? <span className="yg-paint"><Painting art={deck.art} width={480} /></span> : deck.name}</span>;
