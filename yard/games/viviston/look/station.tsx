// The station and its people: out of each of its collars comes a hand that holds a thing out, large, with its forearm from below (asked for so, 2026-12-23).
// All of it is laid out from the wrist of that hand, in the page's own pixels, y down, and as high as the page has room for.
import type { CSSProperties, ReactNode } from 'react';
import { useState } from 'react';
import type { CardOffer } from '../rules/types.ts';
import { painted, partPicture } from '../client/art.ts';
import { HANDS, handPicture, takenBy } from '../client/hold-hand.ts';
import { url } from './art.ts';
import { newBody } from './dress.ts';
import type { At } from './dock-lay.ts';
import { dotOf, drawnOf } from './dock-lay.ts';
import { itselfOf, partIn, pieceIn } from './parts.ts';
import { shotOf } from './people.ts';
import type { Stands } from './somebody.tsx';
import { OldBust, Painting, hangs } from './somebody.tsx';
import type { Skin } from './skins.tsx';
import { InSkin } from './skins.tsx';

const PALE = '#d3c6c8', LIT = '#f4e9e2', SHADE = '#8a7484', DEEP = '#2a1328';

/** One long pale spine, from one edge of the page to behind the last collar. */
export const Spine = () => <span className="lk-spine" aria-hidden="true"><i /></span>;
/** The collar a hand comes out of: a ring that lies on the station. What of it is behind the forearm, and what before it. */
export const Collar = ({ front }: { readonly front: boolean }) => (
  <svg className="lk-collar" data-front={front} viewBox="0 0 100 30" aria-hidden="true">
    {front ? <><path d="M5 9C5 15 25 19 50 19S95 15 95 9L100 22C100 27 78 30 50 30S0 27 0 22Z" fill={PALE} /><path d="M5 9C5 13 14 16 26 17.600L22 28.400C8 27 0 25 0 22Z" fill={LIT} /><path d="M95 9C95 13 86 16 74 17.600L78 28.400C92 27 100 25 100 22Z" fill={SHADE} /><path d="M5 9C5 15 25 19 50 19S95 15 95 9L95.800 11C94 17 74 21 50 21S6 17 4.200 11Z" fill={LIT} /></>
      : <><ellipse cx="50" cy="9" rx="45" ry="9" fill={SHADE} /><ellipse cx="50" cy="9.600" rx="40" ry="6.800" fill={DEEP} /></>}
  </svg>
);
/** For a picture that has a ground of its own: what is bluer than it is red is ground, and is not there. */
export const Knife = () => <svg className="lk-unseen" aria-hidden="true"><filter id="lk-knife" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  9 0 -5 0 -1.1" /></filter></svg>;

/** Where a thing hangs when it is carried away: its place and its size from the wrist, and the point of it that hangs, from its own corner. */
type Lies = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly ox: number; readonly oy: number };
/** `pinch`: where something is laid into this hand. */
const Held = ({ pinch, children }: { readonly pinch: readonly [number, number]; readonly children: ReactNode }) => <span className="lk-held" data-pinch={pinch.map(Math.round).join()}>{children}</span>;
const Thing = ({ lies, look, children }: { readonly lies: Lies; readonly look?: CSSProperties; readonly children: ReactNode }) => <span className="lk-thing" data-lies={[lies.x, lies.y, lies.w, lies.h, lies.ox, lies.oy].map(Math.round).join()} style={{ left: lies.x, top: lies.y, width: lies.w, height: lies.h, ...look }}>{children}</span>;

/** The hand of the station leans a little, so that what it holds is over its wrist. For a page `high` it is so large, and its wrist is so far over the collar. */
const LEANS = (-22 * Math.PI) / 180, large = (high: number): number => dotOf(244, high), lifted = (high: number): number => 0.1 * high;
const UP = HANDS.up;
const pinched = (high: number): readonly [number, number] => { const x = (UP.pinch.x - UP.wrist.x) * large(high), y = (UP.pinch.y - UP.wrist.y) * large(high), c = Math.cos(LEANS), s = Math.sin(LEANS); return [x * c - y * s, x * s + y * c - lifted(high)]; };
/** How high it is drawn, and whose hand it is. */
type Of = { readonly high: number; readonly skin: Skin };
const Fingers = ({ high, skin, front }: Of & { readonly front: boolean }) => <InSkin src={handPicture('up', front)} skin={skin} style={{ left: -UP.wrist.x, top: -UP.wrist.y, width: UP.w, height: UP.h, transformOrigin: `${UP.wrist.x}px ${UP.wrist.y}px`, transform: `translateY(${-lifted(high)}px) rotate(${LEANS}rad) scale(${large(high)})` }} />;
/** A thing of its own between the thumb and the fingers of a hand. */
function Holds({ high, skin, id, src, round = false }: Of & { readonly id: string; readonly src: string; /** It has a ground of its own, that is taken away. */ readonly round?: boolean }) {
  const [im, setIm] = useState<HTMLImageElement | null>(null), at = pinched(high), wide = im === null ? 1 : im.naturalWidth / Math.max(1, im.naturalHeight), h = Math.min(0.62 * high, (0.72 * high) / wide), w = h * wide, [edge, ty] = im === null ? [0.2, 0.64] : takenBy(id, im, false), /* it lies before the fingers, and only the thumb before it */ tx = Math.max(0.52, edge);
  return <Held pinch={at}><Fingers high={high} skin={skin} front={false} /><Thing lies={{ x: at[0] - tx * w, y: at[1] - ty * h, w, h, ox: w / 2, oy: 0 }} look={{ opacity: im === null ? 0 : 1 }}><img src={src} data-round={round} alt="" draggable={false} onLoad={(e) => setIm(e.currentTarget)} /></Thing><Fingers high={high} skin={skin} front /></Held>;
}
/** What of a forearm is drawn longer, in dots of its picture; and over how far a thing goes out into the dark, for the height of the row, where the next one begins (asked for so, 2026-12-24). */
const LONGER = 36, INTO = 0.14;
/** A part that is held out: painted hand and all, or its own picture in a hand. `place`: how much smaller it is there, and how far its thing is seen. */
export function PartHeld({ card, high, skin, place: { less, ends } }: Of & { readonly card: CardOffer; readonly place: At }) {
  const own = partIn(card.id); if (own === null) { const by = pictureOf(card); return by === null ? <Held pinch={pinched(high)}><Fingers high={high} skin={skin} front={false} /></Held> : <Holds high={high} skin={skin} id={card.id} {...by} />; }
  const { hand, src } = own, { dot, foot, longer } = drawnOf(hand, itselfOf(card.id) ?? [hand.wrist.x, hand.w - hand.wrist.x, hand.wrist.y], high), s = less * dot, more = less * longer, reach = 176 * s, up = -foot * s - more;
  const into = INTO * high;
  // Where the thing is cut: into the dark, and not at all where it ends before that. Over the row is the bar.
  const [from, to] = [hand.wrist.x * s - ends.left, hand.wrist.x * s + ends.right], roof = -up - high - 4, dark = [...(from > 1 ? [`transparent ${from}px, #000 ${from + into}px`] : ['#000 0']), ...(to < hand.w * s - 1 ? [`#000 ${to - into}px, transparent ${to}px`] : [])].join(', '), masks = [...(dark === '#000 0' ? [] : [`linear-gradient(90deg, ${dark})`]), ...(roof > 1 ? [`linear-gradient(180deg, transparent ${roof}px, #000 ${roof + into}px)`] : [])], mask: CSSProperties = masks.length === 0 ? {} : { maskImage: masks.join(', '), maskComposite: 'intersect' };
  const cut = (top: number, bottom: number): string => `inset(${top}px 0 ${hand.h * s - bottom}px 0)`, end = foot * s + 3, arm = more < 1 ? null : { from: (foot - LONGER) * s, by: (end - (foot - LONGER) * s + more) / (end - (foot - LONGER) * s) };
  return (
    <Held pinch={pinched(high)}>
      <Thing lies={{ x: -hand.wrist.x * s, y: up, w: hand.w * s, h: hand.h * s, ox: hand.pinch.x * s, oy: Math.max(0, (hand.pinch.y - 130) * s) }} look={{ '--round': `radial-gradient(circle at ${hand.pinch.x * s}px ${hand.pinch.y * s}px, #000 ${reach * 0.9}px, transparent ${reach}px)` } as CSSProperties}><InSkin src={src} skin={skin} style={{ clipPath: cut(0, arm === null ? end : arm.from + 1), ...mask }} />{arm !== null && <InSkin src={src} skin={skin} style={{ clipPath: cut(arm.from, end), transformOrigin: `0 ${arm.from}px`, transform: `scaleY(${arm.by})`, ...mask }} />}</Thing>
      <span className="lk-empty"><Fingers high={high} skin={skin} front={false} /></span>
    </Held>
  );
}
/** A part by itself: cut free, or its piece from her strip, for three that are offered side by side never look alike (asked for so, 2026-12-23), or its old picture, whose ground is taken away. */
export function pictureOf(card: Pick<CardOffer, 'id' | 'way'>): { readonly src: string; readonly round: boolean } | null { const cut = painted(`find/${card.id}`) ?? pieceIn(card.id), old = partPicture(card); return cut !== null ? { src: cut, round: false } : old === null ? null : { src: old.url, round: old.shows }; }

/** Somebody at the station, as their painting wants it: `x` from where the wrist of a hand would be. */
export function Comes({ id, high, stands: { pic, cut }, x }: { readonly id: string; readonly high: number; readonly stands: Stands; readonly x: number }) {
  const shot = shotOf(id);
  // Her hand takes them by the head, or whoever hangs by the hands.
  return (
    <Held pinch={[x + pic.x + pic.w / 2, -0.24 * high]}>
      <Thing lies={{ x: x + pic.x, y: -pic.up - pic.h, w: pic.w, h: pic.h, ox: pic.w / 2, oy: shot !== null && hangs(shot) ? 0.86 * pic.h : shot !== null ? /* below the bar, however high they go */ pic.h + pic.up - 0.86 * high : 0.06 * pic.h }} look={{ /* from its upper edge to the ground */ '--foot': `${pic.h + pic.up}px`, '--cut': `${cut}px` } as CSSProperties}>{shot === null ? <OldBust id={id} w={pic.w} h={pic.h} /> : <Painting id={id} shot={shot} />}</Thing>
    </Held>
  );
}
/** In ink four people work at a dock, each of a trade of their own (`body/trades.py`), and each holds out what is theirs to give (asked for so, 2026-12-26): in dots of the picture, with the wrist in the middle column. The nurse's bag is a piece of its own, for that is carried off. */
const TRADES = { fitter: { w: 134, h: 466, x: 59 }, nurse: { w: 153, h: 454, x: 47 }, keeper: { w: 159, h: 336, x: 54 }, docker: { w: 190, h: 436, x: 78 } } as const, BAG = { w: 113, h: 230, x: 40 } as const, DOTS = 505;
export type Trade = keyof typeof TRADES;
/** How far one goes to both sides of the wrist, for the height of the row. */
export const tradeOut = (trade: Trade): readonly [left: number, right: number] => { const { w, x } = TRADES[trade]; return [x / DOTS, (w - x) / DOTS]; };
function Hand({ trade, high, children }: { readonly trade: Trade; readonly high: number; readonly children?: (s: number) => ReactNode }) {
  const { w, h, x } = TRADES[trade], s = high / DOTS; return <Held pinch={[(w / 2 - x) * s, -0.75 * h * s]}>{children?.(s)}<img src={url(`trade-${trade}`)} alt="" draggable={false} style={{ left: -x * s, top: -h * s, width: w * s, height: h * s }} /></Held>;
}
/** Blood, as the fight counts it, a large drop. */
export function Drop({ high, skin }: Of) {
  if (newBody) return <Hand trade="nurse" high={high}>{(s) => { const { h, x } = TRADES.nurse, lies = { x: (BAG.x - x) * s, y: -h * s, w: BAG.w * s, h: BAG.h * s, ox: (BAG.w / 2) * s, oy: 0 }; return <Thing lies={lies}><img src={url('trade-blood')} alt="" draggable={false} /></Thing>; }}</Hand>;
  const at = pinched(high), h = 0.48 * high, w = h / 1.3;
  return (
    <Held pinch={at}><Fingers high={high} skin={skin} front={false} />
      <Thing lies={{ x: at[0] - 0.42 * w, y: at[1] - 0.66 * h, w, h, ox: w / 2, oy: 0 }}>
        <svg viewBox="0 0 100 130" aria-hidden="true">
          <path d="M50 4C66 32 90 56 90 84A40 40 0 0 1 10 84C10 56 34 32 50 4Z" fill="#a8122e" /><path d="M50 4C66 32 90 56 90 84A40 40 0 0 1 50 124C70 112 76 92 72 72C68 50 56 30 50 4Z" fill="#74102c" />
          <path d="M50 4C48 34 24 58 22 84C21 96 25 104 30 110C18 103 10 95 10 84C10 56 34 32 50 4Z" fill="#d8344a" /><path d="M29 74C31 64 37 55 42 49C40 60 36 70 34 82C32 84 28 80 29 74Z" fill="#f58e8c" />
        </svg>
      </Thing><Fingers high={high} skin={skin} front />
    </Held>
  );
}
/** `hand-open`, its forearm from below: its size, its wrist, and how far its palm is from that. */
const OPEN = { w: 700, h: 520, wrist: { x: 78, y: 256 }, palm: 200 };
const Open = ({ high, skin, size, lean = 0, other = false, ghost = false }: Of & { readonly size: number; readonly lean?: number; readonly other?: boolean; readonly ghost?: boolean }) => <InSkin src={url('hand-open')} skin={skin} data-ghost={ghost} style={{ left: -OPEN.wrist.x, top: -OPEN.wrist.y, width: OPEN.w, height: OPEN.h, transformOrigin: `${OPEN.wrist.x}px ${OPEN.wrist.y}px`, transform: `translateY(${-0.1 * high}px) rotate(${lean - 90}deg) scale(${(size * high) / 600}, ${((other ? -size : size) * high) / 600})` }} />;
/** A hand, and the larger one it becomes. */
export const Grows = ({ high, skin }: Of) => newBody ? <Hand trade="fitter" high={high} /> : <Held pinch={[0, -0.42 * high]}><Open high={high} skin={skin} size={0.96} ghost /><Open high={high} skin={skin} size={0.64} /></Held>;
/** Whose it is: at one dock a docker's, at the next a storekeeper's. */
export const askedBy = (skin: Skin): Trade => (['deep', 'brown', 'umber', 'olive'].includes(skin) ? 'docker' : 'keeper');
/** An empty hand that is held out for what may stay here. */
export const Asks = ({ high, skin }: Of) => newBody ? <Hand trade={askedBy(skin)} high={high} /> : <Held pinch={[-0.09 * high, -0.34 * high]}><Open high={high} skin={skin} size={0.67} lean={-20} other /></Held>;
