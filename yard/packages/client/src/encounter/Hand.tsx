// The hand row (SPEC §5.5): core order minus staged cards, up to 5 side by
// side, overlapping from 6 so 10 fit.

import { useStore } from "../shared/app/context.tsx";
import type { EncounterModel } from "./model.ts";
import { HandCard } from "./HandCard.tsx";
import { at } from "./place.ts";

export function Hand(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const spendable = store.spendable();
  return (
    <>
      <div data-region="hand" style={at(props.m.layout.hand, { pointerEvents: "none" })} />
      {props.m.hand.map((h, i) => (
        <HandCard key={h.uid} m={props.m} uid={h.uid} paired={h.paired} index={i} spendable={spendable.has(h.uid)} />
      ))}
    </>
  );
}
