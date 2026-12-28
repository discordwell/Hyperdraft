// What is picked looks as if it waited for the next press: its name is the button then, the plum one with the arrow that ends a turn and undocks, with the word of what that press does.
// There is one of them on a page at most, it is where the pointer is, and a press on it or anywhere on the thing does it. One way of saying it for every page (asked for so, 2026-12-23).
import type { ReactNode } from "react";
import { createContext, useContext, useLayoutEffect, useRef } from "react";
import { Mark } from "./marks.tsx";
import { Signed } from "./signed.tsx";

/** Whether what this stands in is picked. */
export const Picked = createContext(false);

const touches = (a: DOMRect, b: DOMRect): boolean => a.left < b.right + 6 && b.left < a.right + 6 && a.top < b.bottom && b.top < a.bottom;
/** Whether this has room beside all the other names and every grip, and in a list in its own column. */
function fits(pill: HTMLElement, own: HTMLElement): boolean {
  const at = pill.getBoundingClientRect(), { left, right } = own.closest(".lk-cell")?.getBoundingClientRect() ?? { left: 4, right: innerWidth - 4 };
  return at.left >= left && at.right <= right && ![...document.querySelectorAll(".hf-named, .hf-grip-of")].some((el) => el !== own && touches(at, el.getBoundingClientRect()));
}

/** So far to the side it goes, in px, before it gives up the name. What only lies under a name stays there. */
const ASIDE = [0, -12, -24, 12, 24];

/**
 * The name of something that a press takes. `does`: what the press does, in a word or two: it stands there alone where all of it has no room.
 * `deed`: all that the button says; without it the name is what is done, and stays as it is. What is round the name keeps its place either way.
 */
export function Named({ does, deed, children }: { readonly does?: string; readonly deed?: string; readonly children: ReactNode }) {
  const picked = useContext(Picked), own = useRef<HTMLSpanElement>(null), pill = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = pill.current, name = own.current; if (el === null || name === null) return;
    delete el.dataset["short"]; if ((deed === undefined ? [0] : ASIDE).some((x) => { el.style.marginLeft = `${x}px`; return fits(el, name); })) return;
    el.style.marginLeft = ""; el.dataset["short"] = "";
  });
  return (
    <span ref={own} className="hf-named" {...(picked ? { "data-picked": deed === undefined ? "name" : "deed" } : {})}>
      {picked && deed === undefined && <span ref={pill} className="hf-press"><Mark name="go" size={15} /></span>}
      <span className="hf-named-is">{children}</span>
      {picked && deed !== undefined && <span ref={pill} className="hf-press"><span><Signed>{deed}</Signed></span><i>{does}</i><Mark name="go" size={15} /></span>}
    </span>
  );
}
