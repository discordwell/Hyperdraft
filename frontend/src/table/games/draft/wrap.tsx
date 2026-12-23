/** The packet a pack comes in: its top is torn off, and the cards are out. */
import { Booster } from './car';
import './wrap.css';

/** `nth`: the first, second or third pack of a draft. The top is there twice: what is torn off as far as `--torn` says, and what still holds. */
export const Wrap = ({ nth }: { nth: 1 | 2 | 3 }) => (
  <>
    <span className="dr-wrap-body"><Booster nth={nth} /></span><span className="dr-wrap-top" data-holds=""><Booster nth={nth} /></span>
    <span className="dr-wrap-top"><Booster nth={nth} /></span><i className="dr-wrap-shine" />
  </>
);
