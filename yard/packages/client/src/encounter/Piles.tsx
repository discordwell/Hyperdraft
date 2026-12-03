// The piles (SPEC §4.2): DRAW n UNSEEN, DISCARD n, and EXHAUSTED n when there
// is one. Each opens its drawer; the draw pile never shows its order. Effects
// fly to and from these buttons by their data-pile.

import { useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin.ts";
import type { EncounterModel } from "./model.ts";

/** Skin B's piles show a small stack of card backs, as B3's screens draw the draw and discard piles. */
function Stack() {
  if (skin.parts.cardFrame !== "bar") return null;
  return (
    <svg width={22} height={22} viewBox="0 0 22 22" aria-hidden="true" style={{ flex: "none", marginRight: 6 }}>
      {[4, 2, 0].map((o) => (
        <g key={o} transform={`translate(${o + 3} ${4 - o})`}>
          <rect x={0.75} y={0.75} width={12} height={16} rx={2} style={{ fill: "var(--back)", stroke: "var(--paper)", strokeWidth: 1.5 }} />
          {o === 0 && <path d="M6.75 5L9.25 8.75L6.75 12.5L4.25 8.75Z" style={{ fill: "var(--on-back)" }} />}
        </g>
      ))}
    </svg>
  );
}

export function Piles(props: { readonly m: EncounterModel; readonly narrow?: boolean }) {
  const store = useStore();
  const pv = props.m.pv;
  // At 1024 and 1280 three piles, the window's front row and the burst share 194 px, so the buttons are 26 px there.
  const h = props.narrow === true ? 26 : 28;
  const style = { minHeight: h, height: h, padding: "0 8px", fontSize: "var(--fs-md)", display: "flex", justifyContent: "space-between", alignItems: "center" } as const;
  return (
    <div data-region="piles" className="col" style={{ gap: props.narrow === true ? 3 : 4, flex: "none" }}>
      <button type="button" data-pile="draw" onClick={() => store.openDrawer("draw")} style={style} aria-label={`Draw pile: ${pv.unseen.length} unseen cards, order unknown. Key D.`}>
        <span style={{ display: "inline-flex", alignItems: "center" }}>
          <Stack />
          DRAW {pv.unseen.length} UNSEEN
        </span>
        <span className="small">D</span>
      </button>
      <button type="button" data-pile="discard" onClick={() => store.openDrawer("discard")} style={style} aria-label={`Discard pile: ${pv.discard.length} cards. Key X.`}>
        <span style={{ display: "inline-flex", alignItems: "center" }}>
          <Stack />
          DISCARD {pv.discard.length}
        </span>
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
