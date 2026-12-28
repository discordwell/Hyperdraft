import { useSyncExternalStore } from "react";
import { refusals } from "./refused.ts";

/** The most room the words take. */
const WIDE = 340;
/** The least room over them, so that a refusal at the page's top edge stands whole. */
const TOP = 34;

/**
 * Why a press was refused, over the point it was made at (ui/refused.ts), and where UNDO's next press leads: in the skin's ink and paper, for a game to dress
 * by `[data-region="refused"] > span`. `w`: how wide the page's box is.
 */
export function RefusedLayer({ w }: { readonly w: number }) {
  const said = useSyncExternalStore(refusals.subscribe, refusals.get, refusals.get);
  if (said === null) return null;
  return (
    <div key={said.id} role="status" data-region="refused" style={{ position: "absolute", left: Math.max(4, Math.min(w - WIDE - 4, said.x - WIDE / 2)), top: Math.max(TOP, said.y), width: WIDE, transform: "translateY(-100%)", zIndex: "calc(var(--z-tip) + 1)", display: "grid", placeItems: "center", pointerEvents: "none" }}>
      <span style={{ padding: "4px 11px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--paper)", borderRadius: "var(--radius)", fontSize: 16, lineHeight: "22px", textAlign: "center", textWrap: "balance" }}>{said.why}</span>
    </div>
  );
}
