// A list that scrolls says so (tidy, 2026-12-06: Study's third row was cut at 900 px high with nothing to say there
// was more): while more of it is below, a strip under it holds a down chevron, which a press scrolls on by most of a
// screen; the strip covers nothing (a fade over the cut row dimmed its words under the contrast check). At the end the
// cue goes and the strip stays, empty, as long as the list overflows the room it would have without it: a strip that
// went at the end gave the list 44 px more, which cut its scroll back, which brought the strip back. Regression
// (2026-12-07, gfx:input peek.spec "Study keeps ... its scroll", defect 5, about one load in eight): a look scrolled to its
// end lost 44 px of scroll as its strip went, and the Study after the first upgrade opened 44 px higher.

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { useForm } from "../app/box.ts";
import { PHONE } from "../theme/css.ts";
import { useTip } from "./Tip.tsx";

/** Whether `el` has more below what shows. */
function moreBelow(el: HTMLElement): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight > 4;
}

/** The strip's height on the desk. */
const STRIP = 44;
/**
 * The strip's height on a phone: its button's (a tap's) and its hairline, with room to spare, so the button stands
 * whole inside the strip and the window. Regression (shell-mend, 2026-12-20; the phone verifiers): a 44 px button in a
 * 44 px strip with a hairline on top reached a pixel below the window at every phone size (WebKit's settings and deck
 * drawers, 603,387 64x44 at 932x430; 800x360 in Chromium).
 */
export const PHONE_STRIP = PHONE.tap + 4;

/** Whether `el` overflows the room it has without the strip (`strip`: the strip, `h` tall, is under it now). */
function overflows(el: HTMLElement, strip: boolean, h: number): boolean {
  return el.scrollHeight - el.clientHeight - (strip ? h : 0) > 4;
}

/** The cue under the scrolling element `list` (its next sibling in a column), while more of it is below. */
export function ScrollMore(props: { readonly list: RefObject<HTMLElement | null>; readonly name: string }) {
  const [more, setMore] = useState(false);
  const [strip, setStrip] = useState(false);
  const tip = useTip({ title: "More below", line: "Scroll, or press here." });
  // On a phone the press is a tap's size: the strip's whole height.
  const phone = useForm() === "phone";
  const h = phone ? PHONE_STRIP : STRIP;
  // Read on every render (the list's content may have changed), and on each scroll and resize.
  useLayoutEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    setMore(moreBelow(el));
    setStrip((s) => overflows(el, s, h));
  });
  useEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    const read = () => {
      setMore(moreBelow(el));
      setStrip((s) => overflows(el, s, h));
    };
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, [props.list, h]);
  if (!strip) return null;
  if (!more) return <div data-scroll-end={props.name} aria-hidden="true" style={{ flex: "none", height: h }} />;
  return (
    <div data-scroll-more={props.name} style={{ flex: "none", height: h, display: "flex", alignItems: "center", justifyContent: "center", background: "color-mix(in srgb, var(--ink) 82%, transparent)", borderTop: "var(--stroke-hair) dashed var(--paper)" }}>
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
        style={{ minHeight: 0, minWidth: 0, width: phone ? 64 : 44, height: phone ? PHONE.tap : 34, padding: 0, display: "inline-grid", placeItems: "center", borderRadius: phone ? 22 : 17 }}
      >
        <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" }} />
        </svg>
      </button>
    </div>
  );
}
