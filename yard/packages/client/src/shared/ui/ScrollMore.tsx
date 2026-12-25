// A list that scrolls says so (tidy, 2026-12-06: Study's third row was cut at 900 px high with nothing to say there
// was more): while more of it is below, a strip under it holds a down chevron, which a press scrolls on by most of a
// screen; the strip covers nothing (a fade over the cut row dimmed its words under the contrast check). At the end the
// cue goes and the strip stays, empty, as long as the list overflows the room it would have without it: a strip that
// went at the end gave the list 44 px more, which cut its scroll back, which brought the strip back. Regression
// (2026-12-07, gfx:input peek.spec "Study keeps ... its scroll", defect 5, about one load in eight): a look scrolled to its
// end lost 44 px of scroll as its strip went, and the Study after the first upgrade opened 44 px higher.

import { useForm } from "../layout/phone.ts";
import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { Sym } from "./Sym.tsx";
import { useTip } from "./Tip.tsx";

/** Whether `el` has more below what shows. */
function moreBelow(el: HTMLElement): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight > 4;
}

/** The strip's height. */
const STRIP = 44;

/** Whether `el` overflows the room it has without the strip (`strip`: the strip is under it now). */
function overflows(el: HTMLElement, strip: boolean): boolean {
  return el.scrollHeight - el.clientHeight - (strip ? STRIP : 0) > 4;
}

/** Whether what is in it is still on its way to where it lies (run/goods.ts): how much there is can be read once it lies there. */
const laying = (el: HTMLElement): boolean => el.dataset["laying"] !== undefined;

/** The cue under the scrolling element `list` (its next sibling in a column), while more of it is below. */
export function ScrollMore(props: { readonly list: RefObject<HTMLElement | null>; readonly name: string }) {
  const [more, setMore] = useState(false);
  const [strip, setStrip] = useState(false);
  const tip = useTip({ page: null, title: "More below", line: "Scroll, or press here." });
  // On a phone the button is the strip's height, a tap.
  const phone = useForm() === "phone";
  // Read on every render (the list's content may have changed), and on each scroll and resize.
  useLayoutEffect(() => {
    const el = props.list.current;
    if (el === null || laying(el)) return;
    setMore(moreBelow(el));
    setStrip((s) => overflows(el, s));
  });
  useEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    const read = () => {
      if (laying(el)) return;
      setMore(moreBelow(el));
      setStrip((s) => overflows(el, s));
    };
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, [props.list]);
  if (!strip) return null;
  if (!more) return <div data-scroll-end={props.name} aria-hidden="true" style={{ flex: "none", height: STRIP }} />;
  return (
    <div data-scroll-more={props.name} style={{ flex: "none", height: STRIP, display: "flex", alignItems: "center", justifyContent: "center", background: "color-mix(in srgb, var(--ink) 82%, transparent)", borderTop: "var(--stroke-hair) dashed var(--paper)" }}>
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
        style={{ minHeight: 0, minWidth: 0, width: 44, height: phone ? STRIP : 34, padding: 0, display: "inline-grid", placeItems: "center", borderRadius: phone ? STRIP / 2 : 17 }}
      >
        <Sym name="chevron" size={22} style={{ transform: "rotate(90deg)" }} />
      </button>
    </div>
  );
}
