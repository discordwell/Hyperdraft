// The piles (SPEC §4.2): DRAW n UNSEEN, DISCARD n, and EXHAUSTED n when there
// is one. Each opens its drawer; the draw pile never shows its order. Effects
// fly to and from these buttons by their data-pile.

import { useStore } from "../shared/app/context.tsx";
import type { EncounterModel } from "./model.ts";

export function Piles(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const pv = props.m.pv;
  const style = { minHeight: 28, height: 28, padding: "0 8px", fontSize: "var(--fs-md)", display: "flex", justifyContent: "space-between", alignItems: "center" } as const;
  return (
    <div data-region="piles" className="col" style={{ gap: 4, flex: "none" }}>
      <button type="button" data-pile="draw" onClick={() => store.openDrawer("draw")} style={style} aria-label={`Draw pile: ${pv.unseen.length} unseen cards, order unknown. Key D.`}>
        <span>DRAW {pv.unseen.length} UNSEEN</span>
        <span className="small">D</span>
      </button>
      <button type="button" data-pile="discard" onClick={() => store.openDrawer("discard")} style={style} aria-label={`Discard pile: ${pv.discard.length} cards. Key X.`}>
        <span>DISCARD {pv.discard.length}</span>
        <span className="small">X</span>
      </button>
      {pv.exhausted.length > 0 && (
        <button type="button" data-pile="exhausted" onClick={() => store.openDrawer("exhausted")} style={style}>
          <span>EXHAUSTED {pv.exhausted.length}</span>
        </button>
      )}
    </div>
  );
}
