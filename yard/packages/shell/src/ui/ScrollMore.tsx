// A list that scrolls says so (tidy, 2026-12-06: Study's third row was cut at 900 px high with nothing to say there
// was more): while more of it is below, a strip under it holds a down chevron, which a press scrolls on by, whole
// rows at a time; the strip covers nothing (a fade over the cut row dimmed its words under the contrast check). At the end the
// chevron turns round and leads back to where the list begins (somebody new on a phone, 2026-12-28: an arrow for more below, and none
// for more above). The strip stays as long as the list overflows the room it would have without it: a strip that
// went at the end gave the list 44 px more, which cut its scroll back, which brought the strip back. Regression
// (2026-12-07, gfx:input peek.spec "Study keeps ... its scroll", defect 5, about one load in eight): a look scrolled to its
// end lost 44 px of scroll as its strip went, and the Study after the first upgrade opened 44 px higher.

import type { CSSProperties, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../app/box.ts";
import { PHONE } from "../theme/css.ts";
import { useTip } from "./Tip.tsx";

/** What a list is read by, whether it scrolls down or, a row of cards, across. */
const AXES = {
  down: { from: "top", to: "bottom", at: "scrollTop", room: "clientHeight", holds: "scrollHeight", tall: "offsetHeight", long: "height", edge: "clientTop", margin: "scrollMarginTop", snap: "y mandatory", way: "M6 9l6 6 6-6" },
  across: { from: "left", to: "right", at: "scrollLeft", room: "clientWidth", holds: "scrollWidth", tall: "offsetWidth", long: "width", edge: "clientLeft", margin: "scrollMarginLeft", snap: "x mandatory", way: "M9 6l6 6-6 6" },
} as const;
type Axis = (typeof AXES)[keyof typeof AXES];

/** So little of a thing may be out of sight, in px, and it is still whole: no cue is drawn for it, and nothing is hidden for it. */
const HAIR = 4;
/** Whether `el` has more past what shows. */
const moreBelow = (el: HTMLElement, ax: Axis): boolean => el[ax.holds] - el[ax.at] - el[ax.room] > HAIR;

/** For so long after the cue has turned round a press on it does nothing, in ms: it was meant to go on. */
const TURNS = 600;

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
/** A list's height, or the width of one that scrolls across, as `stripStands` reads it. */
const reads = (el: HTMLElement, ax: Axis): Pick<HTMLElement, "scrollHeight" | "clientHeight"> => ({ scrollHeight: el[ax.holds], clientHeight: el[ax.room] });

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
 * until the list was scrolled. In two columns whose rows stand by halves beside one another each control let go may cut one
 * of the other column's. A list that would show less than `SHOWS` of its room to cut none stands where it cuts least, and
 * leaves least empty. Regressions: it went on up to the first row, and the board under that stood empty (a settings list at
 * 712x300, 2026-12-24); and it stopped on the way there, where 14 px of a row's buttons were left, and the arrow to go on by
 * stood where the rest of LARGEST would be (a stranger's phone, 844x390, 2026-12-24).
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
  const full = box.bottom + given * k, least = box.top + SHOWS * (full - box.top);
  const most = whole === undefined ? box.height : full - box.top;
  const lie = [...el.querySelectorAll<HTMLElement>(whole ?? PRESSED)].flatMap((c) => {
    const r = c.getBoundingClientRect();
    const laid = c.offsetHeight * k; // a whole number of the page's px, so no measure where it is drawn as it is laid out
    const h = laid > r.height + 1 ? laid : r.height;
    if (r.height < 1 || h > most) return [];
    return [{ top: (r.top + r.bottom - h) / 2 - by * k, bottom: (r.top + r.bottom + h) / 2 - by * k, needs: (whole === undefined ? Math.min(PHONE.tap * k, h) : h) - 0.5 }];
  });
  // How much of what it has to show the worst cut one lacks, with the foot there.
  const lacks = (foot: number): number => Math.max(0, ...lie.map((c) => (c.top < foot && c.bottom > foot ? c.needs - (foot - c.top) : 0)));
  const feet = [full, ...lie.map((c) => c.top).filter((top) => top < full && top >= least).sort((a, b) => b - a)];
  const cost = (foot: number): number => lacks(foot) + (full - foot) / 4;
  const foot = feet.find((f) => lacks(f) === 0) ?? (whole === undefined ? feet.reduce((a, b) => (cost(b) < cost(a) ? b : a)) : full);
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

/** Where a press on the cue leads in a list of what is never cut (`whole`), from `from` px down it: on to the first that does not show whole there, or by most of what shows where that is nearer. `room`: what the list gives up at its foot there. */
export function onToWhole(el: HTMLElement, given: number, whole: string, from = el.scrollTop): { readonly to: number; readonly room: number } {
  const box = el.getBoundingClientRect();
  const k = box.height / el.offsetHeight, on = from - el.scrollTop;
  const next = [...el.querySelectorAll<HTMLElement>(whole)].map((c) => c.getBoundingClientRect()).find((r) => r.top - on * k > box.top + 0.5 && r.bottom - on * k > box.bottom + 0.5);
  const most = el.clientHeight + given;
  const near = next === undefined ? 0 : Math.min(most, (next.top - box.top) / k - on);
  const by = near < SHOWS * most ? most * 0.8 : near;
  const end = el.scrollHeight - most;
  return from + by < end ? { to: from + by, room: footRoom(el, given, whole, on + by) } : { to: end, room: 0 };
}

/** Where a piece of a list lies, or a row of them side by side: in the list's own px, from the top of all it holds (its left, for a list that scrolls across). */
export type Lies = { readonly top: number; readonly foot: number };

/**
 * A list at rest whose pieces are seen whole or not at all, `at` px down with `room` px in sight: how much is left empty at
 * its top and at its foot, where a piece would stand cut, and the top of the first piece below that is not whole in sight.
 * One taller than the room is seen as far as it goes. Regression (a list of 15 lines at a desk, 2026-12-28): it held 2 px more than its
 * room, so no cue was drawn, and the last line was hidden as one that stands cut: nothing said that it was there.
 */
export function seenWhole(lies: readonly Lies[], at: number, room: number): { readonly top: number; readonly foot: number; readonly next: number | null } {
  const end = at + room, over = lies.find((l) => l.top < at - 1 && l.foot > at + 1), under = lies.find((l) => l.foot > end + HAIR);
  const whole = lies.some((l) => l.top >= at - 1 && l.foot <= end + HAIR);
  const below = under !== undefined && under.top > at + 1 ? under.top : null;
  return { top: over !== undefined && whole ? over.foot - at : 0, foot: below !== null && below < end ? end - below : 0, next: below };
}

/** What a list is made of, each as large as is seen whole in `room` px of the window: its children, and of one that is longer, or has no box, its own. */
const partsOf = (el: Element, room: number, ax: Axis): HTMLElement[] =>
  [...el.children].flatMap((c) => {
    const long = c.getBoundingClientRect()[ax.long];
    return (long > room || long < 1) && c.children.length > 0 ? partsOf(c, room, ax) : [c as HTMLElement];
  });

/** The pieces of the list `el` that `pieces` finds (null: its cards, or where it holds none what it is made of), row by row, and where each row lies. */
function piecesIn(el: HTMLElement, pieces: string | null, ax: Axis): readonly (Lies & { readonly of: readonly HTMLElement[] })[] {
  const box = el.getBoundingClientRect(), scale = el[ax.tall] > 0 && box[ax.long] > 0 ? box[ax.long] / el[ax.tall] : 1;
  const place = (v: number): number => (v - box[ax.from]) / scale - el[ax.edge] + el[ax.at];
  const named = [...el.querySelectorAll<HTMLElement>(pieces ?? ".card")];
  return (named.length === 0 && pieces === null ? partsOf(el, el[ax.room] * scale, ax) : named).reduce<{ top: number; foot: number; of: HTMLElement[] }[]>((rows, e) => {
    const r = e.getBoundingClientRect(), last = rows.at(-1), top = place(r[ax.from]), foot = place(r[ax.to]);
    if (r[ax.long] < 1) return rows;
    if (last === undefined || top > last.foot - 1) return [...rows, { top, foot, of: [e] }];
    last.top = Math.min(last.top, top);
    last.foot = Math.max(last.foot, foot);
    last.of.push(e);
    return rows;
  }, []);
}

/** How long after its last move a list is at rest, in ms. */
const RESTS = 140;

/**
 * The list `el` as it stands at rest: no piece of it cut at either end, and wherever it is let go it stops at the start of one.
 * What is left empty there is still the list's: masked and not clipped, and the pieces under it take no press. Regression (a
 * shop by thumb, 2026-12-25): four strokes from the empty ground over the last row moved nothing, since a clip is no ground to touch.
 */
function standWhole(el: HTMLElement, pieces: string, ax: Axis): void {
  const at = el[ax.at], room = el[ax.room], rows = piecesIn(el, pieces, ax), { top, foot } = seenWhole(rows, at, room);
  el.style.scrollSnapType = ax.snap;
  // What stands over the first piece is in sight with it.
  for (const [i, row] of rows.entries()) {
    const unseen = (top > 0 && row.top < at + top - 1) || (foot > 0 && row.foot > at + room - foot + HAIR);
    for (const e of row.of) Object.assign(e.style, { scrollSnapAlign: "start", [ax.margin]: i === 0 ? `${Math.max(0, row.top)}px` : "", pointerEvents: unseen ? "none" : "" });
  }
  // A hair more, since a place that is no whole number left a line of the piece in sight.
  const from = top > 0 ? top + 1 : 0, to = `calc(100% - ${foot > 0 ? foot + 1 : 0}px)`;
  el.style.maskImage = top + foot > 0 ? `linear-gradient(to ${ax.to}, transparent ${from}px, #000 ${from}px, #000 ${to}, transparent ${to})` : "";
}

/**
 * As it begins to move, all of it is in sight again and takes a press. Regression (a shop played by a machine's finger, 2026-12-25):
 * only the mask went, so a card that had come into sight took none until the list had been at rest for `RESTS`.
 */
function moveWhole(el: HTMLElement, pieces: string, ax: Axis): void {
  el.style.maskImage = "";
  for (const row of piecesIn(el, pieces, ax)) for (const e of row.of) e.style.pointerEvents = "";
}

/** Between a list's top and the row of cards a press brings there: what hangs over a card's edge, and how far askew it may lie, stands in it. */
const OVER_ROW = 10;
/**
 * How far a press on the cue takes the list on from `at` px down it, in its own px: by whole rows, the first that is cut at the
 * foot, or stands under it, up to the top; where one is higher than the list, by most of a screen. `pieces`: the pieces of a
 * list that rests at whole ones, in place of its cards. Regressions: six rows of three cards to a screen took three screens,
 * the last row of each shown twice (played by a machine at 1440 by 900, 2026-12-24); and in a list with no cards in it a press
 * ended in the middle of a row (somebody new on a phone, 2026-12-24).
 */
export function onwards(el: HTMLElement, pieces?: string, ax: Axis = AXES.down, at: number = el[ax.at]): number {
  const room = el[ax.room], { next } = seenWhole(piecesIn(el, pieces ?? null, ax), at, room);
  const by = next === null ? 0 : next - at - (pieces === undefined ? OVER_ROW : 0);
  // No further than what is in sight: words may stand between two rows.
  return by > room * 0.1 ? Math.min(by, room) : room * 0.8;
}

/** Where a press on the way back leads in a list that rests at whole pieces: a screen of it up, to the first row that is whole there. */
export function backTo(el: HTMLElement, pieces: string): number {
  const at = el.scrollTop, rows = piecesIn(el, pieces, AXES.down), to = rows.findIndex((r) => r.top < at - 1 && r.top >= at - el.clientHeight - 1);
  // What stands over the first row comes into sight with it.
  return to === 0 ? 0 : (rows[to]?.top ?? Math.max(0, at - el.clientHeight * 0.8));
}

/**
 * The way back up a list that rests at whole pieces (`ScrollMore`'s `pieces`), where nothing of what is over them shows: a button
 * as the one under it, while there is more above. It lies over the list and takes no room of its own: `style` says where.
 * Regression (a shop by thumb, 2026-12-27): there was an arrow up at the list's head, a picture; pressed four times, as the one at its
 * foot had taken a press each time, it did nothing.
 */
export function ScrollBack(props: { readonly list: RefObject<HTMLElement | null>; readonly pieces: string; readonly style?: CSSProperties }) {
  const [above, setAbove] = useState(false), tip = useTip({ title: "More above", line: "Scroll, or press here." });
  useEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    const read = () => setAbove(el.scrollTop > 4);
    read();
    el.addEventListener("scroll", read, { passive: true });
    return () => el.removeEventListener("scroll", read);
  }, [props.list]);
  if (!above) return null;
  return (
    <button type="button" {...tip} tabIndex={-1} aria-label="More above" data-control="scroll-back" onClick={() => { const el = props.list.current; el?.scrollTo({ top: backTo(el, props.pieces), behavior: "smooth" }); }} style={{ minHeight: 0, minWidth: 0, width: 64, height: PHONE.tap, padding: 0, display: "inline-grid", placeItems: "center", borderRadius: 22, ...props.style }}>
      <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 15l6-6 6 6" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" }} />
      </svg>
    </button>
  );
}

/**
 * A finger that begins on the cue's strip, or on the room left over it, takes the list along as one that begins on the
 * list does. Regression (a game's list by finger, 844x390, 2026-12-28): the lowest 90 px of what looks like the list, where
 * a thumb begins, did nothing.
 */
function takesAlong(el: HTMLElement, strip: () => HTMLElement | null, ax: Axis): () => void {
  const around = el.parentElement, client = ax === AXES.down ? "clientY" : "clientX";
  if (around === null) return () => {};
  let last: { readonly at: number; readonly when: number } | null = null, speed = 0;
  const begins = (e: TouchEvent) => {
    const t = e.touches[0]!, on = e.target as Node, under = strip()?.contains(on) === true || (on === around && t[client] >= el.getBoundingClientRect()[ax.to] - 1);
    last = e.touches.length === 1 && under ? { at: t[client], when: e.timeStamp } : null;
    speed = 0;
  };
  const moves = (e: TouchEvent) => {
    if (last === null) return;
    const now = e.touches[0]![client], by = last.at - now;
    speed = 0.7 * speed + 0.3 * (by / Math.max(8, e.timeStamp - last.when));
    last = { at: now, when: e.timeStamp };
    // Each of these would go on to the next whole piece (`standWhole`), which stands again once the list rests.
    if (el.style.scrollSnapType !== "") el.style.scrollSnapType = "none";
    el.scrollBy({ [ax.from]: by, behavior: "instant" });
  };
  // Let go of in the middle of a swipe, it runs on a little.
  const ends = () => {
    if (last !== null && Math.abs(speed) > 0.2) el.scrollBy({ [ax.from]: speed * 200, behavior: "smooth" });
    last = null;
  };
  around.addEventListener("touchstart", begins, { passive: true });
  around.addEventListener("touchmove", moves, { passive: true });
  for (const end of ["touchend", "touchcancel"] as const) around.addEventListener(end, ends);
  return () => {
    around.removeEventListener("touchstart", begins);
    around.removeEventListener("touchmove", moves);
    for (const end of ["touchend", "touchcancel"] as const) around.removeEventListener(end, ends);
  };
}

/**
 * The cue under the scrolling element `list` (its next sibling in a column): while more of it is below it leads on, and at the list's
 * end back to its beginning (`data-up` on the button, `data-scroll-end` on the strip). `foot`: on a
 * phone the list gives up its foot at rest so no control stands cut there (`footRoom`; a drawer's list asks it). Not
 * every list asks it: a picture with words that it hides wholly below the fold is read as clipped by the desk's
 * clipping verdict (gfx/facts.ts reads a picture before it reads a scroller), as the bench's
 * fence price was at 750x340. `bare`: the strip has no ground of its own, for a list as narrow as what it holds, where it
 * was a dark box round the button (the deck a card is taken out of, on a phone). `whole`: what of the list is never cut at
 * its foot, by its selector (a row of a list of words), at its top and where a press leads; while it is scrolled by hand its
 * rows go under the strip's edge as they come. `pieces`: what finds the list's pieces (its cards), each of which is seen
 * whole or not at all wherever the list rests, by hand too; a list has one of the two. A press goes on to the next of them, as it
 * does by rows of cards in a list that names neither (`onwards`).
 * Regression (a stall by finger, 2026-12-24, at 667 by 331): the list of her cards ended in the middle of a card's sentence.
 * `across`: the list is a row that scrolls to its right, and the cue stands at its right end; `whole` and `foot` are for one
 * that scrolls down. `wayUp`: the list has a way up of its own (`ScrollBack`), so at its end the cue is not seen: two alike would stand there.
 */
export function ScrollMore(props: { readonly list: RefObject<HTMLElement | null>; readonly name: string; readonly foot?: boolean; readonly bare?: boolean; readonly whole?: string; readonly pieces?: string; readonly across?: boolean; readonly wayUp?: true }) {
  const { whole, pieces } = props;
  const across = props.across === true, ax = AXES[across ? "across" : "down"];
  const [more, setMore] = useState(false);
  const [strip, setStrip] = useState(false);
  // The room given up at the list's foot (`footRoom`), held while the list is scrolled; in a list of what is never cut, while a press takes it on.
  const [given, setGiven] = useState(0);
  // Where the last press on the cue leads, and whether the list is on its way there.
  const led = useRef({ to: 0, goes: false });
  // When it last turned round, at the end of the list.
  const turned = useRef(0);
  const says = more ? (across ? "More to the right" : "More below") : across ? "Back to the start" : "Back to the top";
  const tip = useTip({ title: says, line: "Scroll, or press here." });
  // On a phone the press is a tap's size: the strip's whole height.
  const phone = useForm() === "phone";
  const h = phone ? PHONE_STRIP : STRIP;
  const gives = whole !== undefined || (phone && props.foot === true);
  const took = useRef<StripTook>(null);
  const drawn = useRef<HTMLDivElement>(null);
  const bare = (el: HTMLElement): number => {
    const style = drawn.current?.style;
    if (style === undefined) return overflow(reads(el, ax));
    const { display } = style;
    style.display = "none";
    const over = overflow(reads(el, ax));
    style.display = display;
    return over;
  };
  // Read on every render (the list's content may have changed), on each scroll and resize, and as a film in it ends (`landed`).
  const read = (el: HTMLElement) => {
    const on = moreBelow(el, ax);
    if (more && !on) turned.current = performance.now();
    setMore(on);
    const [stands, now] = stripStands(reads(el, ax), strip, gives ? given : 0, took.current, () => bare(el));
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
  // The wait for a list of pieces to come to rest, while it moves.
  const moves = useRef<ReturnType<typeof setTimeout> | null>(null);
  useLayoutEffect(() => {
    latest.current = { read, landed };
    const el = props.list.current;
    if (el === null) return;
    read(el);
    if (pieces !== undefined && moves.current === null) standWhole(el, pieces, ax);
  });
  useEffect(() => {
    const el = props.list.current;
    if (el === null) return;
    const rests = () => {
      moves.current = null;
      if (pieces !== undefined) standWhole(el, pieces, ax);
    };
    const onScroll = () => {
      latest.current.read(el);
      if (pieces !== undefined && moves.current === null) moveWhole(el, pieces, ax);
      if (moves.current !== null) clearTimeout(moves.current);
      moves.current = setTimeout(() => {
        // Not every phone's browser says that a scroll is over.
        if (!("onscrollend" in window)) led.current.goes = false;
        rests();
      }, RESTS);
    };
    const onSize = () => {
      latest.current.read(el);
      if (moves.current === null) rests();
    };
    const onLanded = () => latest.current.landed(el);
    const onEnd = () => {
      led.current.goes = false;
      latest.current.read(el);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", onEnd);
    for (const end of ENDS) el.addEventListener(end, onLanded);
    const ro = new ResizeObserver(onSize);
    ro.observe(el);
    const letGo = takesAlong(el, () => drawn.current, ax);
    return () => {
      letGo();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", onEnd);
      for (const end of ENDS) el.removeEventListener(end, onLanded);
      ro.disconnect();
      if (moves.current !== null) clearTimeout(moves.current);
      moves.current = null;
    };
  }, [props.list, pieces, ax]);
  if (!strip) return null;
  const room = gives && given > 0 ? { marginTop: given } : {};
  const size = across ? { width: h } : { height: h };
  return (
    <div ref={drawn} data-scroll-more={props.name} {...(more ? {} : { "data-scroll-end": "" })} style={{ flex: "none", ...size, ...room, display: "flex", alignItems: "center", justifyContent: "center", ...(props.bare === true ? {} : { background: "color-mix(in srgb, var(--ink) 82%, transparent)", borderTop: "var(--stroke-hair) dashed var(--paper)" }) }}>
      <button
        type="button"
        {...tip}
        tabIndex={-1}
        aria-label={says}
        data-control="scroll-more"
        {...(more ? {} : { "data-up": "" })}
        onClick={() => {
          const el = props.list.current;
          if (el === null) return;
          if (!more) {
            if (performance.now() - turned.current < TURNS) return;
            led.current = { to: 0, goes: true };
            el.scrollTo({ [ax.from]: 0, behavior: "smooth" });
            return;
          }
          // Pressed again on its way, it goes on from where it was heading. Regression (somebody new on a phone, 2026-12-24):
          // it was led on from where it was just then, so a quick second tap took it no further, or to the middle of a row.
          const from = led.current.goes ? led.current.to : el[ax.at];
          const { to, room } = whole === undefined ? { to: Math.min(from + onwards(el, pieces, ax, from), el[ax.holds] - el[ax.room]), room: null } : onToWhole(el, given, whole, from);
          led.current = { to, goes: true };
          if (room !== null) setGiven(room);
          el.scrollTo({ [ax.from]: to, behavior: "smooth" });
        }}
        style={{ minHeight: 0, minWidth: 0, width: phone && !across ? 64 : 44, height: phone ? PHONE.tap : 34, padding: 0, display: "inline-grid", placeItems: "center", borderRadius: phone ? 22 : 17, ...(!more && props.wayUp === true ? { visibility: "hidden" } : {}) }}
      >
        <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true" style={more ? {} : { rotate: "180deg" }}>
          <path d={ax.way} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" }} />
        </svg>
      </button>
    </div>
  );
}
