// Sleep on It: a moon and a "×2" stand by the spend slots from the card's play, for a turn that ends with nothing spent
// makes the next count twice. The slots and the steps stay lit for a held card, and each that would take it wears the same
// sign struck out: that is what a card there costs. Next turn the sign stands there whole, and the symbols that count twice
// stand on the cards twice.

import { Sym } from "../shared/ui/Sym.tsx";

/** The sign itself; `lost`: struck out. */
export function TwiceSign(props: { readonly size: number; readonly lost?: boolean }) {
  const { size } = props;
  return (
    <span className="enc-twice" data-twice={props.lost === true ? "lost" : "on"} style={{ fontSize: size * 0.95 }}>
      <Sym name="moon" size={size} />
      ×2
    </span>
  );
}

/** On a slot or a step that takes the card in his hand: the sign struck out, over its corner. */
export function CostsTomorrow(props: { readonly u: number }) {
  return (
    <span className="enc-costs-twice" data-costs-twice="true" aria-hidden="true">
      <TwiceSign size={Math.max(12, 16 * props.u)} lost />
    </span>
  );
}
