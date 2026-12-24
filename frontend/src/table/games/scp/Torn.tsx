/** What the card behind the great curtain burns of your hand (2026-12-24: two of six cards were gone, and only the history said how). The hand
 *  as it was comes up where it always lies; out of it they are pulled to whoever burns them, with the sign of it on them, and are ash when they are there. */
import type { CSSProperties } from 'react';
import { Face } from './Face';
import { Sign } from './marks';
import { rowOf, type Site } from './plan';
import { Fire } from './Reveal';
import { TORN_MS } from './tempo';
import type { Card } from './types';

export function Torn({ hand, burned, s, k, find }: { hand: string[]; burned: string[]; s: Site; k: number; find: (id: string) => Card | undefined }) {
  const [left, top, wide] = rowOf(s, true).hand, card = (s.phone ? 84 : 154) * s.u, n = hand.length, fan = Math.min(s.phone ? 4 : 7, n * 3.2); // as `Hand` lays them
  const step = n > 1 ? Math.min(card * 0.93, (wide - card - 2 * card * 1.4 * Math.sin((fan / 2) * (Math.PI / 180))) / (n - 1)) : 0;
  const to = { x: s.w / 2 - (s.x + left + wide / 2), y: s.h * 0.4 - (s.y + top + card * 0.7) }; // the middle of the picture, from the middle of the hand
  return (
    <div className="scp-torn" style={{ left: s.x + left, top: s.y + top, width: wide, '--w': `${card}px`, '--torn': `${Math.round(TORN_MS * k)}ms` } as CSSProperties} aria-hidden>
      {hand.map((id, i) => {
        const off = i - (n - 1) / 2, turn = n > 1 ? (off / (n - 1)) * fan : 0, nth = burned.indexOf(id), aside = nth - (burned.length - 1) / 2;
        return (
          <span key={id} data-burns={nth < 0 ? undefined : ''} style={{
            '--at': `translate(${off * step}px, ${Math.abs(turn) ** 1.6 * 0.42}px) rotate(${turn}deg)`, '--up': `translate(${off * step}px, ${-0.34 * card}px) rotate(${turn}deg) scale(1.12)`,
            '--to': `translate(${to.x + aside * card * 0.5}px, ${to.y + Math.abs(aside) * card * 0.12}px) rotate(${aside * 14}deg) scale(.62)`, '--i': Math.max(0, nth), zIndex: nth < 0 ? i : 20 + i,
          } as CSSProperties}>
            <Face id={id} card={find(id)} size="hand" />
            {nth >= 0 && <><Fire /><b><Sign is="burn" /></b></>}
          </span>
        );
      })}
    </div>
  );
}
