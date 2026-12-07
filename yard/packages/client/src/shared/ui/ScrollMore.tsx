// A list that scrolls says so (tidy, 2026-12-06: Study's third row was cut at 900 px high with nothing to say there
// was more): while more of it is below, its foot fades into the ink and a down chevron stands there, which a press
// scrolls on by most of a screen. At the end the cue goes.

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { Sym } from "./Sym.tsx";
import { useTip } from "./Tip.tsx";

/** Whether `el` has more below what shows. */
function moreBelow(el: HTMLElement): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight > 4;
}

/** The cue over the foot of the scrolling element `list` (whose parent is positioned), while more of it is below. */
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
    <div data-scroll-more={props.name} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 72, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 8, pointerEvents: "none", background: "linear-gradient(to bottom, color-mix(in srgb, var(--ink) 0%, transparent), color-mix(in srgb, var(--ink) 88%, transparent))" }}>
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
        style={{ pointerEvents: "auto", minHeight: 0, minWidth: 0, width: 44, height: 36, padding: 0, display: "inline-grid", placeItems: "center", borderRadius: 18 }}
      >
        <Sym name="chevron" size={22} style={{ transform: "rotate(90deg)" }} />
      </button>
    </div>
  );
}
