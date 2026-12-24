// The reference panel (SPEC §6.11): opened by right-click or a long press.
// Nothing in it is needed for this turn.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import { useStore } from "../app/context.tsx";
import { PHONE, useForm } from "../layout/phone.ts";
import { openWiki } from "../wiki/store.ts";

/**
 * On a phone the panel is short (120 to 150 px under the plates' strip), so what runs past its foot shows it does: a
 * shade at the foot while there is more below and at the top while there is more above, drawn by the panel's own
 * background as it scrolls (no script). Regression (unit hermark-phone, verify r2): its WIKI and its lower moves stood
 * below the fold with nothing to say so.
 */
const MORE_SHADE: CSSProperties = {
  background:
    "linear-gradient(var(--paper) 30%, transparent) center top / 100% 32px no-repeat local, linear-gradient(transparent, var(--paper) 70%) center bottom / 100% 32px no-repeat local, radial-gradient(farthest-side at 50% 0, var(--shadow), transparent) center top / 100% 12px no-repeat scroll, radial-gradient(farthest-side at 50% 100%, var(--shadow), transparent) center bottom / 100% 12px no-repeat scroll, var(--paper)",
};

export function Inspect(props: { readonly title: string; readonly children: ReactNode; readonly page: string; readonly place?: CSSProperties | undefined }) {
  const store = useStore();
  // On a phone the way to the wiki is a tap's size (DESIGN 1.1 sizes; verify r1: 34 by 20), and it stands in the head
  // beside the close mark, in sight when the panel opens, not under its fold (verify r2).
  const phone = useForm() === "phone";
  // A tap on another foe while the panel is open reads that foe in the same panel: on a phone it opens at its head, its
  // WIKI in sight, not scrolled as far as the last one was (unit hermark-phone, mend r2).
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (phone && box.current !== null) box.current.scrollTop = 0;
  }, [phone, props.title]);
  const wiki = (
    <button type="button" data-inspect-wiki={props.page} onClick={() => openWiki(props.page)} style={phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap, marginLeft: "auto", flexShrink: 0 } : { marginTop: 8, minHeight: 28, padding: "0 8px", fontSize: "var(--fs-md)" }}>
      WIKI
    </button>
  );
  return (
    <div ref={box} role="dialog" aria-label={props.title} data-region="inspect" className="paper" style={{ position: "absolute", top: 60, right: 24, width: 360, maxHeight: 480, overflowY: "auto", zIndex: "var(--z-inspect)", padding: 12, border: "var(--stroke) solid var(--ink)", ...(phone ? MORE_SHADE : {}), ...props.place }}>
      {/* On a phone the head stays at the panel's top while the rest scrolls under it, so its close mark and WIKI are
          always a tap away (the panel's padding is 12). */}
      <div className="row" style={{ justifyContent: "space-between", ...(phone ? { flexWrap: "nowrap", gap: 8, position: "sticky", top: -12, margin: "-12px -12px 0", padding: "12px 12px 4px", background: "var(--paper)", zIndex: 1 } : {}) }}>
        <h3 style={phone ? { minWidth: "min-content" } : undefined}>{props.title}</h3>
        {phone && wiki}
        <button type="button" onClick={() => store.inspect(null)} aria-label="Close">
          ✕
        </button>
      </div>
      {props.children}
      {!phone && wiki}
    </div>
  );
}
