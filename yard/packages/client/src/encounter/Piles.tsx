// The piles (SPEC §4.2): DRAW n UNSEEN, DISCARD n, and EXHAUSTED n when there
// is one. Each opens its drawer; the draw pile never shows its order.

import { useStore } from "../shared/app/context.tsx";
import type { EncounterModel } from "./model.ts";

export function Piles(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const pv = props.m.pv;
  return (
    <div data-region="piles" className="col" style={{ gap: 2 }}>
      <button type="button" data-pile="draw" onClick={() => store.openDrawer("draw")}>
        DRAW {pv.unseen.length} UNSEEN
      </button>
      <button type="button" data-pile="discard" onClick={() => store.openDrawer("discard")}>
        DISCARD {pv.discard.length}
      </button>
      {pv.exhausted.length > 0 && (
        <button type="button" data-pile="exhausted" onClick={() => store.openDrawer("exhausted")}>
          EXHAUSTED {pv.exhausted.length}
        </button>
      )}
    </div>
  );
}
