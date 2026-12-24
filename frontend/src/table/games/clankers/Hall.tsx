/** The door is the hall itself (critic-13b, 2026-12-24: it hid the best room of all the games): the two that are picked stand on its floor left and right of the
 * yellow line, rain runs down the panes, and the crane brings the new one when another deck is picked. Yours stands on the right, as at the table: when the match begins the hall stays where it is. */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Deck } from '../../types';
import { bodyOf, benchOf, hallOf } from './art';
import { Hook, Trolley } from './Crane';
import { Cutout } from './Machine';
import { dust } from './paints';
import { fetchForDoor, fetchPhotographs } from './pictures';
import { nowOf, settles } from './strike';
import { SHOPS, type Card, type Shop } from './types';

/** How heavily each comes down, as its body on the table would (`bulkOf`): a deck says nothing of it. */
const HEAVY: Record<Shop, number> = { forge: 0.92, bulwark: 0.83, ethos: 0.58, mirth: 0.5 };
/** Ms: the crane runs to that side, lets the new one down on the chain, and draws its hook up again. */
const RUNS = 130, DOWN = 330, UP = 520;
const FALLS = 'cubic-bezier(.45, 0, .9, .62)';
const narrow = () => window.matchMedia?.('(max-width: 700px)');
const usePhone = (): boolean => useSyncExternalStore((then) => { const m = narrow(); m?.addEventListener('change', then); return () => m?.removeEventListener('change', then); }, () => !!narrow()?.matches);

/** One half of the hall in the colours of a deck; the ones it had lie under it while the new ones come. */
function Half({ shop, side, phone }: { shop: Shop; side: 'left' | 'right'; phone: boolean }) {
  const [was, setWas] = useState([shop]);
  if (was[was.length - 1] !== shop) setWas([was[was.length - 1], shop]);
  return <>{was.map((one, i) => <i key={one} data-side={side} data-new={i ? '' : undefined} style={{ backgroundImage: `url(${hallOf(phone, one, side === 'left' ? 'foe' : 'you')})` }} />)}</>;
}

export function DoorHall({ you, foe }: { you: string; foe: string }) {
  const [mine, theirs] = [you, foe].map((id) => id as Shop), phone = usePhone();
  const line = useRef<HTMLDivElement>(null), cart = useRef<HTMLDivElement>(null), was = useRef({ you, foe });
  useEffect(() => void fetchForDoor([mine, theirs], phone, SHOPS), [mine, theirs, phone]);
  useLayoutEffect(() => {
    const side = was.current.you !== you ? 'you' : was.current.foe !== foe ? 'foe' : null, crane = cart.current?.parentElement;
    was.current = { you, foe };
    if (!side || !crane) return;
    const from = crane.dataset.at;
    crane.dataset.at = side;
    if (still() || !cart.current!.animate) return;
    if (from !== side) cart.current!.animate([{ translate: `${side === 'you' ? '-' : ''}40vw 0` }, { translate: '0 0' }], { duration: RUNS + 60, easing: 'ease-out' });
    const at = (y: string, turn: number) => ({ transform: `translateY(${y})`, rotate: `${turn}deg` }), lean = from === side ? 0 : side === 'you' ? 5 : -5;
    line.current!.animate([{ ...at('0px', 0), easing: 'ease-in' }, { ...at('calc(-1 * var(--rest))', lean), offset: RUNS / (RUNS + DOWN + UP), easing: FALLS }, { ...at('var(--low)', 0), offset: (RUNS + DOWN) / (RUNS + DOWN + UP), easing: 'cubic-bezier(.4, 0, .2, 1)' }, at('0px', 0)], { duration: RUNS + DOWN + UP });
  }, [you, foe]);
  return (
    <div className="clk-door" style={{ '--bench-is': `url(${benchOf(phone)})` } as CSSProperties}>
      <Half shop={theirs} side="left" phone={phone} /><Half shop={mine} side="right" phone={phone} />
      <div className="clk-panes"><i /><i /></div>
      <div className="clk-door-crane" data-at="you">
        <div ref={cart} className="clk-door-cart">
          <div className="clk-door-shaft"><div ref={line} className="clk-door-line"><i className="clk-chain" /><div className="clk-hook"><Hook /></div></div></div>
          <div className="clk-trolley"><Trolley /></div>
        </div>
      </div>
    </div>
  );
}

const cardOf = (deck: Deck): Pick<Card, 'name' | 'art'> => ({ name: deck.name, art: deck.art ?? '' });

export function DoorRobot({ deck, shown, yours }: { deck: Deck; shown: Deck | null; yours: boolean }) {
  const stands = useRef<HTMLDivElement>(null), floor = useRef<HTMLCanvasElement>(null), was = useRef(deck.id), seen = useRef(shown), way = yours ? -1 : 1, card = cardOf(deck);
  if (shown) seen.current = shown; // they go as they were
  const { current: open } = seen;
  useEffect(() => fetchPhotographs((deck.makes ?? []).map((art) => ({ name: '', art }))), [deck]);
  useLayoutEffect(() => {
    if (was.current === deck.id) return;
    was.current = deck.id;
    const el = stands.current!, heavy = HEAVY[deck.id as Shop], pan = -0.4 * way, moves = !still() && !!el.animate, lands = moves ? RUNS + DOWN : 0;
    if (moves) say('chain', { gain: -5, pan });
    say('thud', { after: lands / 1000, gain: heavy * 8 - 4, pan });
    if (!moves) return;
    const high = el.getBoundingClientRect(), down = el.animate([{ transform: `translateY(${-high.bottom}px) rotate(${way * 3}deg)`, easing: FALLS }, { transform: 'none' }], { duration: DOWN, delay: RUNS, fill: 'backwards' });
    let loop = 0;
    const g = floor.current?.getContext('2d');
    down.onfinish = () => {
      el.animate(settles(heavy, 1.3), { duration: 420 });
      const { width: w = 0, height: h = 0 } = floor.current?.getBoundingClientRect() ?? {};
      if (!g || !w) return;
      [floor.current!.width, floor.current!.height] = [w, h];
      const paint = dust({ x: w / 2, y: h * 0.7 }, w * 0.72, 0.5 + 0.5 * heavy), from = nowOf(), tick = () => {
        g.clearRect(0, 0, w, h);
        loop = paint(g, Math.max(0, nowOf() - from) / 1000) ? requestAnimationFrame(tick) : 0;
      };
      tick();
    };
    return () => {
      down.cancel();
      cancelAnimationFrame(loop);
      g?.clearRect(0, 0, 9999, 9999);
    };
    // Once for each that comes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck.id]);
  const flip = bodyOf(card as Card).looks !== way;
  return (
    <div className="clk-stood" data-side={yours ? 'you' : 'foe'} data-open={shown ? '' : undefined}>
      <div ref={stands} className="clk-stands-door"><div><Cutout card={card} shade flip={flip} className="clk-cast" /><Cutout card={card} flip={flip} /></div></div>
      <canvas ref={floor} aria-hidden />
      {!!open?.makes?.length && <div className="clk-five" aria-hidden>{open.makes.map((art, i) => <span key={art} style={{ '--i': i } as CSSProperties}><Cutout card={{ name: '', art }} /></span>)}</div>}
    </div>
  );
}
