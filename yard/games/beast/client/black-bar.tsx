// How a card of his is made better (the coordinator, 2026-12-23): "THE BLACK BAR COMES OFF". The card is a page of the
// Foundation's files with a black bar over all that is new on it; Ruth takes the bar by a corner and pulls it off, and under
// it stands why this card is the better one. Drawn here as shapes by the time alone, so any moment of it can be drawn: on
// her page (study.tsx) with her hand, and in a fight without it, where nobody is by to pull (`BarOff`).

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { run } from "./door.tsx";
import { PALETTE } from "./skin.tsx";
import { ease, swell } from "./skin/foe-pose.ts";
import { STOPS } from "./stops.ts";

/** The strip's face, its back with the paper it took along, and the light on its edge. */
const TAPE = { face: "#141a1c", back: "#d9d3bd", shine: "#46545a" } as const;
/** Her hand: its skin, and the cuff and the sleeve of her cardigan (skin/enter_key.ts has the same). */
const HERS = { skin: "#f6c9a4", cuff: "#829ade", knit: PALETTE.slate } as const;

type Point = readonly [number, number];
const { min, max, sin, cos, exp, PI } = Math;
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const share = (t: number, from: number, to: number): number => min(1, max(0, (t - from) / (to - from)));
const shape = (points: readonly Point[]): string => (points.length === 0 ? "" : `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`);

// ---- where the bars lie ---------------------------------------------------------------------------------------------------

/** How far a bar lies over what it hides at its ends, the least it is wide (under that there is nothing to take hold of), and the space of a word. */
const OVER = 3, LEAST = 22, SPACE = 8;

/** A bar over each line of all that is marked new on a card (`readAgainst`), in the card's own px (it is `w` wide): its words from the first on, then its Loud number. */
export function barsOver(card: HTMLElement, w: number): readonly Rect[] {
  const was = card.style.transform;
  card.style.transform = "none";
  const on = card.getBoundingClientRect(), k = on.width / w || 1;
  const news = [...card.querySelectorAll(".card-new"), ...card.querySelectorAll("[data-loud][data-new]")], lines: { left: number; right: number; top: number; bottom: number }[] = [];
  for (const r of news.flatMap((el) => [...(el.getClientRects?.() ?? [])])) {
    if (r.width < 2) continue;
    // What is new side by side on a line is under one bar.
    const beside = lines.find((l) => Math.abs(l.top - r.top) < r.height / 2 && r.left < l.right + SPACE * k && r.right > l.left - SPACE * k);
    if (beside === undefined) lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    else Object.assign(beside, { left: min(beside.left, r.left), right: max(beside.right, r.right), top: min(beside.top, r.top), bottom: max(beside.bottom, r.bottom) });
  }
  const bars = lines.map((l): Rect => {
    const wide = max(LEAST, (l.right - l.left) / k + 2 * OVER);
    return { x: ((l.left + l.right) / 2 - on.left) / k - wide / 2, y: (l.top - on.top) / k, w: wide, h: (l.bottom - l.top) / k };
  });
  card.style.transform = was;
  // A card too small for its words has one across its foot, where its numbers are.
  const h = on.height / k;
  return news.length > 0 ? bars : [{ x: w * 0.06, y: h * 0.66, w: w * 0.88, h: h * 0.2 }];
}

/** When each of `n` bars is taken and is off, all of them inside `from` to `to`: one after another, the next begun before the last is quite off. */
export function pullsOf(n: number, from: number, to: number): readonly { readonly from: number; readonly to: number }[] {
  const long = (to - from) * (n <= 1 ? 1 : n === 2 ? 0.68 : 0.5), step = n <= 1 ? 0 : (to - from - long) / (n - 1);
  return Array.from({ length: n }, (_, i) => ({ from: from + i * step, to: from + i * step + long }));
}

// ---- a strip ----------------------------------------------------------------------------------------------------------------

/** Pieces of each colour, as paths. `end`: where it is held. */
type Strip = { readonly face: string; readonly back: string; readonly shade: string; readonly end: Point };
const PIECES = 14;
/** How much of a strip's height off the paper is seen as height on the page. */
const TILT = 0.8;

/**
 * A bar that is off the paper up to `off` of its length, from its left end on: what is off turns up at the fold and back
 * over the rest, by `turn` in all and the slower the larger `bend`. `long`: how long the piece that is off is drawn.
 */
function peeled(b: Rect, off: number, turn: number, bend: number, long: number): Strip {
  const fold = b.x + b.w * off, corner = b.h * 0.45 * (1 - off), step = long / PIECES;
  const edge = (y: number, at: number): { readonly points: readonly Point[]; readonly under: readonly Point[] } => {
    const points: Point[] = [[at, y]], under: Point[] = [[at, y]];
    let x = at, z = 0;
    for (let i = 0; i < PIECES; i++) {
      const a = turn * (1 - exp((-(i + 0.5) * step) / bend));
      x -= cos(a) * step;
      z += sin(a) * step;
      points.push([x, y - TILT * z]);
      under.push([x + 0.3 * z, y + 0.22 * z]);
    }
    return { points, under };
  };
  const top = edge(b.y, fold - corner), foot = edge(b.y + b.h, fold + corner);
  // Its back is seen from where it stands up on.
  const stands = [...Array(PIECES).keys()].find((i) => turn * (1 - exp((-(i + 0.5) * step) / bend)) > 1.15) ?? PIECES;
  const part = (from: number, to: number): string => (to <= from ? "" : shape([...top.points.slice(from, to + 1), ...foot.points.slice(from, to + 1).reverse()]));
  const [a, z] = [top.points[PIECES]!, foot.points[PIECES]!];
  return { face: part(0, stands), back: part(stands, PIECES), shade: shape([...top.under, ...[...foot.under].reverse()]), end: [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2] };
}

/** What still lies of it: to its torn end. */
function lies(b: Rect, off: number): string {
  if (off >= 1) return "";
  const x = b.x + b.w * off, corner = b.h * 0.45 * (1 - off) * (off > 0 ? 1 : 0), r = b.x + b.w, n = 4;
  return shape([[min(r, x - corner), b.y], ...Array.from({ length: n + 1 }, (_, i): Point => [r - (i % 2 === 0 ? 0 : 2.4), b.y + (b.h * i) / n]), [min(r, x + corner), b.y + b.h]]);
}

/** A strip in the air, held at `at`: `long` and `high`, hanging by `way` (0: to the right, a quarter turn: down) and curling by `curl` in all. */
function loose(at: Point, long: number, high: number, way: number, curl: number): Omit<Strip, "shade" | "end"> {
  const one: Point[] = [], other: Point[] = [];
  let [x, y] = at;
  for (let i = 0; i <= PIECES; i++) {
    const a = way + curl * (i / PIECES) ** 1.5, [nx, ny] = [-sin(a) * (high / 2), cos(a) * (high / 2)];
    one.push([x + nx, y + ny]);
    other.push([x - nx, y - ny]);
    x += (cos(a) * long) / PIECES;
    y += (sin(a) * long) / PIECES;
  }
  const at2 = Math.round(PIECES * 0.62), part = (from: number, to: number): string => shape([...one.slice(from, to + 1), ...other.slice(from, to + 1).reverse()]);
  return { face: part(0, at2), back: part(at2, PIECES) };
}

// ---- the whole of it ------------------------------------------------------------------------------------------------------

/** When each thing comes, in ms: the bar is taken hold of, sticks at its end, lets go; it is shaken off her finger (absent: nobody pulls, and it flies off); all of it is gone. */
export type Pulls = { readonly peels: number; readonly sticks: number; readonly snaps: number; readonly shakes?: number; readonly gone: number };
/** How much of a bar is off as it sticks. */
const STICKS = 0.88;
/** A strip is drawn at least so long once it is off: a bar over one number would be over before it is seen. */
const LONG = 58;
/** One shake of her hand, and how long a strip that flies off by itself is seen. */
const SHAKE_MS = 82, FLIES_MS = 260;

/** All that is drawn at a moment: every colour's path, where her fingers are, and how far each bar is off. */
type Moment = Strip & { readonly lying: string; readonly bright: string; readonly glow: number; readonly snap: string; readonly fades: number };

/** The bars `t` ms in. The last of them sticks, and goes with her finger once it is off; those before it, and all where nobody pulls, fly by themselves. */
export function barsAt(bars: readonly Rect[], t: number, at: Pulls, u = 1): Moment {
  const pulls = pullsOf(bars.length, at.peels, at.sticks), m = { face: "", back: "", shade: "", lying: "", bright: "", snap: "" };
  let end: Point = [0, 0], fades = 1;
  const adds = (x: Partial<typeof m>): void => {
    for (const [name, d] of Object.entries(x)) m[name as keyof typeof m] += d;
  };
  for (const [i, b] of bars.entries()) {
    const last = i === bars.length - 1, { from, to } = pulls[i]!, gone = last ? at.snaps : to, long = max(b.w, LONG * u);
    const pulled = share(t, from, to) ** 1.5, off = !last ? pulled : t < gone ? STICKS * pulled : 1;
    adds({ lying: lies(b, off), ...(off > 0 ? { bright: `M${b.x} ${b.y}h${b.w * off}v${b.h}h${-b.w * off}Z` } : {}) });
    // Stuck at its last end it is pulled straight, and a little longer than it is.
    const taut = last ? ease(t, at.sticks - 20, gone) : 0;
    let hand: Point;
    if (t < gone) {
      const { face, back, shade, end: held } = peeled(b, max(0.02, off), mix(mix(0.9, 2.5, ease(pulled, 0, 0.35)), 2.15, taut), mix(13, 3, taut), long * max(0.06, off) * (1 + 0.16 * taut));
      if (t >= from) adds({ face, back, shade });
      hand = held;
    } else {
      const ms = t - gone, s = ms / 1000, [x, y] = last ? peeled(b, STICKS, 2.15, 3, long * STICKS * 1.16).end : peeled(b, 1, 2.5, 13, long).end;
      if (!last || at.shakes === undefined) {
        if (ms < FLIES_MS) adds(loose([x + 260 * u * s, y - 330 * u * s + 1500 * u * s * s], long * 0.8, b.h, 2.4 + 16 * s, 2.2));
        hand = [x, y];
      } else {
        // Her hand flies on with it, and shakes: it hangs on, and is off at the second.
        const flung = ease(ms, 0, 70), shaken = share(t, at.shakes, at.shakes + 2 * SHAKE_MS), wags = shaken > 0 && shaken < 1 ? sin(shaken * 4 * PI) : 0;
        const drops = max(0, t - at.shakes - 1.6 * SHAKE_MS) / 1000;
        hand = [x + 34 * flung + 17 * wags, y - 26 * flung + 5 * Math.abs(wags)];
        adds(loose(drops > 0 ? [x + 48 + 240 * drops, y - 26 - 120 * drops + 1500 * drops * drops] : hand, long, b.h, mix(-0.4, 1.7, ease(ms, 0, 90)) - 0.9 * wags - 9 * drops, 1.1 + 0.9 * wags + 4 * drops));
        fades = 1 - ease(t, at.gone - 70, at.gone);
      }
      // Where it let go.
      if (last && ms < 110) {
        const out = ms / 110, [cx, cy] = [b.x + b.w, b.y + b.h / 2];
        for (const a of [-1.1, -0.35, 0.4]) adds({ snap: `M${cx + cos(a) * (6 + 12 * out)} ${cy + sin(a) * (6 + 12 * out)}L${cx + cos(a) * (12 + 20 * out ** 0.5)} ${cy + sin(a) * (12 + 20 * out ** 0.5)}` });
      }
    }
    // Her fingers go on to the next as it is taken.
    const goes = i === 0 ? 1 : ease(t, from - 1, from + 40);
    end = [mix(end[0], hand[0], goes), mix(end[1], hand[1], goes)];
  }
  return { ...m, end, fades, glow: swell(t, at.peels, at.snaps, at.snaps + 260) };
}

/** Her hand, its finger and thumb together at 0, 0, its arm out to the upper right. */
function Hand() {
  const line = (d: string, wide: number, fill: string) => (
    <>
      <path d={d} fill="none" stroke={PALETTE.ink} strokeWidth={wide + 5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={fill} strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  return (
    <>
      {line("M78 -58L1000 -746", 38, HERS.knit)}
      {line("M60 -45L74 -55.500", 40, HERS.cuff)}
      {/* Three fingers drawn in, clear of what she pulls; then her palm, and the thumb and the finger that hold it. */}
      {line("M60 -26Q50 -12 38 -10", 10, HERS.skin)}
      {line("M54 -28Q42 -16 30 -14", 10, HERS.skin)}
      {line("M46 -34L56 -41", 32, HERS.skin)}
      {line("M36 -24Q20 -18 3 1", 11, HERS.skin)}
      {line("M38 -48Q14 -48 1 -6", 11, HERS.skin)}
      <path d="M38 -46L48 -32M36 -24L50 -28" fill="none" stroke={HERS.skin} strokeWidth={11} strokeLinecap="round" />
    </>
  );
}

/** Her highlighter, its tip at 0, 0. */
const PEN = "M0 0L10 -7L58 -40L69 -24L16 6Z";

/** The bars and all that comes with them, over the card, in the card's own px. What moves them is `drawBars`. */
export function BlackBars(props: { readonly w: number; readonly h: number; /** Nobody is by to pull them. */ readonly alone?: boolean }) {
  const edge = { stroke: PALETTE.ink, strokeWidth: 1.4, strokeLinejoin: "round" } as const;
  return (
    <svg data-black-bars="" aria-hidden="true" width={props.w} height={props.h} viewBox={`0 0 ${props.w} ${props.h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <path data-bar="lying" fill={TAPE.face} />
      <path data-bar="shade" fill={PALETTE.ink} opacity={0.24} />
      <path data-bar="snap" fill="none" stroke={PALETTE.ink} strokeWidth={3} strokeLinecap="round" />
      <g data-bar="strip">
        <path data-bar="back" fill={TAPE.back} {...edge} />
        <path data-bar="face" fill={TAPE.face} {...edge} stroke={TAPE.shine} />
      </g>
      {props.alone !== true && (
        <>
          <g data-bar="pen" visibility="hidden">
            <path d={PEN} fill={PALETTE.lemon} stroke={PALETTE.ink} strokeWidth={3} strokeLinejoin="round" />
            <path d="M0 0L10 -7L16 6Z" fill={PALETTE.highlight} stroke={PALETTE.ink} strokeWidth={2.4} strokeLinejoin="round" />
          </g>
          <g data-bar="hand" visibility="hidden">
            <Hand />
          </g>
        </>
      )}
    </svg>
  );
}

/** On the file's page what is new is said by the bar and the light under it alone: the marks of the page of cards are off it. */
const PLAIN = "[data-file] .card-new { background: none; box-shadow: none; } [data-file] [data-loud][data-new] { box-shadow: none !important; }";

/** What is new, lit as the bar goes off it: under the bars, over the card's words (in a `data-file`). */
export function Bright(props: { readonly w: number; readonly h: number }) {
  return (
    <svg data-bright="" aria-hidden="true" width={props.w} height={props.h} viewBox={`0 0 ${props.w} ${props.h}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", mixBlendMode: "multiply" }}>
      <style>{PLAIN}</style>
      <path data-bar="stroke" fill={PALETTE.highlight} />
      <path data-bar="bright" fill={PALETTE.lemon} />
    </svg>
  );
}

/** Draws a moment of it into `BlackBars` and `Bright` under `el`. `u`: how large the card is, for her hand and the least of a strip. */
export function drawBars(el: Element, bars: readonly Rect[], t: number, at: Pulls, u = 1): void {
  const m = barsAt(bars, t, at, u), of = (name: string): Element | null => el.querySelector(`[data-bar="${name}"]`);
  for (const name of ["lying", "shade", "snap", "back", "face", "bright"] as const) of(name)?.setAttribute("d", m[name]);
  of("strip")?.setAttribute("opacity", String(m.fades));
  of("bright")?.setAttribute("opacity", String(m.glow));
  const hand = of("hand"), pen = of("pen"), first = bars[0];
  if (hand === null || pen === null || first === undefined) return;
  // Her highlighter runs up to the first of them, is stopped by it, and is gone.
  const { reads, stops } = STOPS.betters, runs = ease(t, reads, stops), back = ease(t, stops, stops + 90), foot = first.y + first.h * 0.62;
  const tip = first.x - 46 * (1 - runs) - 16 * back;
  const starts = min(first.x - 4, max(8, first.x - 46));
  of("stroke")?.setAttribute("d", t < reads || t >= at.snaps + 260 ? "" : `M${starts} ${first.y + 1}H${max(starts, min(first.x, tip + (back > 0 ? 16 : 0)))}V${first.y + first.h - 1}H${starts}Z`);
  pen.setAttribute("visibility", t >= reads - 40 && back < 1 ? "visible" : "hidden");
  pen.setAttribute("opacity", String(min(ease(t, reads - 40, reads), 1 - ease(back, 0.5, 1))));
  pen.setAttribute("transform", `translate(${tip} ${foot - 34 * back}) rotate(${180 + 62 - 26 * back}) scale(${u})`);
  // Her hand is at its corner as the pen goes, and leaves once her finger is free.
  const comes = ease(t, stops - 30, at.peels - 8), leaves = ease(t, at.gone - 110, at.gone), far = 1 - comes + leaves;
  hand.setAttribute("visibility", comes > 0 && leaves < 1 ? "visible" : "hidden");
  hand.setAttribute("transform", `translate(${m.end[0] + 190 * far} ${m.end[1] - 142 * far}) scale(${0.86 * u})`);
}

/** How far the card is lifted by its corner as the bar sticks, 0 to 1, and how it falls back. */
export const tugged = (t: number, at: Pulls): number => (t < at.snaps ? ease(t, at.sticks - 30, at.snaps) : -0.55 * exp(-(t - at.snaps) / 45) * cos((t - at.snaps) / 16));

// ---- off her page -----------------------------------------------------------------------------------------------------------

/** The width of a card whose bars are drawn as they are given here (study.tsx `STUDY_MOST`). */
const FULL = 240;
/** The same off her page, where nobody pulls: in ms from its start. */
export const ALONE: Pulls = { peels: 90, sticks: 330, snaps: 380, gone: 640 };

/**
 * A card made better in a fight: `host` holds its better face, read against what it was, and the bars come off it, `after`
 * ms on, by the page's clock and at the player's speed (`rate`), with their sound. `flies`: the card, where it comes flying
 * to this place: its bars are on it as it lands, and come off from then.
 */
function useBarsOff(host: RefObject<HTMLElement | null>, w: number, after: number, rate: number, flies: number | undefined): void {
  const store = useStore();
  useLayoutEffect(() => {
    const el = host.current;
    if (el === null || rate === 0) return;
    let bars: readonly Rect[] = [], sounds = true, lands = 0;
    return run(store.clock, (ms) => {
      const flying = flies !== undefined && store.fx.flying(flies);
      if (flying) lands = ms;
      for (const drawn of el.querySelectorAll<SVGElement>("[data-black-bars], [data-bright]")) drawn.style.visibility = flying ? "hidden" : "";
      const t = (ms - lands) / rate - after;
      if (sounds && t >= ALONE.peels) {
        sounds = false;
        store.send({ kind: "local", msg: { t: "heard", what: "betters" } });
      }
      if (t < ALONE.peels) bars = barsOver(el, w);
      drawBars(el, bars, t, ALONE, w / FULL);
      return t < ALONE.gone;
    });
  }, [store, host, w, after, rate, flies]);
}

/** The sound of it alone, on a page that draws no card played (phone/play.tsx). */
export function useBetterHeard(better: number | null): void {
  const store = useStore();
  useEffect(() => {
    if (better !== null) store.send({ kind: "local", msg: { t: "heard", what: "betters" } });
  }, [store, better]);
}

/** A card with its bars on it, that come off by themselves. */
export function BarOff(props: { readonly w: number; readonly h: number; readonly after: number; readonly rate: number; readonly flies?: number; readonly children: ReactNode }) {
  const host = useRef<HTMLSpanElement>(null);
  useBarsOff(host, props.w, props.after, props.rate, props.flies);
  return (
    <span ref={host} data-bar-off="" data-file="" style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      {props.children}
      <Bright w={props.w} h={props.h} />
      <BlackBars w={props.w} h={props.h} alone />
    </span>
  );
}

// ---- what stays -------------------------------------------------------------------------------------------------------------

/** The torn end of a black strip, on a card made better; `on`: the strip is on it still, a corner of it up, for a card that playing makes so. */
export function StripEnd(props: { readonly h: number; readonly on?: boolean; readonly style?: CSSProperties }) {
  const paper = { stroke: PALETTE.paper, strokeWidth: 5, strokeLinejoin: "round" } as const;
  const strip = props.on === true ? "M3 6H33V19H3Z" : "M3 7L27 4L24.500 8L30 10L26 13.500L31 17L4 20Z";
  return (
    <svg data-strip={props.on === true ? "on" : "torn"} aria-hidden="true" height={props.h} width={(props.h * 34) / 24} viewBox="0 0 34 24" style={{ display: "block", overflow: "visible", ...props.style }}>
      <path d={strip} fill={PALETTE.paper} {...paper} />
      <path d={strip} fill={TAPE.face} />
      {/* The better face's own sign, in her highlighter's ink. */}
      <path d="M10 12.500L14.500 8.500L19 12.500M10 17.500L14.500 13.500L19 17.500" fill="none" stroke={PALETTE.lemon} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      {props.on === true && <path d="M24 5.500L34 15V5.500Z" fill={TAPE.back} stroke={PALETTE.ink} strokeWidth={1.2} strokeLinejoin="round" />}
    </svg>
  );
}
