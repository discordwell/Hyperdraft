// The first seconds of a run: the man who lives under the fortieth floor hangs OUT OF ORDER on the lift, steps in, and it goes up with him; then one stands far
// enough back to see the two with their piano and the house they have to go up, and his light going up in it; then up its front, to the map. Whoever reads nothing
// has seen why they carry it, and who is the reason (../under.md; nobody is ever told it). Any press ends it. Whoever has seen it sees only the house, for as long
// as a page takes to turn.

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Size, SoundAsk } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { HIS, painted, whole } from "./art.tsx";
import { INK } from "./skin.tsx";
import { itself } from "./sound.ts";

/**
 * The painting (../art/street.py), and where in it things are: the middle of the lift, the hole its doors stand in (it leans, as the whole wall does) and the gap
 * between them, the nail over it, the upper of its two buttons, and the ground before it. `sign`: how large the sign is, and where in it its nail is.
 */
const STREET = { w: 1774, h: 887, lift: [262, 700], hole: [[229, 643], [377, 643], [356, 842], [208, 842]], gap: [303, 282], nail: [303, 633], sign: { w: 66, h: 78.5, nail: [35.4, 3.1] }, button: [406.5, 714], ground: 852 } as const;
/** What of the picture of the open lift is its cabin: from the left, from the top, how wide and how high, in shares. */
const CABIN = { x: 0.1, y: 0.098, w: 0.8, h: 0.87 } as const;
/** What he does at the lift, each from when to when, in ms: the sign goes up on its nail, the doors open, he goes in, they shut. */
const HE = { hangs: [0, 300], opens: [330, 560], goes: [560, 1240], shuts: [1270, 1560] } as const;
/** In ms: how long one looks at the lift, how long it takes to stand back, how long one looks up, and how long to go up. */
export const BEGINS = { lift: 1650, back: 1300, looks: 700, up: 700 } as const;
const LONG = BEGINS.lift + BEGINS.back + BEGINS.looks + BEGINS.up, SHORT = 260 + BEGINS.up;
/** The floors as they are painted over the lift, by the height at which each begins: his light is seen on one after the other, from `STARTS` on and each for `EACH` ms, so that whoever stands back has it in sight. */
const FLOORS = [597, 470, 363, 288, 232, 183, 146, 115, 90, 69, 52, 37, 24, 12, 1] as const, EACH = 110, STARTS = BEGINS.lift + 330;
/** The middle of the lift's shaft at a height of the painting: the house grows narrower the further up. */
const shaft = (y: number): number => ((left, right) => left + 0.172 * (right - left))(5 + (605 - y) * 1.04, 1700 - (605 - y) * 0.917);
/** What the rest of the house wanted taken up, beside the lift: each by its foot. */
const WAITS = [{ is: "foe.crate.sits", x: 404, y: 853, h: 36 }, { is: "relic.cage", x: 404, y: 820, h: 52 }, { is: "relic.rice", x: 420, y: 864, h: 25 }] as const;

const STYLE = `
@keyframes pid-swings { 0% { rotate: 0deg } 8% { rotate: 9deg } 24% { rotate: -7deg } 40% { rotate: 5.5deg } 56% { rotate: -4deg } 72% { rotate: 2.4deg } 87% { rotate: -1.1deg } 100% { rotate: 0deg } }
@keyframes pid-stands-back { from { transform: var(--near) } to { transform: var(--far) } }
html[data-turn-from="title"][data-turn-to="run"]:has([data-region="begins"])::view-transition-old(root) { animation: pid-gives-way var(--turn-ms) both; }
html[data-turn-from="title"][data-turn-to="run"]:has([data-region="begins"]) [data-region="app"] { animation: none; }
@keyframes pid-gives-way { to { opacity: 0 } }
@keyframes pid-looks-up { from { translate: 0 0; opacity: 1 } 70% { opacity: 1 } to { translate: 0 46%; opacity: 0 } }
@keyframes pid-sign-up { from { translate: 0 30px } to { translate: 0 0 } }
@keyframes pid-on-toes { from { scale: 1.05 .86 } 80% { scale: .99 1.01 } to { scale: 1 1 } }
@keyframes pid-is-gone { to { visibility: hidden } }
@keyframes pid-is-there { from { visibility: hidden } to { visibility: visible } }
@keyframes pid-door-opens { to { translate: var(--aside) 0 } }
@keyframes pid-door-shuts { from { translate: var(--aside) 0 } to { translate: 0 0 } }
@keyframes pid-goes-in { from { transform: translate(34px, 0) scale(1) } 25% { transform: translate(22px, -9px) scale(.965) rotate(-2.5deg) } 50% { transform: translate(8px, -4px) scale(.92) rotate(1.5deg) } 75% { transform: translate(-4px, -15px) scale(.88) rotate(-2deg) } to { transform: translate(-14px, -12px) scale(.86) } }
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
  if (p === null) return null;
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
      <Stands is="man.below.goes" x={(c[0] + d[0]) / 2 + 12} y={ground} style={{ animation: `${plays("pid-is-there", [HE.goes[0], HE.goes[0] + 1], "step-end")}, ${plays("pid-goes-in", HE.goes, "linear")}` }} />
      <div style={{ position: "absolute", inset: 0, clipPath: outline(hole) }}>
        {([[a, [gap[0], a[1]], [gap[1], d[1]], d], [[gap[0], a[1]], b, c, [gap[1], d[1]]]] as const).map((half, i) => (
          <div key={i} data-lift-door={i} style={{ position: "absolute", inset: 0, ["--aside" as string]: `${i === 0 ? -66 : 66}px`, animation: `${plays("pid-door-opens", HE.opens, "cubic-bezier(.5, 0, .3, 1)", "forwards")}, ${plays("pid-door-shuts", HE.shuts, "cubic-bezier(.5, 0, .5, 1)", "forwards")}` }}>
            <img src={house ?? undefined} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: STREET.w, height: STREET.h, maxWidth: "none", clipPath: outline(half) }} />
          </div>
        ))}
      </div>
      <Stands is="man.below.hangs" x={nail[0] - 2} y={ground} style={{ animation: `${plays("pid-on-toes", HE.hangs)}, ${plays("pid-is-gone", [HE.goes[0], HE.goes[0] + 1], "step-end", "forwards")}` }} />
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
  const { near, far } = looks(size), { sign, nail } = STREET, ms = (n: number): string => `${Math.round(n * pace)}ms`, all = long ? LONG : SHORT;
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
    <div data-region="begins" aria-hidden="true" onPointerDown={(e) => (e.stopPropagation(), e.preventDefault())} onClick={(e) => (e.stopPropagation(), over())} style={{ position: "absolute", inset: 0, zIndex: 40, overflow: "hidden", background: INK.sky, animation: `pid-looks-up ${ms(BEGINS.up)} cubic-bezier(.5, 0, .8, .5) ${ms(all - BEGINS.up)} both` }}>
      <style>{STYLE}</style>
      <div style={{ position: "absolute", left: 0, top: 0, width: STREET.w, height: STREET.h, transformOrigin: "0 0", willChange: "transform", ["--near" as string]: near, ["--far" as string]: far, ...moves }}>
        <img src={whole("bg.house") ?? undefined} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: STREET.w, height: STREET.h, maxWidth: "none" }} />
        <div style={{ position: "absolute", left: 376, top: 846, width: 78, height: 14, borderRadius: "50%", background: INK.shade, opacity: 0.6, filter: "blur(4px)", mixBlendMode: "multiply" }} />
        {WAITS.map((w) => <Stands key={w.is} {...w} />)}
        {long && <Rides ms={ms} />}
        <div style={{ position: "absolute", left: nail[0] - sign.nail[0], top: nail[1] - sign.nail[1], width: sign.w, height: sign.h, transformOrigin: `${sign.nail[0]}px ${sign.nail[1]}px`, filter: "drop-shadow(-1px 2px 0 rgb(40 34 60 / .45))", ...(long ? { animation: `pid-sign-up ${ms(HE.hangs[1])} ease-out both, pid-swings ${ms(2600)} ease-in-out ${ms(HE.goes[0] - 60)} forwards` } : {}) }}>
          <img src={whole("street.sign") ?? undefined} alt="" draggable={false} style={{ width: "100%", height: "100%", display: "block" }} />
          <span className="display" style={{ position: "absolute", left: "7%", top: "47%", width: "83%", rotate: "-9.4deg", textAlign: "center", fontSize: sign.w * 0.16, lineHeight: `${sign.w * 0.179}px`, fontWeight: 700, letterSpacing: ".02em", color: INK.lacquer }}>OUT OF<br />ORDER</span>
        </div>
      </div>
    </div>
  );
}

/** Its pictures are fetched while the first page is read: they come last in the row in which the rest is (ahead.ts). */
if (typeof Image !== "undefined" && typeof document !== "undefined") {
  const fetches = (): void => [whole("bg.house"), whole("street.sign"), ...["lift.open", "man.below.hangs", "man.below.goes"].map((n) => painted(n)?.url)].forEach((url) => url != null && (new Image().src = url));
  if (document.readyState === "complete") fetches();
  else addEventListener("load", fetches, { once: true });
}

/** Over the map as a run begins, while nothing has been done in it. Not on a page under test hooks, whose first press is the map's. */
export function Begins({ size, fresh }: { readonly size: Size; readonly fresh: boolean }) {
  const store = useStore(), { settings } = useSnap().shell, pace = levelOf(settings.motion) === "off" ? 0 : speedFactor[settings.speed];
  const [shows, set] = useState(() => fresh && pace > 0 && !hooked() && (store.currentSession()?.revision ?? 1) === 0);
  const [long] = useState(() => store.past.last.length === 0);
  return shows ? <Street size={size} long={long} pace={pace} over={() => set(false)} /> : null;
}
const hooked = (): boolean => typeof location !== "undefined" && ((said) => said.has("hooks") && !said.has("begins"))(new URLSearchParams(location.search));
