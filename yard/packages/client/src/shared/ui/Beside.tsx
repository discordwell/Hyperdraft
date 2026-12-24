// The page beside what lies open over it: a drawer, the map, the menu's pad, the wiki, the way back, a card taken up large. A
// press there puts away what is open and does nothing else, whatever lies under it.
//
// It goes with the press's own click, never as the finger comes down. Regression (played on a phone, 2026-12-24): a sheet
// went away under the finger, and its click then fell on the page: a press beside the map played the card he had raised,
// opened a ware of the shop and lifted a card in Study. Whatever lies over a page stands on this, so none can do it again.

import type { CSSProperties } from "react";
import { useRef } from "react";
import { OVER_WINDOW } from "../layout/screens.ts";
import { closes } from "./click.ts";

export function Beside(props: { readonly shut: () => void; readonly className?: string; readonly style?: CSSProperties }) {
  // The hold that opened what lies there may end over this: only a press that began here shuts it.
  const began = useRef(false);
  const shuts = closes(props.shut);
  return (
    <div
      data-beside=""
      aria-hidden="true"
      className={props.className}
      onPointerDown={() => void (began.current = true)}
      onClick={(e) => began.current && shuts(e)}
      onContextMenu={(e) => e.preventDefault()}
      style={{ position: "absolute", inset: OVER_WINDOW, zIndex: "var(--z-dialog)", ...props.style }}
    />
  );
}

/** Whether a press is on what lies over the page, or beside it: none of the page's own. */
export const overThePage = (target: EventTarget | null): boolean => target instanceof Element && target.closest("[data-drawer], [data-beside], [data-region=wiki], [data-region=way-back]") !== null;
