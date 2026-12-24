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

/** By how much more a list overflows for the strip under it, with `given` px of room over the strip as that was read; null while none is drawn. */
export type StripTook = { readonly took: number; readonly given: number } | null;

const overflow = (el: Pick<HTMLElement, "scrollHeight" | "clientHeight">): number => el.scrollHeight - el.clientHeight;

/**
 * Whether a list overflows the room it has without the strip, which is what draws the strip (`strip`: it is drawn now,
 * `given` px of room over it), and what the strip was found to take of the list, for the next read (`was`: the last one's).
 * `bare`: by how much it overflows in this very moment with the strip out of the way, asked once as the strip has come. A
 * read from before the strip came is of another moment, and a thing that moves through the list is elsewhere by then.
 * Regression (a game's sale list, 2026-12-23): the strip was counted at its own height, though a list no taller than what it
 * holds, with a price hung out of its last row, gives none of that up; one that overflowed by 5 to 44 px drew the strip
 * and took it away on every render until React stopped the page (error 185, a blank page).
 */
export function stripStands(el: Pick<HTMLElement, "scrollHeight" | "clientHeight">, strip: boolean, given: number, was: StripTook, bare: () => number): readonly [boolean, StripTook] {
  const over = overflow(el);
  if (!strip) return [over > 4, null];
  const tells = was ?? { took: over - bare(), given };
  return [over - tells.took - (tells.took > 0 ? given - tells.given : 0) > 4, tells];
}

/** What tells of a film's end; each bubbles from the thing that moved. */
const ENDS = ["animationend", "animationcancel", "transitionend"] as const;

/** What a finger presses in a list. */
const PRESSED = 'button, a[href], input, select, textarea, [role="button"], [data-control], [data-tip]';

/** The share of its room a list shows at least, where what it shows is never cut: one that would show less is cut like any other. */
const SHOWS = 0.7;

/**
 * The room the list `el` gives up at its foot where it stands, or `by` px further on, so that nothing is cut there: from
 * the foot it has with none given up (`given` now) to the top of the first thing it would cut, which then stands wholly
 * below the fold. `whole`: what is never cut, by its selector; without it every control on a phone, which may be cut as long as a
 * tap of it is in sight. Regression (shell-mend, 2026-12-20; the phone verifiers): the settings' Names buttons showed
 * 33 to 37 px above the strip at 932x430, Motion's last 10 to 14 px at 750x340, each pressed there only on that part
 * until the list was scrolled.
 *
 * The room is in the page's own pixels, and a rectangle in the window's, where a small phone's page is drawn smaller
 * (`k`). Regression (a settings list at 667x375, 2026-12-23): the two were added as one, so the foot moved with the
 * room given and the room went round until React stopped the page (error 185, a blank page).
 *
 * Each is read as it is laid out, from its middle: a control may be drawn flatter as the list opens. Regression (a
 * settings list at 800x360, 2026-12-23): its flaps were read while they opened, and 5 px of the next stood at the foot.
 */
function footRoom(el: HTMLElement, given: number, whole?: string, by = 0): number {
  const box = el.getBoundingClientRect();
  if (box.height === 0) return 0;
  const k = box.height / el.offsetHeight;
  const full = box.bottom + given * k;
  const most = whole === undefined ? box.height : full - box.top;
  let foot = full;
  for (let pass = 0; pass < 4; pass++) {
    let next = foot;
    for (const c of el.querySelectorAll<HTMLElement>(whole ?? PRESSED)) {
      const r = c.getBoundingClientRect();
      const laid = c.offsetHeight * k; // a whole number of the page's px, so no measure where it is drawn as it is laid out
      const h = laid > r.height + 1 ? laid : r.height;
      const [top, bottom] = [(r.top + r.bottom - h) / 2 - by * k, (r.top + r.bottom + h) / 2 - by * k];
      if (r.height < 1 || h > most) continue;
      if (top < next && bottom > next && next - top < (whole === undefined ? Math.min(PHONE.tap * k, h) : h) - 0.5) next = top;
    }
    if (next === foot) break;
    foot = next;
  }
  if (whole !== undefined && foot - box.top < SHOWS * most) return 0;
  // Less than a layout's step (1/64 px) over a whole number is the drawing's rounding, not a pixel more.
  return Math.max(0, Math.ceil((full - foot) / k - 1 / 128));
}

/**
 * The room a list gives up at its foot after a read, `given` the room it held before it: `footRoom`'s while the strip is
 * drawn (`strip`), since the room is the strip's margin, and none while it is not. Regression (delve-wiki, 2026-12-21): a
 * drawer whose cards scroll in a box of their own never overflows, so it draws no strip; a card crossing its foot gave it
 * room no page drew, measured from there again on the next render, and the room went round 20, 40, 0 until React stopped
 * the page (error 185, a blank page: the deck's drawer in a fight at 932x430 with Names on).
 */
export function footGiven(el: HTMLElement, given: number, strip: boolean, whole?: string): number {
  return strip ? footRoom(el, given, whole) : 0;
}

/** Where a press on the cue leads in a list of what is never cut (`whole`): on to the first that does not show whole, or by most of what shows where that is nearer. `room`: what the list gives up at its foot there. */
export function onToWhole(el: HTMLElement, given: number, whole: string): { readonly to: number; readonly room: number } {
  const box = el.getBoundingClientRect();
  const k = box.height / el.offsetHeight;
  const next = [...el.querySelectorAll<HTMLElement>(whole)].map((c) => c.getBoundingClientRect()).find((r) => r.top > box.top + 0.5 && r.bottom > box.bottom + 0.5);
  const most = el.clientHeight + given;
  const near = next === undefined ? 0 : Math.min(most, (next.top - box.top) / k);
  const by = near < SHOWS * most ? most * 0.8 : near;
  const end = el.scrollHeight - most;
  return el.scrollTop + by < end ? { to: el.scrollTop + by, room: footRoom(el, given, whole, by) } : { to: end, room: 0 };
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
 * was a dark box round the button (the deck a card is taken out of, on a phone). `whole`: what of the list is never cut at
 * its foot, by its selector (a row of a list of words), at its top and where a press leads; while it is scrolled by hand its
 * rows go under the strip's edge as they come.
 */
export function ScrollMore(props: { readonly list: RefObject<HTMLElement | null>; readonly name: string; readonly foot?: boolean; readonly bare?: boolean; readonly whole?: string }) {
  const { whole } = props;
  const [more, setMore] = useState(false);
  const [strip, setStrip] = useState(false);
  // The room given up at the list's foot (`footRoom`), held while the list is scrolled; in a list of what is never cut, while a press takes it on.
  const [given, setGiven] = useState(0);
  // Where the last press on the cue leads, and whether the list is on its way there.
  const led = useRef({ to: 0, goes: false });
  const tip = useTip({ title: "More below", line: "Scroll, or press here." });
  // On a phone the press is a tap's size: the strip's whole height.
  const phone = useForm() === "phone";
  const h = phone ? PHONE_STRIP : STRIP;
  const gives = whole !== undefined || (phone && props.foot === true);
  const took = useRef<StripTook>(null);
  const drawn = useRef<HTMLDivElement>(null);
  const bare = (el: HTMLElement): number => {
    const style = drawn.current?.style;
    if (style === undefined) return overflow(el);
    const { display } = style;
    style.display = "none";
    const over = overflow(el);
    style.display = display;
    return over;
  };
  // Read on every render (the list's content may have changed), on each scroll and resize, and as a film in it ends (`landed`).
  const read = (el: HTMLElement) => {
    setMore(moreBelow(el));
    const [stands, now] = stripStands(el, strip, gives ? given : 0, took.current, () => bare(el));
    took.current = now;
    setStrip(stands);
    if (whole === undefined) {
      if (gives && el.scrollTop === 0) setGiven((g) => footGiven(el, g, strip));
      return;
    }
    const there = Math.abs(el.scrollTop - led.current.to) < 1;
    if (there) led.current.goes = false;
    if (led.current.goes) return;
    setGiven(there || el.scrollTop === 0 ? (g) => footGiven(el, g, strip, whole) : 0);
  };
  // A thing carried past the list's foot is more below only until it has landed, so a strip that stands is read again when
  // a film in the list is over. The end of one never raises the strip: a card that grows under the pointer in the last row
  // would raise it, be moved away by it, and have it gone again. Regression (a game's shop, 2026-12-24): a card put back
  // hung under the foot for 300 ms, and "More below" stayed on a page with nothing below.
  const landed = (el: HTMLElement) => void (strip && read(el));
  const latest = useRef({ read, landed });
  useLayoutEffect(() => {
    latest.current = { read, landed };
    const el = props.list.current;
    if (el !== null) read(el);
  });
  useEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    const onRead = () => latest.current.read(el);
    const onLanded = () => latest.current.landed(el);
    const onEnd = () => {
      led.current.goes = false;
      onRead();
    };
    el.addEventListener("scroll", onRead, { passive: true });
    el.addEventListener("scrollend", onEnd);
    for (const end of ENDS) el.addEventListener(end, onLanded);
    const ro = new ResizeObserver(onRead);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", onRead);
      el.removeEventListener("scrollend", onEnd);
      for (const end of ENDS) el.removeEventListener(end, onLanded);
      ro.disconnect();
    };
  }, [props.list]);
  if (!strip) return null;
  const room = gives && given > 0 ? { marginTop: given } : {};
  if (!more) return <div ref={drawn} data-scroll-end={props.name} aria-hidden="true" style={{ flex: "none", height: h, ...room }} />;
  return (
    <div ref={drawn} data-scroll-more={props.name} style={{ flex: "none", height: h, ...room, display: "flex", alignItems: "center", justifyContent: "center", ...(props.bare === true ? {} : { background: "color-mix(in srgb, var(--ink) 82%, transparent)", borderTop: "var(--stroke-hair) dashed var(--paper)" }) }}>
      <button
        type="button"
        {...tip}
        tabIndex={-1}
        aria-label="More below"
        data-control="scroll-more"
        onClick={() => {
          const el = props.list.current;
          if (el === null) return;
          if (whole === undefined) return el.scrollBy({ top: onwards(el), behavior: "smooth" });
          const { to, room } = onToWhole(el, given, whole);
          led.current = { to, goes: true };
          setGiven(room);
          el.scrollTo({ top: to, behavior: "smooth" });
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
