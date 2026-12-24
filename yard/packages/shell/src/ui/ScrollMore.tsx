// A list that scrolls says so (tidy, 2026-12-06: Study's third row was cut at 900 px high with nothing to say there
// was more): while more of it is below, a strip under it holds a down chevron, which a press scrolls on by most of a
// screen; the strip covers nothing (a fade over the cut row dimmed its words under the contrast check). At the end the
// cue goes and the strip stays, empty, as long as the list overflows the room it would have without it: a strip that
// went at the end gave the list 44 px more, which cut its scroll back, which brought the strip back. Regression
// (2026-12-07, gfx:input peek.spec "Study keeps ... its scroll", defect 5, about one load in eight): a look scrolled to its
// end lost 44 px of scroll as its strip went, and the Study after the first upgrade opened 44 px higher.

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../app/box.ts";
import { PHONE } from "../theme/css.ts";
import { useTip } from "./Tip.tsx";

/** What a list is read by, whether it scrolls down or, a row of cards, across. */
const AXES = {
  down: { from: "top", to: "bottom", at: "scrollTop", room: "clientHeight", holds: "scrollHeight", tall: "offsetHeight", long: "height", edge: "clientTop", margin: "scrollMarginTop", inset: (a: number, z: number) => `inset(${a}px 0 ${z}px)`, snap: "y mandatory", way: "M6 9l6 6 6-6" },
  across: { from: "left", to: "right", at: "scrollLeft", room: "clientWidth", holds: "scrollWidth", tall: "offsetWidth", long: "width", edge: "clientLeft", margin: "scrollMarginLeft", inset: (a: number, z: number) => `inset(0 ${z}px 0 ${a}px)`, snap: "x mandatory", way: "M9 6l6 6-6 6" },
} as const;
type Axis = (typeof AXES)[keyof typeof AXES];

/** Whether `el` has more past what shows. */
const moreBelow = (el: HTMLElement, ax: Axis): boolean => el[ax.holds] - el[ax.at] - el[ax.room] > 4;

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
 *
 * A place is read in px of the window and the room is given in the page's own, which a phone narrower than its form
 * draws smaller (`scale`). Regression (2026-12-24): the one was added to the other as it was, so at 667 by 331 the foot
 * lay a few px lower on every other read; a card that ended within those was cut and then not, and the room went round
 * until React stopped the page (error 185, a blank page: the deck's drawer in a fight).
 */
function footRoom(el: HTMLElement, given: number): number {
  const box = el.getBoundingClientRect();
  const scale = el.offsetHeight > 0 ? box.height / el.offsetHeight : 1;
  const full = box.bottom + given * scale;
  let foot = full;
  for (let pass = 0; pass < 4; pass++) {
    let next = foot;
    for (const c of el.querySelectorAll<HTMLElement>(PRESSED)) {
      const r = c.getBoundingClientRect();
      if (r.height < 1 || r.height > box.height) continue;
      if (r.top < next && r.bottom > next + 0.5 && next - r.top < Math.min(PHONE.tap * scale, r.height) - 0.5) next = r.top;
    }
    if (next === foot) break;
    foot = next;
  }
  // A scaled place is no whole number: the same foot read a hair off is the same foot.
  const room = Math.max(0, Math.ceil((full - foot) / scale));
  return given > 0 && Math.abs(room - given) <= 1 ? given : room;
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

/** Where a piece of a list lies, or a row of them side by side: in the list's own px, from the top of all it holds (its left, for a list that scrolls across). */
export type Lies = { readonly top: number; readonly foot: number };

/**
 * A list at rest whose pieces are seen whole or not at all, `at` px down with `room` px in sight: how much is left empty at
 * its top and at its foot, where a piece would stand cut, and the top of the first piece below that is not whole in sight.
 * One taller than the room is seen as far as it goes.
 */
export function seenWhole(lies: readonly Lies[], at: number, room: number): { readonly top: number; readonly foot: number; readonly next: number | null } {
  const end = at + room, over = lies.find((l) => l.top < at - 1 && l.foot > at + 1), under = lies.find((l) => l.foot > end + 1);
  const whole = lies.some((l) => l.top >= at - 1 && l.foot <= end + 1);
  const below = under !== undefined && under.top > at + 1 ? under.top : null;
  return { top: over !== undefined && whole ? over.foot - at : 0, foot: below !== null && below < end ? end - below : 0, next: below };
}

/** The pieces of the list `el` that `whole` finds, row by row, and where each row lies. */
function piecesIn(el: HTMLElement, whole: string, ax: Axis): readonly (Lies & { readonly of: readonly HTMLElement[] })[] {
  const box = el.getBoundingClientRect(), scale = el[ax.tall] > 0 && box[ax.long] > 0 ? box[ax.long] / el[ax.tall] : 1;
  const place = (v: number): number => (v - box[ax.from]) / scale - el[ax.edge] + el[ax.at];
  return [...el.querySelectorAll<HTMLElement>(whole)].reduce<{ top: number; foot: number; of: HTMLElement[] }[]>((rows, e) => {
    const r = e.getBoundingClientRect(), last = rows.at(-1), top = place(r[ax.from]), foot = place(r[ax.to]);
    if (r[ax.long] < 1) return rows;
    if (last === undefined || top > last.foot - 1) return [...rows, { top, foot, of: [e] }];
    last.foot = Math.max(last.foot, foot);
    last.of.push(e);
    return rows;
  }, []);
}

/** How long after its last move a list is at rest, in ms. */
const RESTS = 140;

/** The list `el` as it stands at rest: no piece of it cut at either end, and wherever it is let go it stops at the start of one. */
function standWhole(el: HTMLElement, whole: string, ax: Axis): void {
  const rows = piecesIn(el, whole, ax), { top, foot } = seenWhole(rows, el[ax.at], el[ax.room]);
  el.style.scrollSnapType = ax.snap;
  // What stands over the first piece is in sight with it.
  for (const [i, row] of rows.entries()) for (const e of row.of) Object.assign(e.style, { scrollSnapAlign: "start", [ax.margin]: i === 0 ? `${Math.max(0, row.top)}px` : "" });
  // A hair more, since a place that is no whole number left a line of the piece in sight.
  el.style.clipPath = top + foot > 0 ? ax.inset(top > 0 ? top + 1 : 0, foot > 0 ? foot + 1 : 0) : "";
}

/**
 * The cue under the scrolling element `list` (its next sibling in a column), while more of it is below. `foot`: on a
 * phone the list gives up its foot at rest so no control stands cut there (`footRoom`; a drawer's list asks it). Not
 * every list asks it: a picture with words that it hides wholly below the fold is read as clipped by the desk's
 * clipping verdict (gfx/facts.ts reads a picture before it reads a scroller), as the bench's
 * fence price was at 750x340. `bare`: the strip has no ground of its own, for a list as narrow as what it holds, where it
 * was a dark box round the button (the deck a card is taken out of, on a phone). `whole`: what finds the list's pieces (its
 * cards), each of which is then seen whole or not at all wherever the list rests, and a press goes to the next. Regression
 * (a stall by finger, 2026-12-24, at 667 by 331): the list of her cards ended in the middle of a card's sentence.
 * `across`: the list is a row that scrolls to its right, and the cue stands at its right end.
 */
export function ScrollMore(props: { readonly list: RefObject<HTMLElement | null>; readonly name: string; readonly foot?: boolean; readonly bare?: boolean; readonly whole?: string; readonly across?: boolean }) {
  const across = props.across === true, ax = AXES[across ? "across" : "down"];
  const [more, setMore] = useState(false);
  const [strip, setStrip] = useState(false);
  // The room given up at the list's foot on a phone (`footRoom`), held while the list is scrolled.
  const [given, setGiven] = useState(0);
  const tip = useTip({ title: across ? "More to the right" : "More below", line: "Scroll, or press here." });
  // On a phone the press is a tap's size: the strip's whole height.
  const phone = useForm() === "phone";
  const h = phone ? PHONE_STRIP : STRIP;
  const took = useRef<StripTook>({ bare: 0 });
  // Read on every render (the list's content may have changed), and on each scroll and resize.
  const read = (el: HTMLElement) => {
    setMore(moreBelow(el, ax));
    const [stands, now] = stripStands({ scrollHeight: el[ax.holds], clientHeight: el[ax.room] }, strip, phone && props.foot === true ? given : 0, took.current);
    took.current = now;
    setStrip(stands);
    if (phone && props.foot === true && el.scrollTop === 0) setGiven((g) => footGiven(el, g, strip));
  };
  const latest = useRef(read);
  const { whole } = props;
  // The wait for it to come to rest, while it moves.
  const moves = useRef<ReturnType<typeof setTimeout> | null>(null);
  useLayoutEffect(() => {
    latest.current = read;
    const el = props.list.current;
    if (el === null) return;
    read(el);
    if (whole !== undefined && moves.current === null) standWhole(el, whole, ax);
  });
  useEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    const rests = () => {
      moves.current = null;
      if (whole !== undefined) standWhole(el, whole, ax);
    };
    const onScroll = () => {
      latest.current(el);
      if (whole === undefined) return;
      el.style.clipPath = "";
      if (moves.current !== null) clearTimeout(moves.current);
      moves.current = setTimeout(rests, RESTS);
    };
    const onSize = () => {
      latest.current(el);
      if (moves.current === null) rests();
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onSize);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      if (moves.current !== null) clearTimeout(moves.current);
      moves.current = null;
    };
  }, [props.list, whole, ax]);
  if (!strip) return null;
  const room = phone && props.foot === true && given > 0 ? { marginTop: given } : {};
  const size = across ? { width: h } : { height: h };
  if (!more) return <div data-scroll-end={props.name} aria-hidden="true" style={{ flex: "none", ...size, ...room }} />;
  return (
    <div data-scroll-more={props.name} style={{ flex: "none", ...size, ...room, display: "flex", alignItems: "center", justifyContent: "center", ...(props.bare === true ? {} : { background: "color-mix(in srgb, var(--ink) 82%, transparent)", borderTop: "var(--stroke-hair) dashed var(--paper)" }) }}>
      <button
        type="button"
        {...tip}
        tabIndex={-1}
        aria-label={across ? "More to the right" : "More below"}
        data-control="scroll-more"
        onClick={() => {
          const el = props.list.current;
          if (el === null) return;
          const next = whole === undefined ? null : seenWhole(piecesIn(el, whole, ax), el[ax.at], el[ax.room]).next;
          el.scrollBy({ [ax.from]: next === null ? el[ax.room] * 0.8 : next - el[ax.at], behavior: "smooth" });
        }}
        style={{ minHeight: 0, minWidth: 0, width: phone && !across ? 64 : 44, height: phone ? PHONE.tap : 34, padding: 0, display: "inline-grid", placeItems: "center", borderRadius: phone ? 22 : 17 }}
      >
        <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
          <path d={ax.way} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" }} />
        </svg>
      </button>
    </div>
  );
}
