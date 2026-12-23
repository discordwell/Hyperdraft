// The station and what hangs in it, in clean planes with the light from the upper left. Until its painting is there it is a stand-in: a pale spine, its necks and its open collars.
import type { ReactNode } from 'react';
import type { CardOffer } from '../rules/types.ts';
import { painted, partPicture } from '../client/art.ts';
import { HEADS } from '../client/heads.ts';
import { has, url } from './art.ts';

/** Where a thing hangs in the square of its collar, in parts of that; and half the opening of the collar. */
export const HANGS = { top: 0.11, side: 0.09, foot: 0.15 } as const;
export const RING = 0.4;

const PALE = '#d3c6c8', LIT = '#f4e9e2', SHADE = '#8a7484', DEEP = '#4b3448';

/** One long pale spine behind all of the collars of a row, from one edge of the page to the other. */
export const Spine = () => <span className="lk-spine" aria-hidden="true"><i /></span>;

/** A place on a circle of this size, clockwise from the top in degrees. */
const on = (r: number, deg: number): string => { const a = ((deg - 90) * Math.PI) / 180; return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`; };
/** A piece of a ring between two radii, from one angle to another. */
const piece = (r0: number, r1: number, from: number, to: number): string => { const far = to - from > 180 ? 1 : 0; return `M${on(r1, from)}A${r1} ${r1} 0 ${far} 1 ${on(r1, to)}L${on(r0, to)}A${r0} ${r0} 0 ${far} 0 ${on(r0, from)}Z`; };
/** An open collar: a round one with its jaws apart at the foot, where a container is laid in. */
export const Collar = () => (
  <svg className="lk-ring" viewBox="0 0 200 200" aria-hidden="true">
    <path className="lk-hollow" d="M100 14A86 86 0 1 1 100 186A86 86 0 1 1 100 14Z" />
    <path d={piece(80, 97, -146, 146)} fill={PALE} />
    <path d={piece(80, 97, 62, 146)} fill={SHADE} />
    <path d={piece(91, 97, -128, 40)} fill={LIT} />
    <path d={piece(80, 84.5, -146, 146)} fill={DEEP} />
    <path d="M78 -6H122V12H78Z" fill={PALE} /><path d="M78 -6H100V12H78Z" fill={LIT} />
  </svg>
);

/** A part as it is painted. The pictures of before have a ground of their own: it is taken out of them by its colour. */
export const CutOut = ({ card, children }: { readonly card: CardOffer; readonly children: ReactNode }) => <span className="lk-cut" data-ground={partPicture(card)?.shows === true}>{children}</span>;
/** For `CutOut`: what is bluer than it is red is ground, and is not there. */
export const Knife = () => <svg className="lk-unseen" aria-hidden="true"><filter id="lk-knife" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  9 0 -5 0 -1.1" /></filter></svg>;

/** Somebody's head and shoulders, or, until they are painted anew, those out of the picture of all of them. */
export function Somebody({ id }: { readonly id: string }) {
  const own = `face-${id}`;
  if (has(own)) return <span className="lk-face"><img className="lk-own" src={url(own)} alt="" draggable={false} /></span>;
  const whole = painted(`whole/${id}`), head = HEADS[id];
  if (whole === null || head === undefined) return <span className="lk-face" />;
  const [x, y, wide] = head, w = 1 / (wide * 1.65);
  return <span className="lk-face"><img src={whole} alt="" draggable={false} style={{ width: `${w * 100}%`, left: `${50 - x * w * 100}%`, top: `${40 - y * w * 100}%` }} /></span>;
}
/** Blood, as the fight counts it: one large drop. */
export const Blood = () => (
  <svg className="lk-blood" viewBox="0 0 100 130" aria-hidden="true">
    <path d="M50 4C66 32 90 56 90 84A40 40 0 0 1 10 84C10 56 34 32 50 4Z" fill="#a8122e" />
    <path d="M50 4C66 32 90 56 90 84A40 40 0 0 1 50 124C70 112 76 92 72 72C68 50 56 30 50 4Z" fill="#74102c" />
    <path d="M50 4C48 34 24 58 22 84C21 96 25 104 30 110C18 103 10 95 10 84C10 56 34 32 50 4Z" fill="#d8344a" />
    <path d="M29 74C31 64 37 55 42 49C40 60 36 70 34 82C32 84 28 80 29 74Z" fill="#f58e8c" />
  </svg>
);
const hand = (className: string): ReactNode => <img className={className} src={url('hand-open')} alt="" draggable={false} />;
/** A hand, and the larger one it becomes. */
export const Growing = () => <span className="lk-hands" data-of="grows">{hand('lk-then')}{hand('lk-now')}</span>;
/** A hand that is on its way out of here. */
export const Leaving = () => <span className="lk-hands" data-of="goes">{hand('lk-now')}</span>;
