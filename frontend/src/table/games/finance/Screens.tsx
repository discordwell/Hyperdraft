/** The pictures of the introduction and the door: the same balloons, slips and weather as on the street. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Deck } from '../../types';
import { fetchAll, paints, picture, sprite } from './art';
import { fly } from './bits';
import { LOOKS_LEFT } from './blow';
import { layoutOf } from './layout';
import { Crowd } from './Life';
import { Coin, Fitted, Slip, Weather, minus } from './signs';

const isPhone = (w: number) => w <= 700;
/** The street of the match by day, with its people, comes up as soon as it can be drawn; behind the door its other weathers are fetched already. */
export const Door = () => {
  const own = useRef<HTMLDivElement>(null), [size, setSize] = useState<{ w: number; h: number } | null>(null), [there, setThere] = useState(false);
  useLayoutEffect(() => {
    const it = own.current!, measure = () => setSize({ w: it.clientWidth || window.innerWidth, h: it.clientHeight || window.innerHeight });
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(it);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const of = isPhone(window.innerWidth) ? 'phone' : 'desk';
    let gone = false;
    void paints(picture(`street-${of}0`)).then(() => {
      if (gone) return;
      setThere(true);
      for (const r of [1, 2, 3]) void paints(picture(`street-${of}${r}`)); // a match begins at Rate 1
      fetchAll(['charging-bull']);
      for (const name of ['bell', 'pump', 'handle', 'pin', 'balloon', 'spool']) new Image().src = picture(`${name}.0`);
    });
    return () => {
      gone = true;
    };
  }, []);
  const lay = size && layoutOf(size.w, size.h);
  return (
    <div className="fi-door" data-there={there ? '' : undefined}>
      <div ref={own} className="fi-door-street" style={lay ? { '--u': `${lay.u}px` } as CSSProperties : undefined}>
        {lay && <><i className="fi-street" data-on="" style={{ backgroundImage: `url(${picture(`street-${isPhone(size.w) ? 'phone' : 'desk'}0`)})` }} /><Crowd lay={{ ...lay, phone: isPhone(size.w) }} rate={0} /></>}
      </div>
    </div>
  );
};

/** Whoever leads a deck, in its row on the ledge. */
export const DeckBalloon = ({ deck }: { deck: Deck }) => {
  const [there, setThere] = useState(false);
  return <span className="fi-deck" data-there={there ? '' : undefined}><Fitted name={deck.art ?? 'balloon'} debt={1} onLoad={() => setThere(true)} /></span>;
};

/** The one who leads the deck that is chosen hangs over the street on his string, as in the match. A new one goes up there from his place in the row; who hung there is let go. */
export function Leads({ deck, yours }: { deck: Deck; yours: boolean }) {
  const name = deck.art ?? 'balloon', own = useRef<HTMLSpanElement>(null), was = useRef(name);
  useLayoutEffect(() => {
    const it = own.current!, before = was.current, side = yours ? -1 : 1;
    was.current = name;
    if (before === name) return;
    say('airl', { pan: 0.4 * side });
    const air = it.querySelector<HTMLElement>('.fi-up')!;
    if (still() || typeof air.animate !== 'function') return;
    const from = it.closest('.t-seat')?.querySelector('.t-seat-deck[aria-checked=true] img')?.getBoundingClientRect(), to = air.getBoundingClientRect();
    const start = from?.width ? { x: from.left + from.width / 2 - to.left - to.width / 2, y: from.top + from.height / 2 - to.top - to.height / 2, k: from.width / to.width } : { x: 0, y: to.height * 0.7, k: 0.4 };
    const at = (part: number, up = 0) => `${start.x * part}px ${start.y * part - up}px`;
    air.animate([
      { translate: at(1), scale: String(start.k), rotate: '0deg', easing: 'ease-out' }, { translate: at(1.03), scale: `${start.k * 1.2} ${start.k * 0.8}`, offset: 0.12, easing: 'cubic-bezier(.4,0,.3,1)' },
      { translate: at(0, 16), scale: '1.06 1.1', rotate: `${5 * side}deg`, offset: 0.62, easing: 'ease-in-out' }, { translate: at(0, -5), scale: '1.04 .96', rotate: `${-2 * side}deg`, offset: 0.82, easing: 'ease-in-out' }, { translate: '0 0', scale: '1', rotate: '0deg' },
    ], { duration: 760 });
    it.querySelector('.fi-string')!.animate([{ opacity: 0, scale: '1 .1' }, { opacity: 1, scale: '1 .5', offset: 0.35 }, { opacity: 1, scale: '1' }], { duration: 560, easing: 'ease-out' });
    const old = air.cloneNode(true) as HTMLElement;
    old.querySelector('img')!.src = sprite(before, 1).src;
    fly(it, old, [{ translate: '0 0', rotate: '0deg', opacity: 1, easing: 'cubic-bezier(.5,0,.8,.6)' }, { translate: `${90 * side}px ${-(to.bottom + 60)}px`, rotate: `${24 * side}deg`, opacity: 1 }], { duration: 900 });
  }, [name, yours]);
  return (
    <span ref={own} className="fi-leads" data-who={yours ? 'you' : 'foe'} data-turned={LOOKS_LEFT.test(name) === yours ? '' : undefined}>
      <i className="fi-string" /><span className="fi-up"><Fitted name={name} debt={1} /></span>
    </span>
  );
}

export const BorrowScreen = () => (
  <div className="fi-screen" style={{ backgroundImage: `url(${picture('street-desk0')})` }}>
    {[0, 1, 3].map((debt) => (
      <div key={debt} className="fi-stage" data-debt={debt}>
        <Fitted name="charging-bull" debt={debt} />
        <span className="fi-row">
          <span className="fi-pin"><Fitted name="pin" /><b>{5 + debt}</b></span>
          <span className="fi-credit">{[0, 1, 2].map((i) => <Slip key={i} open={i >= debt} />)}</span>
          <span className="fi-patch"><b>5</b></span>
        </span>
        {debt > 0 && <span className="fi-stage-cash"><Coin>+{debt}</Coin></span>}
      </div>
    ))}
  </div>
);

export const BillScreen = () => (
  <div className="fi-screen fi-days" style={{ backgroundImage: `url(${picture('street-desk2')})` }}>
    {[0, 1, 2, 3].map((rate) => (
      <div key={rate} className="fi-flag" data-today={rate === 1 ? '' : undefined}>
        <span className="fi-flag-cloth"><Weather rate={rate} /><b>{rate}</b></span>
        <span className="fi-flag-slips">{rate > 0 && <span className="fi-pays"><Slip>{minus(-3 * rate)}</Slip></span>}</span>
      </div>
    ))}
    <div className="fi-owing"><Fitted name="charging-bull" debt={3} /><span className="fi-credit"><Slip /><Slip /><Slip /></span></div>
  </div>
);
