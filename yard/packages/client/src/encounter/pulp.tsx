// Skin B's two painted parts, drawn in code after B as first shown
// (art-runs/yard-noir/style/B/scripts/paint.py `ribbon` and `burst`, placed by
// B3's compose.py `piles` and `energy`): END TURN's slanted pennant and the
// energy counter's starburst. Everything else in skin B is flat; these two keep
// B's paint: flat value planes lit from the upper left, directional stroke
// texture and a ragged edge, on a dark offset shadow. Every colour is a skin
// token (--pennant-*, --burst-*).
//
// owner 2026-12-03: "I like the more stylised End Turn banner and 3/3".

import type { CSSProperties } from "react";
import { useId } from "react";

/** A seeded generator, so a part paints the same way on every draw. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** paint.py `star`: 2n points alternating between the outer and inner radius, each radius jittered. */
export function starPoints(cx: number, cy: number, rOut: number, rIn: number, n: number, jitter: number, seed: number): string {
  const r = rng(seed);
  const pts: string[] = [];
  for (let i = 0; i < 2 * n; i++) {
    const rad = (i % 2 === 0 ? rOut : rIn) * (1 + jitter * (r() - 0.5));
    const a = (Math.PI * i) / n;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

/** paint.py `ribbon`: a swallow-tailed pennant, notched at both ends. */
export function pennantPoints(w: number, h: number, notch: number): string {
  return [
    [0, 0],
    [w, 0],
    [w - notch, h / 2],
    [w, h],
    [0, h],
    [notch, h / 2],
  ]
    .map(([x, y]) => `${x!.toFixed(1)},${y!.toFixed(1)}`)
    .join(" ");
}

/** The defs one painted part shares: its ragged edge and its two streak layers, under one id. */
function PaintDefs(props: { readonly id: string; readonly seed: number; readonly light: string; readonly shade: string }) {
  const { id } = props;
  return (
    <defs>
      {/* A ragged painted edge: the shape pushed about by low noise. */}
      <filter id={`${id}-rough`} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves={2} seed={props.seed} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={3.4} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* Streaks: long thin noise kept where it is bright, in the light's colour; then the same in the shade's. */}
      <filter id={`${id}-lit`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.3" numOctaves={2} seed={props.seed + 1} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.2 0 0 0 -2.15" result="m" />
        <feFlood style={{ floodColor: props.light }} result="c" />
        <feComposite in="c" in2="m" operator="in" />
      </filter>
      <filter id={`${id}-dark`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.014 0.26" numOctaves={2} seed={props.seed + 2} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.2 0 0 0 -2.2" result="m" />
        <feFlood style={{ floodColor: props.shade }} result="c" />
        <feComposite in="c" in2="m" operator="in" />
      </filter>
    </defs>
  );
}

/**
 * One shape painted as paint.py `gouache` paints it: the base colour, a lit plane at the upper left and a shaded one at
 * the lower right (the light's diagonal g = 0.55 x/w + 0.45 y/h, planes at 0.36 and 0.7), and streaks along -32
 * degrees, all inside the shape, its edge roughened. `points` is the shape's polygon in a w by h box.
 */
function Painted(props: { readonly id: string; readonly part: string; readonly points: string; readonly w: number; readonly h: number; readonly fill: string; readonly light: string; readonly shade: string; readonly flat?: boolean; readonly transform?: string }) {
  const { id, w, h } = props;
  const clip = `${id}-${props.part}`;
  const lit = `-4,-4 ${(0.36 / 0.55) * w},-4 -4,${(0.36 / 0.45) * h}`;
  const shade = `${w + 4},${((0.7 - 0.55) / 0.45) * h} ${w + 4},${h + 4} ${((0.7 - 0.45) / 0.55) * w},${h + 4}`;
  const d = Math.hypot(w, h);
  return (
    <g transform={props.transform}>
      <clipPath id={clip}>
        <polygon points={props.points} />
      </clipPath>
      <g filter={`url(#${id}-rough)`}>
        <polygon points={props.points} style={{ fill: props.fill }} />
        {props.flat !== true && (
          <g clipPath={`url(#${clip})`}>
            <polygon points={lit} style={{ fill: props.light, opacity: 0.3 }} />
            <polygon points={shade} style={{ fill: props.shade, opacity: 0.3 }} />
            <g transform={`rotate(-32 ${w / 2} ${h / 2})`}>
              <rect x={w / 2 - d} y={h / 2 - d} width={2 * d} height={2 * d} filter={`url(#${id}-lit)`} style={{ opacity: 0.42 }} />
              <rect x={w / 2 - d} y={h / 2 - d} width={2 * d} height={2 * d} filter={`url(#${id}-dark)`} style={{ opacity: 0.3 }} />
            </g>
          </g>
        )}
      </g>
    </g>
  );
}

export type PennantState = "ready" | "armed" | "off";

const PENNANT: { readonly [S in PennantState]: { readonly fill: string; readonly text: string } } = {
  ready: { fill: "var(--pennant)", text: "var(--on-pennant)" },
  armed: { fill: "var(--pennant-hot)", text: "var(--on-pennant-hot)" },
  off: { fill: "var(--pennant-off)", text: "var(--on-pennant-off)" },
};

/** The label's colour for a pennant state, for the button's text. */
export function pennantText(state: PennantState): CSSProperties {
  return { color: PENNANT[state].text };
}

/**
 * B's END TURN pennant (paint.py `ribbon(230, 62)`, notch 18) behind a button's label. The button's CSS
 * (encounter/styles.ts `.pennant`) tilts it, moves it onto its shadow when pressed and rings its outline when focused
 * from the keyboard; disabled, the cloth is flat slate with a dashed rule inside its edge.
 */
export function PennantArt(props: { readonly w: number; readonly h: number; readonly state: PennantState }) {
  const id = `pn${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const sw = Math.max(20, props.w - 6);
  const sh = Math.max(12, props.h - 6);
  const notch = Math.min(18, sh * 0.34);
  const pts = pennantPoints(sw, sh, notch);
  const c = PENNANT[props.state];
  return (
    <svg className="pennant-art" data-pennant={props.state} width={props.w} height={props.h} viewBox={`0 0 ${props.w} ${props.h}`} aria-hidden="true">
      <PaintDefs id={id} seed={420} light="var(--pennant-light)" shade="var(--pennant-shade)" />
      <g className="pennant-shadow" transform="translate(5 5)" filter={`url(#${id}-rough)`}>
        <polygon points={pts} style={{ fill: "var(--pennant-shadow)" }} />
      </g>
      <g className="pennant-cloth">
        <Painted id={id} part="cloth" points={pts} w={sw} h={sh} fill={c.fill} light="var(--pennant-light)" shade="var(--pennant-shade)" flat={props.state === "off"} />
        {props.state === "off" && <polygon points={pennantPoints(sw - 12, sh - 10, Math.max(4, notch - 4))} transform="translate(6 5)" style={{ fill: "none", stroke: c.text, strokeWidth: 1.5, strokeDasharray: "5 4" }} />}
        <polygon className="pennant-ring" points={pts} />
      </g>
    </svg>
  );
}

/**
 * "3/3" as the burst and the disc letter it: the energy large, "/3" small at its foot, as B3's composed screen
 * (`battle_court.png`) draws it. Each part's centre is a share of the box from its middle, and its size a share of the
 * box, stepped down for a second digit so "12/4" stays inside the star. Where it is one store for the
 * whole case (`store`) what you have stands alone, or over what a turn adds. `money`: it is gold, and says so.
 */
export function energyFigures(value: number, per: number, store = false, money = false):{ readonly now: { readonly text: string; readonly dx: number; readonly dy: number; readonly fs: number }; readonly per: { readonly text: string; readonly dx: number; readonly dy: number; readonly fs: number } } {
  const now = money ? `$${value}` : String(value);
  const of = !store ? `/${per}` : per === 0 ? "" : per < 0 ? `\u2212${-per}` : `+${per}`;
  const wide = now.length > 1;
  return {
    now: of === "" ? { text: now, dx: 0, dy: 0, fs: now.length > 3 ? 0.32 : now.length > 2 ? 0.4 : wide ? 0.44 : 0.52 } : { text: now, dx: wide ? -0.12 : -0.1, dy: -0.05, fs: wide ? 0.4 : 0.5 },
    per: { text: of, dx: wide ? 0.23 : 0.18, dy: 0.15, fs: of.length > 2 ? 0.24 : 0.31 },
  };
}

/**
 * B's energy starburst (paint.py `burst(78, 16, ring=red, inner=0.78)`, B3's `energy`): a 16-point star on a dark
 * offset, a red ring, a yellow star inside it, the figures in red outlined in paper on a dark offset: the observation's
 * energy over its energy per turn (rule 13, `energyPerTurn`).
 */
export function EnergyBurst(props: { readonly size: number; readonly value: number; readonly per: number; readonly store?: boolean; readonly money?: boolean }) {
  const id = `eb${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const s = props.size;
  const c = s / 2;
  const r = s / 2 - 7;
  const n = 16;
  const inner = 0.78;
  const ring = starPoints(c, c, r, r * inner, n, 0.18, 300);
  // paint.py insets the yellow star 8 px inside a radius of 78: a ring a tenth of the radius wide, here a little more so
  // it still reads at a 62 px burst.
  const star = starPoints(c, c, r * 0.86, r * inner - r * 0.12, n, 0.18, 300);
  // owner 2026-12-03: "I like the more stylised End Turn banner and 3/3": the energy large, "/3" small at its foot.
  const f = energyFigures(props.value, props.per, props.store, props.money);
  const ow = Math.max(1.5, s * 0.026);
  const figure = (p: typeof f.now, part: "now" | "per") => {
    const x = c + p.dx * s;
    const y = c + p.dy * s;
    const fs = p.fs * s;
    // The small "/3" takes a thinner outline, so its slash and figure stay open.
    const w = (part === "per" ? 0.7 : 1) * ow;
    return (
      <g key={part} data-burst-part={part} style={{ fontSize: fs }}>
        <text x={x + 3} y={y + 3} style={{ fill: "var(--burst-numeral-shadow)", stroke: "var(--burst-numeral-shadow)", strokeWidth: w * 2, strokeLinejoin: "round" }}>
          {p.text}
        </text>
        <text x={x} y={y} style={{ fill: "var(--burst-numeral)", stroke: "var(--burst-outline)", strokeWidth: w * 2, strokeLinejoin: "round", paintOrder: "stroke" }}>
          {p.text}
        </text>
      </g>
    );
  };
  return (
    <svg className="burst-art" width={s + 6} height={s + 6} viewBox={`0 0 ${s + 6} ${s + 6}`} aria-hidden="true">
      <PaintDefs id={id} seed={300} light="var(--burst-light)" shade="var(--burst-shade)" />
      <g transform="translate(5 5)" filter={`url(#${id}-rough)`}>
        <polygon points={ring} style={{ fill: "var(--burst-shadow)" }} />
      </g>
      <Painted id={id} part="ring" points={ring} w={s} h={s} fill="var(--burst-ring)" light="var(--burst-light)" shade="var(--burst-shade)" />
      <Painted id={id} part="star" points={star} w={s} h={s} fill="var(--burst)" light="var(--burst-light)" shade="var(--burst-shade)" />
      {/* paint.py pulp_text: the dark offset, the paper outline, then the red figures. */}
      <g className="display" style={{ fontFamily: "var(--font-display)", textAnchor: "middle", dominantBaseline: "central" }}>
        {figure(f.now, "now")}
        {figure(f.per, "per")}
      </g>
    </svg>
  );
}
