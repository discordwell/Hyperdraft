// The first seconds of a run: the man who lives under the fortieth floor hangs OUT OF ORDER on the lift, steps in, and it goes up with him; then one stands far
// enough back to see the two with their piano and the house they have to go up, and his light going up in it; then up its front, to the map. Whoever reads nothing
// has seen why they carry it, and who is the reason (../under.md; nobody is ever told it). Any press ends it. Whoever has seen it sees only the house, for as long
// as a page takes to turn.

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Settings, Size, SoundAsk } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { allHere, isHere } from "./ahead.ts";
import { HIS, NAIL, OutOfOrder, painted, whole } from "./art.tsx";
import { INK } from "./skin.tsx";
import { itself } from "./sound.ts";

/**
 * The painting (../art/street.py), and where in it things are: the middle of the lift, the hole its doors stand in (it leans, as the whole wall does) and the gap
 * between them, the nail on the wall over its frame, the upper of its two buttons, and the ground before it.
 */
const STREET = { w: 1774, h: 887, lift: [262, 700], hole: [[229, 643], [377, 643], [356, 842], [208, 842]], gap: [303, 282], nail: [303, 617], button: [406.5, 714], ground: 852 } as const;
/** How far to the right of the middle of him his hand with the nail is. */
const HAND = 19;
/** How wide his sign is in it, and how it swings once he has let go of it: by so many degrees, each at its share of the time. It hung so low that it lay over his face as he went in (12-24). */
export const SIGN = 60;
const SWINGS = [[0, 0], [8, 9], [24, -7], [40, 5.5], [56, -4], [72, 2.4], [87, -1.1], [100, 0]] as const;
/** How high he is as he reaches for the nail, and as he goes. */
const REACHES = 214, WALKS = 164;
/** His four steps into the lift, each at its share of the way: how far to the right and up, how much smaller, and how he leans. */
const STEPS = [[0, 34, 0, 0.96, 0], [25, 22, -7, 0.935, -2.5], [50, 8, -3, 0.91, 1.5], [75, -4, -12, 0.875, -2], [100, -14, -11, 0.855, 0]] as const;
/** In the painting: the lowest the sign comes, and the highest the top of his head, which is so far down his picture. */
export const CLEARS = ((lowest, highest) => ({ sign: lowest, head: highest }))(
  STREET.nail[1] + Math.max(...SWINGS.map(([, d]) => ((a) => SIGN * (1.19 - NAIL[1]) * Math.cos(a) + SIGN * Math.max(NAIL[0], 1 - NAIL[0]) * Math.sin(a))((Math.abs(d) * Math.PI) / 180))),
  Math.min(...STEPS.map(([, , up, k]) => STREET.ground + up - WALKS * k * (1 - 0.03))),
);
/** What of the picture of the open lift is its cabin: from the left, from the top, how wide and how high, in shares. */
const CABIN = { x: 0.1, y: 0.075, w: 0.697, h: 0.88 } as const;
/** What he does at the lift, each from when to when, in ms: the sign goes up on its nail, the doors open, he goes in, they shut. */
const HE = { hangs: [0, 300], opens: [330, 560], goes: [560, 1240], shuts: [1270, 1560] } as const;
/** How the look goes up at the end: the street sinks out of the page and the house of the map comes down from over it, one movement. The street alone sank by a third, and the map was suddenly there (a marker, 12-24). */
const RISES = "cubic-bezier(.6, 0, .2, 1)";
/** In ms: how long one looks at the lift, how long it takes to stand back, how long one looks up, and how long to go up. */
export const BEGINS = { lift: 1650, back: 1300, looks: 650, up: 850 } as const;
const LONG = BEGINS.lift + BEGINS.back + BEGINS.looks + BEGINS.up, SHORT = 260 + BEGINS.up;
/** The floors as they are painted over the lift, by the height at which each begins: his light is seen on one after the other, from `STARTS` on and each for `EACH` ms, so that whoever stands back has it in sight. */
const FLOORS = [597, 470, 363, 288, 232, 183, 146, 115, 90, 69, 52, 37, 24, 12, 1] as const, EACH = 110, STARTS = BEGINS.lift + 330;
/** The middle of the lift's shaft at a height of the painting: the house grows narrower the further up. */
const shaft = (y: number): number => ((left, right) => left + 0.172 * (right - left))(5 + (605 - y) * 1.04, 1700 - (605 - y) * 0.917);
/** What the rest of the house wanted taken up, beside the lift: each by its foot. */
const WAITS = [{ is: "foe.crate.sits", x: 404, y: 853, h: 36 }, { is: "relic.cage", x: 404, y: 820, h: 52 }, { is: "relic.rice", x: 420, y: 864, h: 25 }] as const;

const STYLE = `
@keyframes pid-swings { ${SWINGS.map(([at, d]) => `${at}% { rotate: ${d}deg }`).join(" ")} }
@keyframes pid-stands-back { from { transform: var(--near) } to { transform: var(--far) } }
html[data-turn-from="title"][data-turn-to="run"]:has([data-region="begins"])::view-transition-old(root) { animation: pid-gives-way var(--turn-ms) both; }
html[data-turn-from="title"][data-turn-to="run"]:has([data-region="begins"]) [data-region="app"] { animation: none; }
@keyframes pid-gives-way { to { opacity: 0 } }
@keyframes pid-looks-up { to { translate: 0 100% } }
@keyframes pid-map-comes { from { translate: 0 -100% } to { translate: 0 0 } }
@keyframes pid-sign-up { from { translate: 0 30px } to { translate: 0 0 } }
@keyframes pid-on-toes { from { scale: 1.05 .86 } 80% { scale: .99 1.01 } to { scale: 1 1 } }
@keyframes pid-is-gone { to { visibility: hidden } }
@keyframes pid-is-there { from { visibility: hidden } to { visibility: visible } }
@keyframes pid-door-opens { to { translate: var(--aside) 0 } }
@keyframes pid-door-shuts { from { translate: var(--aside) 0 } to { translate: 0 0 } }
@keyframes pid-goes-in { ${STEPS.map(([at, x, y, k, d]) => `${at}% { transform: translate(${x}px, ${y}px) scale(${k}) rotate(${d}deg) }`).join(" ")} }
@keyframes pid-lights { from { opacity: 0 } to { opacity: 1 } }
@keyframes pid-passes { 0% { opacity: 0 } 18%, 62% { opacity: 1 } 100% { opacity: 0 } }
`;

/** Where the picture lies on the page: all of it seen, with its foot at the page's; and so near that the lift fills it. */
function looks({ w, h }: Size): { readonly near: string; readonly far: string } {
  const far = Math.max(w / STREET.w, h / STREET.h), near = Math.max(far * 1.6, (h * 0.8) / 235), [x, y] = STREET.lift;
  const at = (k: number, cx: number, cy: number): string => `translate(${Math.min(0, Math.max(w - STREET.w * k, w / 2 - cx * k)).toFixed(1)}px, ${Math.min(0, Math.max(h - STREET.h * k, h / 2 - cy * k)).toFixed(1)}px) scale(${k.toFixed(4)})`;
  return { near: at(near, x, y + 25), far: at(far, 830, STREET.h) };
}

/** Somebody or something in the street, on his feet: `x`, `y` where they are. */
function Stands({ is, x, y, h, style }: { readonly is: string; readonly x: number; readonly y: number; readonly h?: number; readonly style?: CSSProperties }) {
  const p = painted(is);
  // What the street can be seen without is not there where it has not come.
  if (p === null || !isHere(p.url)) return null;
  const high = h ?? p.h, wide = (p.w / p.h) * high;
  return <img src={p.url} data-in-street={is} alt="" draggable={false} style={{ position: "absolute", left: x - wide / 2, top: y - high, width: wide, height: high, maxWidth: "none", transformOrigin: "50% 100%", ...style }} />;
}

const outline = (at: readonly (readonly [number, number])[]): string => `polygon(${at.map(([x, y]) => `${x}px ${y}px`).join(", ")})`;
/** The lift with its doors open, he in it, and the doors: two halves of the painting itself. `ms` says a time of this scene as the page's clock has it. */
function Rides({ ms }: { readonly ms: (n: number) => string }) {
  const { hole, gap, nail, button, ground } = STREET, [a, b, c, d] = hole, lift = painted("lift.open"), house = whole("bg.house");
  const plays = (name: string, [from, to]: readonly [number, number], how = "ease-in-out", fill = "both"): string => `${name} ${ms(to - from)} ${how} ${ms(from)} ${fill}`;
  /** The hole leans to the left by so much on its way down. */
  const lean = (d[0] - a[0]) / (d[1] - a[1]), wide = b[0] - a[0], high = d[1] - a[1];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, clipPath: outline(hole), background: INK.hole }}>
        {lift !== null && <div style={{ position: "absolute", left: a[0], top: a[1], width: wide, height: high, overflow: "hidden", transformOrigin: "0 0", transform: `skewX(${(Math.atan(lean) * 180) / Math.PI}deg)` }}><img src={lift.url} alt="" draggable={false} style={{ position: "absolute", maxWidth: "none", width: wide / CABIN.w, height: high / CABIN.h, left: (-CABIN.x * wide) / CABIN.w, top: (-CABIN.y * high) / CABIN.h }} /></div>}
      </div>
      <Stands is="man.below.goes" x={(c[0] + d[0]) / 2 + 12} y={ground} style={{ scale: "-1 1", animation: `${plays("pid-is-there", [HE.goes[0], HE.goes[0] + 1], "step-end")}, ${plays("pid-goes-in", HE.goes, "linear")}` }} />
      <div style={{ position: "absolute", inset: 0, clipPath: outline(hole) }}>
        {([[a, [gap[0], a[1]], [gap[1], d[1]], d], [[gap[0], a[1]], b, c, [gap[1], d[1]]]] as const).map((half, i) => (
          <div key={i} data-lift-door={i} style={{ position: "absolute", inset: 0, ["--aside" as string]: `${i === 0 ? -66 : 66}px`, animation: `${plays("pid-door-opens", HE.opens, "cubic-bezier(.5, 0, .3, 1)", "forwards")}, ${plays("pid-door-shuts", HE.shuts, "cubic-bezier(.5, 0, .5, 1)", "forwards")}` }}>
            <img src={house ?? undefined} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: STREET.w, height: STREET.h, maxWidth: "none", clipPath: outline(half) }} />
          </div>
        ))}
      </div>
      <Stands is="man.below.hangs" x={nail[0] - HAND} y={ground} h={REACHES} style={{ animation: `${plays("pid-on-toes", HE.hangs)}, ${plays("pid-is-gone", [HE.goes[0], HE.goes[0] + 1], "step-end", "forwards")}` }} />
      {/* It is on its way up, and he with it. */}
      <div style={{ position: "absolute", left: button[0] - 7, top: button[1] - 7, width: 14, height: 14, borderRadius: "50%", background: HIS, boxShadow: `0 0 12px 6px ${HIS}`, animation: plays("pid-lights", [HE.shuts[0], HE.shuts[0] + 90]) }} />
      {FLOORS.slice(0, -1).map((y, i) => ((tall) => (
        <div key={y} data-his-light={i} style={{ position: "absolute", left: shaft(y) - tall * 0.3, top: y - tall * 0.93, width: tall * 0.6, height: tall * 0.86, borderRadius: tall * 0.05, background: HIS, boxShadow: `0 0 ${Math.min(14, tall * 0.35)}px ${Math.min(6, tall * 0.18)}px ${HIS}`, opacity: 0, animation: `pid-passes ${ms(EACH * 1.7)} linear ${ms(STARTS + EACH * i)} both` }} />
      ))(Math.max(7, (y - FLOORS[i + 1]!) * 0.74)))}
    </>
  );
}

/** `over`: it is seen, or was ended by a press. */
function Street({ size, long, pace, over }: { readonly size: Size; readonly long: boolean; readonly pace: number; readonly over: () => void }) {
  const { near, far } = looks(size), { nail } = STREET, ms = (n: number): string => `${Math.round(n * pace)}ms`, all = long ? LONG : SHORT;
  const done = useRef(over);
  done.current = over;
  useEffect(() => {
    // The nail, the sign that swings, the doors, his four steps, the doors and the bell, and it goes.
    const heard: readonly SoundAsk[] = [{ sound: "press", after: HE.hangs[1], gain: 2 }, ...[180, 640, 1120].map((after, i) => ({ sound: "slips", after: HE.hangs[1] + after, gain: -3 * i, rate: 1.25 - 0.08 * i })), { sound: "lift.opens", after: HE.opens[0], rate: 0.9 }, { sound: "lift.opens", after: HE.shuts[0], rate: 0.8 }, { sound: "note.5", after: HE.shuts[1], gain: -4 }, { sound: "lift.rises", after: BEGINS.lift - 40 }];
    if (long) itself(...heard.map((a) => ({ ...a, after: (a.after ?? 0) * pace })));
    const at = setTimeout(() => done.current(), all * pace);
    // The press that ends it does nothing else: under it are the doors of the first floor.
    const ends = (e: Event): void => (e.stopPropagation(), e.preventDefault(), done.current());
    addEventListener("keydown", ends, true);
    return () => (clearTimeout(at), removeEventListener("keydown", ends, true));
  }, [long, all, pace]);
  const moves: CSSProperties = long ? { transform: near, animation: `pid-stands-back ${ms(BEGINS.back)} cubic-bezier(.55, 0, .15, 1) ${ms(BEGINS.lift)} both` } : { transform: far };
  return (
    <div data-region="begins" aria-hidden="true" onPointerDown={(e) => (e.stopPropagation(), e.preventDefault())} onClick={(e) => (e.stopPropagation(), over())} style={{ position: "absolute", inset: 0, zIndex: 40, overflow: "hidden", background: INK.sky, animation: `pid-looks-up ${ms(BEGINS.up)} ${RISES} ${ms(all - BEGINS.up)} both` }}>
      <style>{`${STYLE} [data-region="run"]:has(> [data-region="begins"]) > :not([data-region="begins"], style) { animation: pid-map-comes ${ms(BEGINS.up)} ${RISES} ${ms(all - BEGINS.up)} both; }`}</style>
      <div style={{ position: "absolute", left: 0, top: 0, width: STREET.w, height: STREET.h, transformOrigin: "0 0", willChange: "transform", ["--near" as string]: near, ["--far" as string]: far, ...moves }}>
        <img src={whole("bg.house") ?? undefined} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: STREET.w, height: STREET.h, maxWidth: "none" }} />
        <div style={{ position: "absolute", left: 376, top: 846, width: 78, height: 14, borderRadius: "50%", background: INK.shade, opacity: 0.6, filter: "blur(4px)", mixBlendMode: "multiply" }} />
        {WAITS.map((w) => <Stands key={w.is} {...w} />)}
        {long && <Rides ms={ms} />}
        <OutOfOrder w={SIGN} style={{ left: nail[0] - SIGN * NAIL[0], top: nail[1] - SIGN * NAIL[1], ...(long ? { animation: `pid-sign-up ${ms(HE.hangs[1])} ease-out both, pid-swings ${ms(2600)} ease-in-out ${ms(HE.goes[0] - 60)} forwards` } : {}) }} />
      </div>
    </div>
  );
}

/** The pictures it can't be seen without, which are fetched before every other (ahead.ts): he and his lift too for whoever sees it the first time. */
const needs = (long: boolean): readonly string[] => [whole("bg.house"), whole("street.sign"), ...(long ? ["lift.open", "man.below.hangs", "man.below.goes"].map((n) => painted(n)?.url) : [])].filter((url) => url != null);
const drawable = (long: boolean): boolean => needs(long).every(isHere);

/** How long the street stands alone before the map is drawn under it, in ms: he has hung the sign by then, and the map is not seen for three seconds yet. */
const ALONE = 400;
type Opening = { readonly long: boolean; readonly pace: number; readonly over: () => void };
const paceOf = ({ motion, speed }: Settings): number => (hooked() || levelOf(motion) === "off" ? 0 : speedFactor[speed]);
/**
 * What a press that begins a run waits for: the pictures of its street, while the key stays down. Nothing where the run begins on its map.
 * Regression (12-24, a line of 0.2 MB a second): it began at the press, and for six seconds one saw a black slab and a yellow box.
 */
export const streetComes = (long: boolean, settings: Settings): Promise<void> => (paceOf(settings) === 0 || drawable(long) ? Promise.resolve() : allHere(needs(long)));
/**
 * Whether a run begins in the street, over its map, while nothing has been done in it, and its pictures are here: it is left out where they are not. Not on a page under test hooks, whose first press is the
 * map's. `alone`: the map is not to be drawn yet. Both at once took twice as long to draw, and the first page stood still for it (12-24).
 */
export function useBegins(fresh: boolean): { readonly opening: Opening | null; readonly alone: boolean } {
  const store = useStore(), { settings } = useSnap().shell, pace = paceOf(settings);
  const [long] = useState(() => store.past.last.length === 0);
  const [shows, set] = useState(() => fresh && pace > 0 && (store.currentSession()?.revision ?? 1) === 0 && drawable(long)), [alone, joins] = useState(shows && long);
  useEffect(() => {
    if (!alone) return;
    const at = setTimeout(() => joins(false), ALONE);
    return () => clearTimeout(at);
  }, [alone]);
  return { opening: shows ? { long, pace, over: () => set(false) } : null, alone: alone && shows };
}
export const Begins = ({ size, opening }: { readonly size: Size; readonly opening: Opening | null }) => (opening === null ? null : <Street size={size} {...opening} />);
const hooked = (): boolean => typeof location !== "undefined" && ((said) => said.has("hooks") && !said.has("begins"))(new URLSearchParams(location.search));
