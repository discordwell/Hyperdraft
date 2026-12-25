// Sleep on It: a moon and a "×2" stand by the spend slots, dashed as all that waits for later is, from the moment the card
// is held out: a turn that ends with nothing spent makes the next count twice. The slots and the steps stay lit for a held
// card, and each that would take it wears the same sign struck out: that is what a card there costs. Next turn the moon is
// down: a spent card and "×2" stand there whole, and the symbols that count twice stand on the cards twice.

import { Sym } from "../shared/ui/Sym.tsx";

/** The sign itself; `lost`: struck out; `today`: it counts now. */
export function TwiceSign(props: { readonly size: number; readonly lost?: boolean; readonly today?: boolean; /** The moon alone. */ readonly bare?: boolean }) {
  const { size } = props;
  return (
    <span className="enc-twice" data-twice={props.lost === true ? "lost" : "on"} style={{ fontSize: size * 0.95 }}>
      <Sym name={props.today === true ? "spend" : "moon"} size={size} />
      {props.bare !== true && "×2"}
    </span>
  );
}

/**
 * On a slot or a step that takes the card in his hand: the sign struck out, over its corner. A step wears the moon alone,
 * halfway down its edge. Regression (the phone's pictures, 2026-12-24): in the corner it lay over the circles the card fills.
 */
export function CostsTomorrow(props: { readonly u: number; readonly step?: boolean }) {
  return (
    <span className="enc-costs-twice" data-costs-twice={props.step === true ? "step" : "slot"} aria-hidden="true">
      <TwiceSign size={Math.max(12, 16 * props.u)} lost bare={props.step === true} />
    </span>
  );
}
