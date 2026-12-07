// A list that scrolls says so (tidy, 2026-12-06: Study's third row was cut at 900 px high with nothing to say there
// was more): while more of it is below, a strip under it holds a down chevron, which a press scrolls on by most of a
// screen; the strip covers nothing (a fade over the cut row dimmed its words under the contrast check). At the end the
// cue goes.

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { Sym } from "./Sym.tsx";
import { useTip } from "./Tip.tsx";

/** Whether `el` has more below what shows. */
function moreBelow(el: HTMLElement): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight > 4;
}

/** The cue under the scrolling element `list` (its next sibling in a column), while more of it is below. */
export function ScrollMore(props: { readonly list: RefObject<HTMLElement | null>; readonly name: string }) {
  const [more, setMore] = useState(false);
  const tip = useTip({ title: "More below", line: "Scroll, or press here." });
  // Read on every render (the list's content may have changed), and on each scroll and resize.
  useLayoutEffect(() => {
    const el = props.list.current;
    if (el !== null) setMore(moreBelow(el));
  });
  useEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    const read = () => setMore(moreBelow(el));
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, [props.list]);
  if (!more) return null;
  return (
    <div data-scroll-more={props.name} style={{ flex: "none", height: 44, display: "flex", alignItems: "center", justifyContent: "center", background: "color-mix(in srgb, var(--ink) 82%, transparent)", borderTop: "var(--stroke-hair) dashed var(--paper)" }}>
      <button
        type="button"
        {...tip}
        tabIndex={-1}
        aria-label="More below"
        data-control="scroll-more"
        onClick={() => {
          const el = props.list.current;
          el?.scrollBy({ top: el.clientHeight * 0.8, behavior: "smooth" });
        }}
        style={{ minHeight: 0, minWidth: 0, width: 44, height: 34, padding: 0, display: "inline-grid", placeItems: "center", borderRadius: 17 }}
      >
        <Sym name="chevron" size={22} style={{ transform: "rotate(90deg)" }} />
      </button>
    </div>
  );
}
