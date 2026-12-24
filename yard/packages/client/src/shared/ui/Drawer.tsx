// A drawer over the right of the screen (SPEC §7.10): it keeps the screen
// behind it, traps focus while open and returns it to its opener. Esc closes it.

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useStore } from "../app/context.tsx";
import { useFrameNow } from "../layout/phone.ts";
import { spare } from "../layout/screens.ts";

export function Drawer(props: { readonly title: string; readonly kind: string; readonly children: ReactNode }) {
  const store = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const frame = useFrameNow();
  // Past 1440 a drawer takes most of what the page gained, up to four cards in a row.
  const more = frame === null ? 0 : Math.min(160, spare(frame) * 0.7);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => opener?.focus?.();
  }, []);
  // Its title and ✕ stay at its top while its body scrolls, and a press anywhere outside it closes it: the words build's
  // screen look (2026-12-09) found the log opened at its bottom with its only ✕ 3,584 px up its own scroll, over the
  // run bar's buttons and END TURN, and a mouse player shut in (only Esc got out).
  return (
    <>
      <div data-drawer-outside="true" aria-hidden="true" onPointerDown={() => store.openDrawer(null)} style={{ position: "absolute", inset: 0, zIndex: "var(--z-dialog)" }} />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-label={props.title}
        data-region={`drawer-${props.kind}`}
        className="ink"
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: `calc(min(384px, 34vw) + ${more}px)`, zIndex: "var(--z-dialog)", borderLeft: "var(--stroke) solid var(--paper)", display: "flex", flexDirection: "column" }}
      >
        <div className="row" style={{ justifyContent: "space-between", alignItems: "center", padding: 12, paddingBottom: 6, flex: "none" }}>
          <h2>{props.title}</h2>
          <button type="button" onClick={() => store.openDrawer(null)} aria-label="Close">
            ✕
          </button>
        </div>
        <div data-drawer-body="true" style={{ overflowY: "auto", padding: 12, paddingTop: 0, flex: "1 1 auto", minHeight: 0 }}>
          {props.children}
        </div>
      </div>
    </>
  );
}
