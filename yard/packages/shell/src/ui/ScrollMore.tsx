// A list that scrolls says so (tidy, 2026-12-06: Study's third row was cut at 900 px high with nothing to say there
// was more): while more of it is below, a strip under it holds a down chevron, which a press scrolls on by most of a
// screen, cards by whole rows; the strip covers nothing (a fade over the cut row dimmed its words under the contrast check). At the end the
// cue goes and the strip stays, empty, as long as the list overflows the room it would have without it: a strip that
// went at the end gave the list 44 px more, which cut its scroll back, which brought the strip back. Regression
// (2026-12-07, gfx:input peek.spec "Study keeps ... its scroll", defect 5, about one load in eight): a look scrolled to its
// end lost 44 px of scroll as its strip went, and the Study after the first upgrade opened 44 px higher.

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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

/** By how much a list overflows with no strip under it; or how much more it did as the strip came, with `given` px of room over it then. */
export type StripTook = { readonly bare: number } | { readonly took: number; readonly given: number };

/**
 * Whether a list overflows the room it has without the strip, which is what draws the strip (`strip`: it is drawn now,
 * `given` px of room over it), and what the strip was found to take of the list, for the next read (`was`: the last one's).
 * Regression (a game's sale list, 2026-12-23): the strip was counted at its own height, though a list no taller than what it
 * holds, with a price hung out of its last row, gives none of that up; one that overflowed by 5 to 44 px drew the strip
 * and took it away on every render until React stopped the page (error 185, a blank page).
 */
export function stripStands(el: Pick<HTMLElement, "scrollHeight" | "clientHeight">, strip: boolean, given: number, was: StripTook): readonly [boolean, StripTook] {
  const over = el.scrollHeight - el.clientHeight;
  if (!strip) return [over > 4, { bare: over }];
  const tells = "took" in was ? was : { took: over - was.bare, given };
  return [over - tells.took - (tells.took > 0 ? given - tells.given : 0) > 4, tells];
}

/** What a finger presses in a list. */
const PRESSED = 'button, a[href], input, select, textarea, [role="button"], [data-control], [data-tip]';

/**
 * On a phone, the room the list `el` gives up at its foot, at rest (scrolled to its top), so that no control stands cut
 * there with less than a tap of it in sight: from the foot it has with none given up (`given` now) to the top of the
 * first control it would cut, which then stands wholly below the fold. Regression (shell-mend, 2026-12-20; the phone
 * verifiers): the settings' Names buttons showed 33 to 37 px above the strip at 932x430, Motion's last 10 to 14 px at
 * 750x340, each pressed there only on that part until the list was scrolled.
 */
function footRoom(el: HTMLElement, given: number): number {
  const box = el.getBoundingClientRect();
  const full = box.bottom + given;
  let foot = full;
  for (let pass = 0; pass < 4; pass++) {
    let next = foot;
    for (const c of el.querySelectorAll<HTMLElement>(PRESSED)) {
      const r = c.getBoundingClientRect();
      if (r.height < 1 || r.height > box.height) continue;
      if (r.top < next && r.bottom > next && next - r.top < Math.min(PHONE.tap, r.height) - 0.5) next = r.top;
    }
    if (next === foot) break;
    foot = next;
  }
  return Math.max(0, Math.ceil(full - foot));
}

/**
 * The room a list gives up at its foot after a read, `given` the room it held before it: `footRoom`'s while the strip is
 * drawn (`strip`), since the room is the strip's margin, and none while it is not. Regression (delve-wiki, 2026-12-21): a
 * drawer whose cards scroll in a box of their own never overflows, so it draws no strip; a card crossing its foot gave it
 * room no page drew, measured from there again on the next render, and the room went round 20, 40, 0 until React stopped
 * the page (error 185, a blank page: the deck's drawer in a fight at 932x430 with Names on).
 */
export function footGiven(el: HTMLElement, given: number, strip: boolean): number {
  return strip ? footRoom(el, given) : 0;
}

/** Between a list's top and the row of cards a press brings there: what hangs over a card's edge, and how far askew it may lie, stands in it. */
const OVER_ROW = 10;
/**
 * How far a press on the cue takes the list on, in its own px: cards by whole rows, the first that is cut at the foot, or
 * stands under it, up to the top; anything else, and a row higher than the list, by most of a screen. Regression (played by
 * a machine at 1440 by 900, 2026-12-24): six rows of three to a screen took three screens, the last row of each shown twice.
 */
export function onwards(el: HTMLElement): number {
  const box = el.getBoundingClientRect(), most = el.clientHeight * 0.8, k = el.offsetHeight > 0 && box.height > 0 ? box.height / el.offsetHeight : 1;
  const next = Math.min(...[...el.querySelectorAll(".card")].map((c) => c.getBoundingClientRect()).filter((r) => r.height > 0 && r.bottom > box.top + el.clientHeight * k + 1).map((r) => (r.top - box.top) / k - OVER_ROW));
  return Number.isFinite(next) && next > el.clientHeight * 0.1 ? Math.min(next, el.clientHeight) : most;
}

/**
 * The cue under the scrolling element `list` (its next sibling in a column), while more of it is below. `foot`: on a
 * phone the list gives up its foot at rest so no control stands cut there (`footRoom`; a drawer's list asks it). Not
 * every list asks it: a picture with words that it hides wholly below the fold is read as clipped by the desk's
 * clipping verdict (gfx/facts.ts reads a picture before it reads a scroller), as the bench's
 * fence price was at 750x340. `bare`: the strip has no ground of its own, for a list as narrow as what it holds, where it
 * was a dark box round the button (the deck a card is taken out of, on a phone).
 */
export function ScrollMore(props: { readonly list: RefObject<HTMLElement | null>; readonly name: string; readonly foot?: boolean; readonly bare?: boolean }) {
  const [more, setMore] = useState(false);
  const [strip, setStrip] = useState(false);
  // The room given up at the list's foot on a phone (`footRoom`), held while the list is scrolled.
  const [given, setGiven] = useState(0);
  const tip = useTip({ title: "More below", line: "Scroll, or press here." });
  // On a phone the press is a tap's size: the strip's whole height.
  const phone = useForm() === "phone";
  const h = phone ? PHONE_STRIP : STRIP;
  const took = useRef<StripTook>({ bare: 0 });
  // Read on every render (the list's content may have changed), and on each scroll and resize.
  const read = (el: HTMLElement) => {
    setMore(moreBelow(el));
    const [stands, now] = stripStands(el, strip, phone && props.foot === true ? given : 0, took.current);
    took.current = now;
    setStrip(stands);
    if (phone && props.foot === true && el.scrollTop === 0) setGiven((g) => footGiven(el, g, strip));
  };
  const latest = useRef(read);
  useLayoutEffect(() => {
    latest.current = read;
    const el = props.list.current;
    if (el !== null) read(el);
  });
  useEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    const onRead = () => latest.current(el);
    el.addEventListener("scroll", onRead, { passive: true });
    const ro = new ResizeObserver(onRead);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", onRead);
      ro.disconnect();
    };
  }, [props.list]);
  if (!strip) return null;
  const room = phone && props.foot === true && given > 0 ? { marginTop: given } : {};
  if (!more) return <div data-scroll-end={props.name} aria-hidden="true" style={{ flex: "none", height: h, ...room }} />;
  return (
    <div data-scroll-more={props.name} style={{ flex: "none", height: h, ...room, display: "flex", alignItems: "center", justifyContent: "center", ...(props.bare === true ? {} : { background: "color-mix(in srgb, var(--ink) 82%, transparent)", borderTop: "var(--stroke-hair) dashed var(--paper)" }) }}>
      <button
        type="button"
        {...tip}
        tabIndex={-1}
        aria-label="More below"
        data-control="scroll-more"
        onClick={() => {
          const el = props.list.current;
          el?.scrollBy({ top: onwards(el), behavior: "smooth" });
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
