/** The packet a pack comes in: its top is torn off, and the cards are out. */
import type { ReactNode } from 'react';
import { Booster } from './car';
import './wrap.css';

/** `nth`: the first, second or third pack of a draft. The top is there twice: what is torn off as far as `--torn` says, and what still holds.
 *  `top`: the face of the card that lies uppermost in it. It stands there from the first, and the packet is pulled off it. */
export const Wrap = ({ nth, top }: { nth: 1 | 2 | 3; top?: ReactNode }) => (
  <>
    {top && <span className="dr-wrap-cards" aria-hidden><i /><i />{top}</span>}
    <span className="dr-wrap-body"><Booster nth={nth} /></span><span className="dr-wrap-top" data-holds=""><Booster nth={nth} /></span>
    <span className="dr-wrap-top"><Booster nth={nth} /></span><i className="dr-wrap-shine" />
  </>
);
