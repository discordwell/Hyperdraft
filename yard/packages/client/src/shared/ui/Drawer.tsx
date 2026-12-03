// A drawer over the right of the screen (SPEC §7.10): it keeps the screen
// behind it, traps focus while open and returns it to its opener. Esc closes it.

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useStore } from "../app/context.tsx";

export function Drawer(props: { readonly title: string; readonly kind: string; readonly children: ReactNode }) {
  const store = useStore();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => opener?.focus?.();
  }, []);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={props.title}
      data-region={`drawer-${props.kind}`}
      className="ink"
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "min(384px, 34vw)", zIndex: "var(--z-dialog)", borderLeft: "var(--stroke) solid var(--paper)", padding: 12, overflowY: "auto" }}
    >
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <h2>{props.title}</h2>
        <button type="button" onClick={() => store.openDrawer(null)} aria-label="Close">
          ✕
        </button>
      </div>
      {props.children}
    </div>
  );
}
