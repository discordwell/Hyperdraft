// The reference panel (SPEC §6.11): opened by right-click or a long press.
// Nothing in it is needed for this turn.

import type { CSSProperties, ReactNode } from "react";
import { useStore } from "../app/context.tsx";

export function Inspect(props: { readonly title: string; readonly children: ReactNode; readonly wiki?: string; readonly place?: CSSProperties | undefined }) {
  const store = useStore();
  return (
    <div role="dialog" aria-label={props.title} data-region="inspect" className="paper" style={{ position: "absolute", top: 60, right: 24, width: 360, maxHeight: 480, overflowY: "auto", zIndex: "var(--z-inspect)", padding: 12, border: "var(--stroke) solid var(--ink)", ...props.place }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3>{props.title}</h3>
        <button type="button" onClick={() => store.inspect(null)} aria-label="Close">
          ✕
        </button>
      </div>
      {props.children}
      {props.wiki !== undefined && (
        <a href={props.wiki} target="_blank" rel="noreferrer">
          WIKI
        </a>
      )}
    </div>
  );
}
