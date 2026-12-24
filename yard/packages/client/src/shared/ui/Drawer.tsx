// A drawer over the right of the screen (SPEC §7.10): a sheet of paper laid over the page from its right side and drawn
// back to it. It keeps the screen behind it, traps focus while open and returns it to its opener. Esc closes it.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext, useEffect, useRef } from "react";
import { useStore } from "../app/context.tsx";
import { useFrameNow } from "../layout/phone.ts";
import { spare } from "../layout/screens.ts";
import { Beside } from "./Beside.tsx";
import { useCornerRoom } from "./Corner.tsx";

/** Whether a drawer is open, or lies there a moment longer: under the one that comes over it, or on its way back. */
export const DrawerIs = createContext<"open" | "under" | "going">("open");

/**
 * What every sheet laid over the page does, however it is drawn: it takes the focus as it opens and gives it back to its
 * opener, keeps the page behind it from the keys, and a press anywhere outside it closes it.
 */
export function Sheet(props: { readonly title: string; readonly kind: string; readonly className: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const store = useStore();
  const is = useContext(DrawerIs);
  const open = is === "open";
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => opener?.focus?.();
  }, [open]);
  return (
    <>
      {open && <Beside shut={() => store.openDrawer(null)} />}
      <div ref={ref} inert={!open} tabIndex={-1} role="dialog" aria-label={props.title} data-region={open ? `drawer-${props.kind}` : undefined} data-drawer={is} className={props.className} style={props.style}>
        {props.children}
      </div>
    </>
  );
}

/** A drawer of cards: room for three or four of them and the large one beside them, and the page behind it still in sight. */
const OF_CARDS = "min(1180px, 82%)";
/** The same on a phone, which has no room for a large one: three of them, whole and their words at a size to be read. Regression (played, 2026-12-24): two of a deck of thirty were in sight at once. */
const OF_CARDS_PHONE = "min(700px, 88%)";

/** What a drawer's title and its ✕ take beside the corner's signs, and with a way to the page behind it between them. */
const HEAD = { title: 190, behind: 270 } as const;

/** `wide`: a drawer of two pages; `cards`: of cards, whose list scrolls by itself (run/CardRoom.tsx). `behind`: the way to the page behind it, beside its title. */
export function Drawer(props: { readonly title: string; readonly kind: string; readonly wide?: boolean; readonly cards?: boolean; readonly behind?: ReactNode; readonly children: ReactNode }) {
  const store = useStore();
  const frame = useFrameNow();
  const phone = frame?.form === "phone";
  const cards = props.cards === true && !phone;
  // Past 1440 a drawer takes most of what the page gained.
  const more = frame === null ? 0 : Math.min(160, spare(frame) * 0.7);
  // The corner's signs lie over its head (Corner.tsx), at its right; a phone's narrow one is as wide as its head needs.
  const corner = useCornerRoom();
  const signs = corner === null ? 12 : `calc(${corner} + 12px)`;
  const narrow = `calc(${props.wide === true ? "min(620px, 46vw)" : "min(384px, 34vw)"} + ${more}px)`;
  const width = cards ? OF_CARDS : props.cards === true ? OF_CARDS_PHONE : phone && corner !== null ? `max(${narrow}, calc(${corner} + ${props.behind ? HEAD.behind : HEAD.title}px))` : narrow;
  // Its title and ✕ stay at its top while its body scrolls, and a press anywhere outside it closes it: the words build's
  // screen look (2026-12-09) found the log opened at its bottom with its only ✕ 3,584 px up its own scroll, over the
  // run bar's buttons and END TURN, and a mouse player shut in (only Esc got out).
  return (
    <Sheet title={props.title} kind={props.kind} className="paper drawer" style={{ width }}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center", padding: phone ? "4px 12px" : 12, paddingRight: signs, paddingBottom: phone ? 4 : 6, flex: "none" }}>
        <h2>{props.title}</h2>
        <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
          {props.behind}
          <button type="button" onClick={() => store.openDrawer(null)} aria-label="Close">
            ✕
          </button>
        </div>
      </div>
      <div data-drawer-body="true" style={{ ...(cards ? { display: "flex" } : { overflowY: "auto" }), padding: 12, paddingTop: 0, flex: "1 1 auto", minHeight: 0 }}>
        {props.children}
      </div>
    </Sheet>
  );
}
