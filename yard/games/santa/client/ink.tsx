// What the pages between the fights are drawn with: a black line that is thicker on the side away from the moon, flat colour, one hard
// shadow. Every figure is drawn from its feet at (0, 0), up is minus. The colours are night.ts's.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext } from "react";
import { inksOf } from "./night.ts";
import { PICTURES, painted } from "./painted.ts";

export type Size = { readonly w: number; readonly h: number };
/** The rows of houses: 0 at the back, 2 before us. */
export type Row = 0 | 1 | 2 | 3;

/** The same number for the same seed: a house keeps its shape for the whole act. */
export function rnd(seed: string, i = 0): number {
  let h = 2166136261 ^ (i * 374761393);
  for (let k = 0; k < seed.length; k++) h = Math.imul(h ^ seed.charCodeAt(k), 16777619);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const n1 = (n: number): number => Math.round(n * 10) / 10;

const CSS = `
.i-page { --focus: var(--sheet); position: absolute; inset: 0; overflow: hidden; background: var(--sky); color: var(--sheet); }
.i-page svg { display: block; overflow: visible; }
.i-page button.i-bare { background: none; border: none; box-shadow: none; padding: 0; margin: 0; min-width: 0; min-height: 0; color: inherit; font: inherit; text-transform: none; letter-spacing: 0; cursor: pointer; }
.i-page button.i-bare:disabled { cursor: default; opacity: 1; }
.i-page button.i-press { background: var(--coat); color: var(--sheet); border: 3px solid var(--k); border-radius: 3px; box-shadow: 4px 5px 0 var(--k); padding: 9px 24px 10px; font-family: var(--font-display); font-size: var(--fs-xl); letter-spacing: .02em; text-transform: none; line-height: 1.15; transition: transform 90ms, box-shadow 90ms; }
.i-page button.i-press:hover:not(:disabled) { transform: translate(-1px, -2px); box-shadow: 6px 8px 0 var(--k); background: #c9343a; }
.i-page button.i-press:active:not(:disabled) { transform: translate(4px, 5px); box-shadow: 0 0 0 var(--k); }
.i-page button.i-press[data-quiet] { background: var(--sheet); color: var(--letters); }
.i-page button.i-press[data-quiet]:hover:not(:disabled) { background: #fff; }
.i-page button.i-press:disabled { background: var(--sheet-2); color: var(--letters); opacity: .7; box-shadow: none; }
.i-takes { align-self: center; margin-top: auto; background: var(--coat); color: var(--sheet); border: 3px solid var(--k); border-radius: 3px; box-shadow: 4px 5px 0 var(--k); padding: 5px 22px 6px; font-size: var(--fs-xl); letter-spacing: .02em; line-height: 1.15; white-space: nowrap; }
.i-page button:hover .i-takes { background: #c9343a; }
.i-note { background: var(--sheet); color: var(--letters); border: 3px solid var(--k); box-shadow: 5px 6px 0 var(--k); }
@keyframes i-fall { from { transform: translateY(-50%); } to { transform: translateY(0); } }
@keyframes i-shuts { from { transform: scaleX(.12); } to { transform: none; } }
@keyframes i-out { 0%, 40% { opacity: 1; } 46% { opacity: .2; } 52% { opacity: .9; } 60%, 100% { opacity: 0; } }
`;

/** The act a page is in: what falls from its sky and what grows there. */
const Act = createContext(1);

/** A page of these: its colours and its button, `i-press`, the quiet one with `data-quiet`. */
export function Page(props: { readonly act: number; readonly children: ReactNode; readonly region?: string; readonly style?: CSSProperties }) {
  return (
    <div className="i-page" data-region={props.region} style={{ ...(inksOf(props.act) as CSSProperties), ...props.style }}>
      <style>{CSS}</style>
      <Act.Provider value={props.act}>{props.children}</Act.Provider>
    </div>
  );
}

/** A drawing as large as the page, in design px. */
export const Sheet = (props: { readonly size: Size; readonly children: ReactNode; readonly style?: CSSProperties }) => (
  <svg aria-hidden="true" width={props.size.w} height={props.size.h} viewBox={`0 0 ${props.size.w} ${props.size.h}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", ...props.style }}>{props.children}</svg>
);
/** A figure that stands on the page at (x, y), `s` times its size. */
export const Piece = (props: { readonly x: number; readonly y: number; readonly s?: number; readonly flip?: boolean; readonly children: ReactNode; readonly style?: CSSProperties; readonly className?: string }) => (
  <svg aria-hidden="true" width={2} height={2} viewBox="0 0 2 2" className={props.className} style={{ position: "absolute", left: props.x, top: props.y, pointerEvents: "none", ...props.style }}>
    <g transform={`scale(${(props.flip === true ? -1 : 1) * (props.s ?? 1)} ${props.s ?? 1})`}>{props.children}</g>
  </svg>
);

/** A shape in ink: its line `w` wide, and thicker below it and to its right. */
export const Ink = (props: { readonly d: string; readonly fill: string; readonly w?: number; readonly off?: number }) => {
  const { d, w = 2.4, off = 1.2 } = props;
  return (
    <>
      {off > 0 && <path d={d} fill="var(--k)" stroke="var(--k)" strokeWidth={w} strokeLinejoin="round" transform={`translate(${off} ${off})`} />}
      <path d={d} fill={props.fill} stroke="var(--k)" strokeWidth={w} strokeLinejoin="round" />
    </>
  );
};
const Lines = (props: { readonly d: string; readonly w?: number; readonly ink?: string }) => <path d={props.d} fill="none" stroke={props.ink ?? "var(--k)"} strokeWidth={props.w ?? 1.8} strokeLinecap="round" strokeLinejoin="round" />;

// ---- the sky and the ground ---------------------------------------------------------------------------------------------

/** The edge of a hill from left to right. */
export function ridge(w: number, y: (x: number) => number, step = 60): string {
  const pts = Array.from({ length: Math.ceil(w / step) + 3 }, (_, i) => [(i - 1) * step, y((i - 1) * step)] as const);
  return pts.slice(1).reduce((d, [x, yy], i) => { const [px, py] = pts[i]!; return `${d}C${n1(px + step / 2)} ${n1(py)} ${n1(x - step / 2)} ${n1(yy)} ${n1(x)} ${n1(yy)}`; }, `M${pts[0]![0]} ${n1(pts[0]![1])}`);
}
/** A hill of snow with its shadow side: soft tongues of the darker tone, and here and there a stroke. */
export function Hill(props: { readonly size: Size; readonly row: Row; readonly y: (x: number) => number }) {
  const { row, y } = props, { w, h } = props.size, edge = ridge(w, y), seed = `hill${row}`, n = Math.ceil(w / 150);
  const tongues = Array.from({ length: n }, (_, i) => { const x = (i + rnd(seed, i) * 0.8) * 150, l = 70 + rnd(seed, i + 50) * 110, t = y(x) + 26 + rnd(seed, i + 90) * 60; return `M${n1(x)} ${n1(t)}C${n1(x + l * 0.3)} ${n1(t - 9)} ${n1(x + l * 0.7)} ${n1(t - 5)} ${n1(x + l)} ${n1(t + 6)}C${n1(x + l * 0.7)} ${n1(t + 8)} ${n1(x + l * 0.3)} ${n1(t + 12)} ${n1(x)} ${n1(t)}Z`; }).join("");
  return (
    <>
      <path d={`${edge}V${h + 40}H-60Z`} fill={`var(--snow-${row})`} />
      <path d={tongues} fill={`var(--shade-${row})`} />
      <path d={edge} fill="none" stroke="var(--k)" strokeWidth={2 + row * 0.8} />
      {Array.from({ length: n }, (_, i) => { const x = (i + 0.4 + rnd(seed, i + 20) * 0.5) * 150, t = y(x) + 14 + rnd(seed, i + 70) * 70; return <Lines key={i} d={`M${n1(x)} ${n1(t)}l${n1(10 + rnd(seed, i + 30) * 26)} ${n1(3 - rnd(seed, i + 31) * 7)}`} w={1.6} />; })}
    </>
  );
}

/** What is in the air of a page's act, over `w` by `h`: snow, the warm rain of the second, and over the offices of the third nothing but stars. */
export function Falls(props: { readonly n: number; readonly w: number; readonly h: number; readonly seed: string; readonly r?: number }) {
  const { n, w, h, seed, r = 1 } = props, act = useContext(Act), at = (i: number) => [n1(rnd(seed, i) * w), n1(rnd(seed, i + 900) * h)] as const, long = (i: number): number => (16 + rnd(seed, i + 300) * 22) * r;
  if (act === 2) return <path d={Array.from({ length: n }, (_, i) => `M${at(i).join(" ")}l${n1(-long(i) * 0.16)} ${n1(long(i))}`).join("")} stroke="var(--sheet)" strokeWidth={1.5 * r} strokeLinecap="round" opacity=".42" fill="none" />;
  return <>{Array.from({ length: act === 3 ? Math.round(n / 3) : n }, (_, i) => <circle key={i} cx={at(i)[0]} cy={at(i)[1]} r={n1((1 + rnd(seed, i + 300) * 1.8) * r)} fill="var(--sheet)" />)}</>;
}

/** Snow in the air: it hangs there, and falls where things move. */
export function Snow(props: { readonly size: Size; readonly n: number; readonly falls: boolean }) {
  const { w, h } = props.size;
  const rains = useContext(Act) === 2, flakes = (at: number): ReactNode => <g key={at} transform={`translate(0 ${n1(at)})`}><Falls n={props.n} w={w} h={h} seed="snow" /></g>;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <svg width={w} height={2 * h} style={{ position: "absolute", left: 0, top: 0, ...(props.falls ? { animation: `i-fall ${rains ? 2.4 : 60}s linear infinite` } : {}) }}>{flakes(0)}{flakes(h)}</svg>
    </div>
  );
}

/** A palm in the rain, `s` high: a bent trunk and nine long leaves that hang over. */
function Palm({ s, seed, row }: { readonly s: number; readonly seed: string; readonly row: Row }) {
  const lean = (rnd(seed, 1) - 0.5) * s * 0.36, y = -s * 0.74, w = Math.max(1.2, s * 0.018), t = s * 0.032;
  const leaf = (i: number): string => { const a = -Math.PI * (0.04 + (0.92 * i) / 8) + (rnd(seed, i + 5) - 0.5) * 0.2, l = s * (0.34 + rnd(seed, i + 20) * 0.1), mx = lean + Math.cos(a) * l * 0.62, my = y + Math.sin(a) * l * 0.72, ex = lean + Math.cos(a) * l * 1.12, ey = y + Math.sin(a) * l * 0.5 + s * 0.17, f = s * 0.055; return `M${n1(lean)} ${n1(y)}Q${n1(mx)} ${n1(my - f)} ${n1(ex)} ${n1(ey)}Q${n1(mx)} ${n1(my + f * 1.5)} ${n1(lean)} ${n1(y + t)}Z`; };
  return (
    <>
      <path d={`M${n1(-t * 1.3)} ${n1(s * 0.02)}Q${n1(-t)} ${n1(-s * 0.42)} ${n1(lean - t * 0.7)} ${n1(y)}H${n1(lean + t * 0.7)}Q${n1(t * 1.6)} ${n1(-s * 0.4)} ${n1(t * 1.5)} ${n1(s * 0.02)}Z`} fill="var(--fir-2)" stroke="var(--k)" strokeWidth={w} strokeLinejoin="round" />
      {[4, 3, 5, 2, 6, 1, 7, 0, 8].map((i) => <path key={i} d={leaf(i)} fill={row === 0 || i % 2 === 0 ? "var(--fir-2)" : "var(--fir)"} stroke="var(--k)" strokeWidth={w} strokeLinejoin="round" />)}
    </>
  );
}

/** What grows beside a house, `s` high: a fir with snow on it, a palm in the second act, and by the offices of the third nothing. */
export function Fir(props: { readonly x: number; readonly y: number; readonly s: number; readonly row: Row; readonly seed: string }) {
  const { s, seed, row } = props, tiers = 5, act = useContext(Act);
  if (act === 3) return null;
  if (act === 2) return <g transform={`translate(${n1(props.x)} ${n1(props.y)})`}><Palm s={s * 1.12} seed={seed} row={row} /></g>;
  const branch = (k: number): string => {
    const top = -s + (k * s * 0.78) / tiers, half = s * (0.08 + 0.05 * k), low = top + (s * 1.45) / tiers, n = 5;
    let d = `M0 ${n1(top)}`;
    for (let i = 0; i <= n; i++) d += `L${n1(half - (2 * half * i) / n)} ${n1(low + rnd(seed, k * 10 + i) * s * 0.035)}${i < n ? `L${n1(half - (2 * half * (i + 0.5)) / n)} ${n1(low - s * 0.05)}` : ""}`;
    return `${d}Z`;
  };
  const cap = (k: number): string => { const top = -s + (k * s * 0.78) / tiers, half = s * (0.05 + 0.034 * k), low = top + s * 0.14; return `M${n1(-half * 0.15)} ${n1(top + s * 0.015)}C${n1(-half)} ${n1(low - s * 0.05)} ${n1(-half * 1.2)} ${n1(low)} ${n1(-half * 1.25)} ${n1(low + s * 0.045)}C${n1(-half * 0.7)} ${n1(low - s * 0.015)} ${n1(-half * 0.3)} ${n1(low + s * 0.035)} ${n1(half * 0.1)} ${n1(low - s * 0.02)}Z`; };
  const w = Math.max(1.2, s * 0.016);
  return (
    <g transform={`translate(${n1(props.x)} ${n1(props.y)})`}>
      <path d={`M${-s * 0.03} ${-s * 0.1}V${s * 0.02}H${s * 0.03}V${-s * 0.1}Z`} fill="var(--k)" />
      {Array.from({ length: tiers }, (_, i) => tiers - 1 - i).map((k) => <g key={k}><path d={branch(k)} fill={row === 0 ? "var(--fir-2)" : "var(--fir)"} stroke="var(--k)" strokeWidth={w} strokeLinejoin="round" /><path d={cap(k)} fill={`var(--snow-${row})`} stroke="var(--k)" strokeWidth={w * 0.7} strokeLinejoin="round" /></g>)}
    </g>
  );
}

// ---- windows and who sleeps in them ---------------------------------------------------------------------------------------

/** `lit`: a reset was left here. `faint`: evening still, a screen that is nearly out. `dark`: he was there. */
export type Light = "lit" | "faint" | "dark";

/** Somebody asleep on their arm before a screen, black against the light. The hair is each one's own. */
export function Sleeper(props: { readonly seed: string; readonly fill: string }) {
  const hair = Math.floor(rnd(props.seed, 7) * 7), url = painted(`asleep.${props.seed}`);
  // Painted: as they are where it is light, and only their shape where it is dark.
  if (url !== null) return <image href={url} x="-23" y="-25" width="44" height="26" preserveAspectRatio="xMidYMin slice" style={props.fill === "var(--k)" ? undefined : { filter: "brightness(0)", opacity: 0.6 }} />;
  return (
    <g fill={props.fill}>
      <path d="M-22 1C-22 -8 -17 -13 -9 -13C-4 -13 0 -9 2 -5L15 -4V1Z" /><circle cx="-1" cy="-11" r="6.4" />
      {hair === 0 && <circle cx="-5" cy="-19" r="3.4" />}
      {hair === 1 && <path d="M-8 -12C-9 -20 3 -21 6 -14L3 -16L1 -13L-2 -16L-4 -12Z" />}
      {hair === 2 && <path d="M-9 -4C-12 -14 -6 -20 1 -18C5 -17 6 -13 5 -12C-1 -14 -3 -9 -4 -3Z" />}
      {hair === 3 && <path d="M-8 -13C-8 -21 5 -21 6 -13ZM-2 -21a2 2 0 1 0 .1 0Z" />}
      {hair === 4 && <><circle cx="-6" cy="-15" r="3.6" /><circle cx="-1" cy="-18" r="3.8" /><circle cx="4" cy="-15" r="3.2" /></>}
      {hair === 5 && <path d="M-8 -11L-7 -18L-4 -15L-2 -20L1 -16L4 -19L5 -12Z" />}
      {hair === 6 && <path d="M-7 -13C-7 -19 4 -19 6 -13ZM-7 -13C-13 -12 -14 -6 -12 -2C-11 -6 -9 -8 -6 -9Z" />}
      <path d="M11 0L15 -18L18 -18L14.5 1Z" />
    </g>
  );
}

/** A window in its frame with snow on the sill. `who` sleeps in it. `goes`: the light goes out as the page comes. `shut`: Krampus was in there, and closed the shutters behind him; `shuts`: he does it now. */
export function Pane(props: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly light: Light; readonly row: Row; readonly who?: string | null | undefined; readonly goes?: boolean; readonly shut?: "shut" | "shuts" | null; readonly line?: number }) {
  const { w, h, light, row, who = null } = props, lit = light !== "dark", line = props.line ?? 2.2, k = Math.min(w / 48, h / 30);
  const inside = (on: boolean): ReactNode => (
    <>
      <rect width={w} height={h} fill={on ? (light === "faint" ? "var(--glow-2)" : "var(--glow)") : "var(--spent)"} />
      {light === "lit" && on && <path d={`M0 ${h}V${h * 0.35}L${w * 0.75} ${h}Z`} fill="var(--glow-pale)" />}
      {who !== null && <g transform={`translate(${n1(w * 0.52)} ${n1(h)}) scale(${n1(k)})`}><Sleeper seed={who} fill={on ? "var(--k)" : `var(--dark-${row})`} /></g>}
    </>
  );
  return (
    <g transform={`translate(${n1(props.x)} ${n1(props.y)})`}>
      <rect x={-3} y={-3} width={w + 6} height={h + 6} fill={`var(--dark-${row})`} stroke="var(--k)" strokeWidth={line} />
      {inside(lit)}
      {props.goes === true && <g style={{ animation: "i-out 1100ms linear both" }}><rect width={w} height={h} fill="var(--glow-2)" />{who !== null && <g transform={`translate(${n1(w * 0.52)} ${n1(h)}) scale(${n1(k)})`}><Sleeper seed={who} fill="var(--k)" /></g>}</g>}
      <path d={`M${n1(w / 2)} 0V${n1(who === null ? h : h * 0.36)}M0 ${n1(h * 0.36)}H${w}`} stroke="var(--k)" strokeWidth={line} fill="none" />
      <rect width={w} height={h} fill="none" stroke="var(--k)" strokeWidth={line} />
      {props.shut != null && [0, 1].map((i) => <g key={i} style={props.shut === "shuts" ? { animation: "i-shuts 260ms 1050ms cubic-bezier(.6,0,.8,.4) both", transformBox: "fill-box", transformOrigin: i === 0 ? "0 0" : "100% 0" } : undefined}><path d={`M${n1(i * (w / 2))} -2H${n1((i + 1) * (w / 2))}V${h + 2}H${n1(i * (w / 2))}Z`} fill="var(--fir)" stroke="var(--k)" strokeWidth={line} /><path d={[0.25, 0.5, 0.75].map((x) => `M${n1((i + x) * (w / 2))} 0V${h}`).join("")} stroke="var(--k)" strokeWidth={line * 0.5} /><path d={`M${n1(i * (w / 2) + 2)} ${n1(h * 0.2)}H${n1((i + 1) * (w / 2) - 2)}M${n1(i * (w / 2) + 2)} ${n1(h * 0.8)}H${n1((i + 1) * (w / 2) - 2)}`} stroke="var(--k)" strokeWidth={line * 1.3} /></g>)}
      <path d={`M-6 ${h + 6}C${w * 0.1} ${h} ${w * 0.9} ${h - 1} ${w + 6} ${h + 6}C${w + 6} ${h + 11} -6 ${h + 11} -6 ${h + 6}Z`} fill={`var(--snow-${row})`} stroke="var(--k)" strokeWidth={line * 0.8} />
    </g>
  );
}

// ---- houses -----------------------------------------------------------------------------------------------------------------

export type HouseCut = { readonly w: number; readonly wall: number; readonly roof: number; readonly chimney: number; readonly shape: 0 | 1 | 2 };
/** A house's measures, from its seed: its gable to the front (0), its long side (1), tall and narrow (2). */
export const houseOf = (seed: string): HouseCut => {
  const shape = Math.floor(rnd(seed, 1) * 3) as 0 | 1 | 2;
  return { shape, w: shape === 1 ? 104 + rnd(seed, 2) * 14 : 86 + rnd(seed, 2) * 12, wall: (shape === 2 ? 72 : 56) + rnd(seed, 3) * 10, roof: (shape === 1 ? 38 : 50) + rnd(seed, 4) * 12, chimney: rnd(seed, 5) < 0.5 ? -1 : 1 };
};
/** How high its roof's top is over its feet. */
export const topOf = (c: HouseCut): number => c.wall + c.roof;

/** Where its window is, from its feet. */
export const paneOf = (c: HouseCut): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } => { const long = c.shape === 1, w = long ? 50 : Math.min(48, c.w * 0.54); return { x: long ? -c.w * 0.4 : -w / 2, y: -c.wall + (long ? 13 : c.shape === 2 ? 5 : -5), w, h: long ? 31 : 32 }; };

/** Snow on a slope from the ridge (0, top) to the eave (x, y): thick, its lower edge in tongues. */
function slope(x: number, y: number, top: number, thick: number, seed: string): string {
  const dir = x > 0 ? 1 : -1, n = 4;
  let d = `M0 ${n1(top - thick)}L${n1(x + dir * 5)} ${n1(y - thick * 0.4)}C${n1(x + dir * 9)} ${n1(y + thick * 0.3)} ${n1(x + dir * 4)} ${n1(y + thick)} ${n1(x)} ${n1(y + thick * 0.7)}`;
  for (let i = 1; i <= n; i++) { const at = (t: number) => [x * (1 - t), y + (top - y) * t] as const, [px, py] = at(i / n), [qx, qy] = at((i - 0.5) / n); d += `Q${n1(qx)} ${n1(qy + thick * (0.8 + rnd(seed, i) * 0.7))} ${n1(px)} ${n1(py + (i === n ? thick * 0.5 : thick * (0.25 + rnd(seed, i + 9) * 0.3)))}`; }
  return `${d}Z`;
}

/** A house from its feet. `near`: one that can be gone to now stands in the light. */
export function House(props: { readonly seed: string; readonly row: Row; readonly light: Light; readonly near?: boolean; readonly who?: string | null; readonly goes?: boolean; readonly shut?: "shut" | "shuts" | null; readonly door?: ReactNode; readonly pane?: ReactNode; readonly cut?: HouseCut }) {
  const { seed, row, light, near = false } = props, c = props.cut ?? houseOf(seed), half = c.w / 2, top = -c.wall - c.roof, long = c.shape === 1, w = 1.8 + row * 0.4;
  const wall = near ? "var(--wall-lit)" : `var(--wall-${row})`, dark = `var(--dark-${row})`, snow = near ? "var(--snow-lit)" : `var(--snow-${row})`, shade = near ? "var(--shade-lit)" : `var(--shade-${row})`;
  const pane = paneOf(c), flat = half * 0.5, cx = c.chimney * half * 0.5, doorX = long ? half * 0.4 : -9;
  const stones = Array.from({ length: 9 }, (_, i) => `M${n1((rnd(seed, i + 60) - 0.5) * c.w * 0.86)} ${n1(-5 - rnd(seed, i + 70) * (c.wall - 12))}h${n1(5 + rnd(seed, i + 80) * 6)}${i % 2 === 0 ? "v5" : ""}`).join("");
  return (
    <g>
      <g transform={`translate(${n1(cx)} ${n1(top + c.roof * (long ? 0.1 : 0.36))})`}>
        <Ink d="M-8 20V-24H8V20Z" fill={wall} w={w} /><path d="M2 20V-23H7.4V20Z" fill={dark} /><Lines d="M-7 -14H1M-7 -5H0M-3 -14V-5" w={1.2} />
        <Ink d="M-11 -22C-13 -31 -5 -34 0 -33C7 -35 13 -30 11 -22C6 -19 3 -23 0 -20C-4 -18 -7 -23 -11 -22Z" fill={snow} w={w * 0.9} off={0.8} />
      </g>
      <Ink d={long ? `M${-half} 0V${-c.wall}H${half}V0Z` : `M${-half} 0V${-c.wall}L0 ${top}L${half} ${-c.wall}V0Z`} fill={wall} w={w} />
      <path d={long ? `M${-half} ${-c.wall}H${half}V${-c.wall + 11}L${-half} ${-c.wall + 9}Z` : `M${-half} ${-c.wall + 2}L0 ${top}L${half} ${-c.wall + 2}V0H${half * 0.66}V${-c.wall + 14}L0 ${top + 24}L${-half} ${-c.wall + 24}Z`} fill={dark} />
      <Lines d={stones} w={1.2} />
      {props.door ?? <g transform={`translate(${n1(doorX)} 0)`}>{(long || c.shape === 2) && <><Ink d="M0 0V-25H17V0Z" fill="var(--fir)" w={w * 0.8} off={0.6} /><Lines d="M6 -2V-23M11 -2V-23" w={1.1} /></>}</g>}
      {props.pane ?? <Pane {...pane} light={light} row={row} who={props.who} line={w * 0.85} goes={props.goes === true} shut={props.shut ?? null} />}
      {long
        ? <><Ink d={`M${-half - 9} ${-c.wall + 3}L${-flat} ${top - 4}C${-flat * 0.4} ${top - 9} ${flat * 0.4} ${top - 8} ${flat} ${top - 4}L${half + 9} ${-c.wall + 3}Q${half * 0.72} ${-c.wall + 12 + rnd(seed, 20) * 5} ${half * 0.4} ${-c.wall + 3}Q${half * 0.1} ${-c.wall + 13} ${-half * 0.3} ${-c.wall + 4}Q${-half * 0.7} ${-c.wall + 14} ${-half - 9} ${-c.wall + 3}Z`} fill={snow} w={w} /><path d={`M${half + 6} ${-c.wall + 2}L${flat} ${top - 1}L${flat * 0.4} ${top + 6}Q${half * 0.5} ${top + c.roof * 0.5} ${half * 0.3} ${-c.wall - 2}Q${half * 0.7} ${-c.wall + 8} ${half + 6} ${-c.wall + 2}Z`} fill={shade} /></>
        : <><Ink d={slope(half + 6, -c.wall + 7, top, 11, `${seed}r`)} fill={shade} w={w} /><Ink d={slope(-half - 6, -c.wall + 7, top, 11, `${seed}l`)} fill={snow} w={w} off={0} /></>}
      <path d={`M${-half - 12} 6C${-half} -6 ${-half * 0.3} -2 0 -3C${half * 0.4} -4 ${half} -7 ${half + 12} 6C${half * 0.5} 9 ${-half * 0.5} 9 ${-half - 12} 6Z`} fill={near ? "var(--snow-lit)" : `var(--snow-${row})`} />
      <Lines d={`M${-half - 6} 1C${-half} -5 ${-half * 0.3} -2 0 -3C${half * 0.4} -4 ${half} -6 ${half + 8} 2`} w={w * 0.8} />
    </g>
  );
}

// ---- who walks over them ----------------------------------------------------------------------------------------------------

/** Rough hair from (x0, y0) to (x1, y1), `up` high, its points hanging `deep`. */
function hair(x0: number, y0: number, x1: number, y1: number, up: number, deep: number, n: number, seed: string): string {
  let d = `M${x0} ${y0 - up}L${x1} ${y1 - up}L${x1} ${y1}`;
  for (let i = n - 1; i >= 0; i--) {
    const at = (t: number): readonly [number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], [ax, ay] = at((i + 0.5) / n), [bx, by] = at(i / n);
    d += `L${n1(ax - 1)} ${n1(ay + deep * (0.6 + rnd(seed, i) * 0.7))}L${n1(bx)} ${n1(by)}`;
  }
  return `${d}Z`;
}

/** Krampus, 200 from hoof to brow, looking right: goat's hair, a carved mask, the basket on his back as full of light as `glow` (0 to 1). `basket`: a class for its light, where it grows. */
export function Krampus(props: { readonly glow: number; readonly basket?: string }) {
  const g = Math.max(0, Math.min(1, props.glow)), rows = 6, full = -160 + (1 - g) * 96;
  return (
    <g>
      {g > 0 && <path d="M-122 -196L-104 -176M-66 -214V-190M-18 -204L-30 -184" stroke="var(--glow)" strokeWidth={2 + g * 4} strokeLinecap="round" opacity={g > 0.25 ? 1 : 0} />}
      <Ink d="M-96 -168L-38 -160L-46 -52L-80 -56Z" fill="var(--wicker)" w={3} />
      <path className={props.basket} d={`M${-91 + (full + 160) * 0.16} ${full - 4}L${-43 - (full + 160) * 0.07} ${full}L-49 -58L-78 -61Z`} fill="var(--glow)" />
      {Array.from({ length: rows }, (_, i) => <path key={i} d={`M${n1(-93 + i * 2.6)} ${-150 + i * 17}L${n1(-41 - i * 1.3)} ${-144 + i * 16.6}`} stroke="var(--k)" strokeWidth="9.5" />)}
      {Array.from({ length: rows }, (_, i) => <path key={i} d={`M${n1(-93 + i * 2.6)} ${-150 + i * 17}L${n1(-41 - i * 1.3)} ${-144 + i * 16.6}`} stroke="var(--wicker)" strokeWidth="6" />)}
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${-83 + i * 11} ${-160 + i * 1.6}L${-74 + i * 7} -58`} stroke="var(--k)" strokeWidth="2.6" />)}
      <Ink d="M-99 -174L-36 -166L-37 -156L-97 -163Z" fill="var(--wicker)" w={2.6} />
      <Ink d="M-24 -40L-28 -1H-44C-44 -8 -40 -10 -36 -11L-38 -40Z" fill="var(--clay)" /><Ink d="M12 -40L17 -14L11 -11L10 0H29L28 -11L31 -40Z" fill="var(--k)" />
      <Ink d={hair(-46, -44, 42, -44, 30, 26, 9, "k4")} fill="var(--fur-2)" /><Ink d={hair(-44, -70, 40, -70, 30, 26, 8, "k3")} fill="var(--fur)" />
      <Ink d={hair(-40, -94, 37, -94, 28, 24, 7, "k2")} fill="var(--fur-2)" off={0} /><Ink d={hair(-38, -114, 34, -114, 28, 24, 7, "k1")} fill="var(--fur)" />
      <path d={hair(8, -96, 34, -100, 36, 20, 3, "ks")} fill="var(--fur-2)" />
      <Ink d="M4 -184C2 -214 -18 -234 -48 -228C-30 -222 -20 -206 -14 -178Z" fill="var(--horn)" /><Ink d="M20 -186C22 -218 2 -244 -24 -248C-4 -236 2 -210 6 -184Z" fill="var(--horn)" /><Lines d="M-34 -227L-30 -221M-20 -220L-24 -213M-8 -206L-15 -201M-4 -243L-8 -236M9 -228L2 -223M17 -210L7 -206" />
      <Ink d="M-24 -178C-30 -158 -28 -140 -20 -124L-10 -136L-4 -120L6 -134L14 -122L26 -128C32 -146 32 -166 24 -180C12 -194 -12 -194 -24 -178Z" fill="var(--fur)" />
      <Ink d="M-6 -180C2 -188 18 -187 25 -178C29 -166 27 -152 20 -142L11 -132L3 -142C-6 -152 -10 -166 -6 -180Z" fill="var(--mask)" /><path d="M14 -184C19 -184 23 -181 25 -178C29 -166 27 -152 20 -142L11 -132Z" fill="var(--mask-2)" />
      <path d="M-3 -171L8 -166L7 -161L-1 -164ZM25 -171L15 -166L16 -161L24 -165Z" fill="var(--k)" /><Lines d="M9 -164L7 -153L14 -152M4 -146L18 -146" w={2.2} />
      <Ink d="M14 -132L34 -128L42 -88L31 -78L18 -102Z" fill="var(--fur)" /><Ink d="M31 -82L42 -88L46 -66L40 -72L37 -60L33 -72Z" fill="var(--k)" w={1} off={0} /><Lines d="M20 -122L26 -106M28 -120L34 -100M-30 -128L-26 -114M-10 -110L-8 -96M-26 -88L-22 -76M8 -86L11 -74" w={1.6} />
    </g>
  );
}

/** Santa Claude, 200 high, looking right: clay and spun glass, a red suit for roofs with white bands, a lamp whose cone is as wide as `lamp` (0 to 1). `sits`: only what is seen over a sleigh's side. */
export function Santa(props: { readonly lamp: number; readonly sits?: boolean; readonly cone?: boolean }) {
  const sits = props.sits === true;
  return (
    <g>
      {props.cone === true && props.lamp > 0 && <path d={`M34 -179L230 ${n1(-179 - 80 * props.lamp)}V${n1(-179 + 80 * props.lamp)}Z`} fill="var(--glow)" opacity="0.5" />}
      <Ink d="M-26 -152C-66 -170 -104 -136 -102 -84C-100 -50 -58 -40 -34 -60Z" fill="var(--sack)" w={3} /><path d="M-100 -96C-98 -52 -58 -42 -34 -60L-36 -76C-60 -62 -88 -66 -100 -96Z" fill="var(--sack-2)" /><Lines d="M-74 -146C-84 -126 -84 -106 -78 -92M-52 -148C-58 -132 -58 -118 -54 -104" />
      {!sits && <><Ink d="M-40 -62L-44 -14H-10L-4 -56L6 -14H42L36 -62Z" fill="var(--coat)" w={3} /><path d="M-43 -36L-8 -34L-9 -24L-44 -26ZM8 -34L39 -36L41 -26L9 -24Z" fill="var(--band)" stroke="var(--k)" strokeWidth="1.6" /><Ink d="M-46 -14H-8V0H-54C-54 -7 -50 -10 -46 -10ZM4 -14H42V-10C50 -8 54 -6 54 0H4Z" fill="var(--sack-2)" /></>}
      <Ink d="M-36 -146C-50 -120 -52 -90 -46 -56H42C48 -92 44 -124 32 -146Z" fill="var(--coat)" w={3} /><path d="M20 -146C32 -120 34 -88 26 -56H42C48 -92 44 -124 32 -146Z" fill="var(--coat-2)" />
      <path d="M-49 -98L45 -98L45 -84L-49 -84Z" fill="var(--band)" stroke="var(--k)" strokeWidth="1.8" /><path d="M27 -97L44 -97L44 -85L26 -85Z" fill="var(--sheet-2)" />
      <Ink d="M-34 -140C-50 -130 -52 -104 -40 -84L-14 -72L-6 -86L-24 -100L-18 -126Z" fill="var(--coat)" /><path d="M-46 -112L-24 -108L-24 -98L-44 -98Z" fill="var(--band)" stroke="var(--k)" strokeWidth="1.6" /><Ink d="M-16 -84L-4 -92L2 -78L-10 -68Z" fill="var(--beard)" /><Ink d="M-4 -90C4 -98 16 -92 14 -80C10 -72 2 -74 0 -78Z" fill="var(--clay)" />
      <Ink d="M-38 -146C-40 -160 -20 -166 0 -164C24 -166 42 -160 38 -146C30 -134 -28 -132 -38 -146Z" fill="var(--beard)" /><Lines d="M-28 -152C-26 -148 -22 -148 -20 -152M-10 -146C-8 -142 -4 -142 -2 -146" w={1.5} />
      <Ink d="M-22 -180C-22 -204 22 -206 26 -182L30 -168C30 -154 -16 -150 -22 -164Z" fill="var(--clay)" w={2.8} /><path d="M-22 -180C-20 -190 -14 -196 -8 -198C-14 -184 -14 -168 -8 -158C-16 -158 -21 -160 -22 -164Z" fill="var(--clay-2)" />
      <Ink d="M-6 -164C6 -172 20 -172 30 -166C36 -146 28 -118 12 -100C2 -112 -8 -140 -6 -164Z" fill="var(--beard)" /><Lines d="M4 -156C4 -140 8 -126 12 -114M16 -158C18 -142 17 -130 14 -120M-14 -196L-9 -188L-13 -182" w={1.5} />
      <path d="M12 -176L22 -178M14 -171L19 -171" stroke="var(--k)" strokeWidth="2.4" strokeLinecap="round" /><Ink d="M22 -174L31 -166L23 -164Z" fill="var(--clay)" w={1.8} off={0.6} />
      <path d="M-22 -188C-8 -194 12 -194 25 -189L26 -181C12 -186 -8 -186 -22 -180Z" fill="var(--k)" /><circle cx="28" cy="-183" r="8.5" fill="var(--k)" /><circle cx="29" cy="-183" r="5.4" fill={props.lamp > 0 ? "var(--glow)" : "var(--spent)"} />
    </g>
  );
}

export type Puller = "haiku" | "sonnet" | "opus" | "fable";
export const PULLERS: readonly Puller[] = ["haiku", "sonnet", "opus", "fable"];
const PULLS: Readonly<Record<Puller, { readonly s: number; readonly thick: number; readonly coat: string; readonly fold: string; readonly horn: string }>> = {
  haiku: { s: 0.62, thick: 0.8, coat: "#8d99b0", fold: "#5f6a82", horn: "#c9d2e2" },
  sonnet: { s: 0.88, thick: 1, coat: "#6a7389", fold: "#434a5e", horn: "#b9c3d6" },
  opus: { s: 1.18, thick: 1.36, coat: "#3b4257", fold: "#1f2433", horn: "#8f9ab0" },
  fable: { s: 0.98, thick: 0.92, coat: "#eef1f6", fold: "#aab6cc", horn: "#f4f6fb" },
};
const ANTLERS: Readonly<Record<Puller, string>> = {
  haiku: "M0 0C-2 -8 -1 -14 2 -20M5 1C5 -7 7 -12 11 -17",
  sonnet: "M0 0C-10 -12 -10 -26 0 -38M-7 -16L-17 -22M-7 -27L-15 -36M6 0C2 -14 6 -28 17 -38M4 -14L15 -18M7 -25L18 -28",
  opus: "M0 0C-16 -8 -28 -20 -26 -38M-22 -20L-38 -24M-26 -30L-40 -38M-26 -36L-22 -52M-14 -11L-18 -28M8 0C18 -10 30 -20 28 -40M22 -16L38 -20M28 -28L42 -34M28 -38L24 -54",
  fable: "M0 0C-14 -14 -20 -34 -8 -56M-11 -18L-26 -22M-15 -30L-32 -38M-23 -33L-28 -48M-14 -42L-24 -58M-10 -52L-2 -68M7 0C4 -18 12 -36 28 -50M8 -16L24 -18M12 -28L30 -30M22 -29L36 -40M20 -42L22 -60M27 -49L40 -56",
};
/** How wide each is where it is painted, in the drawn ones' measure: the picture's own reins and antlers are in it. */
const PAINTED: Readonly<Record<Puller, number>> = { haiku: 108, sonnet: 146, opus: 200, fable: 172 };
/** How large one of the four is beside the others. */
export const pullerSize = (who: Puller): number => PULLS[who].s;
/** One of the four that pull, its nose to the right. */
export function Reindeer(props: { readonly who: Puller; readonly walks?: boolean }) {
  const p = PULLS[props.who], pic = PICTURES[`reindeer.${props.who}`];
  if (pic !== undefined) { const w = PAINTED[props.who], h = (w * pic.h) / pic.w; return <image href={pic.url} x={n1(-0.46 * w)} y={n1(2 - h)} width={w} height={n1(h)} />; }
  const t = p.thick, line = props.who === "opus" ? 6 : props.who === "haiku" ? 3.4 : 4, go = props.walks === true ? 1 : 0, w = 2.6 / p.s;
  const leg = (x: number, bend: number, fill: string): ReactNode => <Ink d={`M${n1(x - 6 * t)} -36L${n1(x + 6 * t)} -36L${n1(x + 3 * t + bend)} -16L${n1(x + 4 * t + bend * 0.5)} 0H${n1(x - 3 * t + bend * 0.5)}L${n1(x - 2 * t + bend)} -16Z`} fill={fill} w={w} off={0.6} />;
  return (
    <g transform={`scale(${p.s})`}>
      {leg(-24, -9 * go, p.fold)}{leg(24, 11 * go, p.fold)}{leg(-33, 7 * go, p.coat)}{leg(33, -8 * go, p.coat)}
      <Ink d={`M-40 ${n1(-46 - 8 * t)}C-24 ${n1(-52 - 10 * t)} 10 ${n1(-52 - 10 * t)} 26 ${n1(-50 - 8 * t)}L42 -84C46 -92 56 -96 62 -91L82 -79C85 -76 82 -70 78 -70L64 -69L52 -44C48 -30 38 -26 28 -26L-28 -27C-42 -28 -48 -40 -40 ${n1(-46 - 8 * t)}Z`} fill={p.coat} w={w} />
      <path d={`M-28 -28C-41 -29 -46 -40 -41 -46C-30 -36 8 -36 44 -42C38 -29 32 -27 28 -27Z`} fill={p.fold} />
      <Ink d={`M-41 ${n1(-46 - 8 * t)}L-52 ${n1(-48 - 6 * t)}L-45 -40Z`} fill="var(--beard)" w={w * 0.8} off={0.5} /><Ink d="M42 -58L57 -56L48 -36L36 -34Z" fill="var(--beard)" w={w * 0.8} off={0.5} />
      <Ink d="M48 -90L38 -98L50 -99L56 -93Z" fill={p.fold} w={w * 0.8} off={0.5} /><circle cx="64" cy="-83" r="2.6" fill="var(--k)" /><path d="M78 -80L85 -76L80 -70L75 -73Z" fill="var(--k)" />
      <g transform="translate(52 -93)" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={ANTLERS[props.who]} stroke="var(--k)" strokeWidth={line + 2 * w} /><path d={ANTLERS[props.who]} stroke={p.horn} strokeWidth={line} /></g>
      <path d={`M36 -74L54 -61M-6 ${n1(-52 - 9 * t)}L-2 -27`} stroke="var(--k)" strokeWidth={7} /><path d={`M36 -74L54 -61M-6 ${n1(-52 - 9 * t)}L-2 -27`} stroke="var(--coat)" strokeWidth={3.6} />
    </g>
  );
}

/** Where each that pulls stands before the sleigh, the second and the fourth a little farther off. */
const TEAM = [[98, 0], [144, -9], [188, 0], [234, -9]] as const;
export const sleighLong = (n: number): number => 92 + (TEAM[Math.min(n, TEAM.length) - 1]?.[0] ?? 0);
/** The sleigh with him in it and all that pull: about 190 long with one of them, its runner's middle at (0, 0). */
export function Sleigh(props: { readonly team: readonly Puller[]; readonly lamp: number }) {
  const team = props.team.slice(0, TEAM.length).map((who, i) => ({ who, at: TEAM[i]!, s: PULLS[who].s }));
  return (
    <g>
      {team.map(({ who, at, s }) => <path key={who} d={`M38 -28L${n1(at[0] - 2 - 6 * s)} ${n1(at[1] - 46 * s)}`} stroke="var(--k)" strokeWidth="2.6" fill="none" />)}
      <g transform="translate(-10 14) scale(.5)"><Santa lamp={props.lamp} sits /></g>
      <path d="M-46 0H40C52 0 58 -8 54 -16M-30 -12L-32 0M20 -12L22 0" stroke="var(--k)" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M-46 0H40C52 0 58 -8 54 -16M-30 -12L-32 0M20 -12L22 0" stroke="var(--sheet-2)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Ink d="M-54 -52C-60 -30 -46 -11 -26 -11H28C41 -11 45 -24 43 -35C30 -26 6 -26 -6 -30C-22 -34 -34 -46 -54 -52Z" fill="var(--fir)" w={2.8} /><path d="M-26 -12H28C38 -12 42 -20 43 -28C28 -18 -2 -18 -14 -22C-28 -26 -38 -30 -50 -30C-46 -18 -38 -12 -26 -12Z" fill="var(--fir-2)" />
      {[...team].sort((a, b) => a.at[1] - b.at[1]).map(({ who, at }) => <g key={who} transform={`translate(${at[0]} ${at[1]})`}><Reindeer who={who} walks /></g>)}
    </g>
  );
}

/** A present as he carries them: a white parcel, green string, one red button, the light in it showing at its seam. */
export function Gift(props: { readonly s?: number; readonly shut?: boolean }) {
  return (
    <g transform={`scale(${props.s ?? 1})`}>
      <Ink d="M-24 -30L10 -30L24 -36V-6L10 1H-24Z" fill="var(--sheet)" /><path d="M10 -29L23 -34V-7L10 0Z" fill="var(--sheet-2)" />
      <Ink d="M-24 -30L-9 -37H25L10 -30Z" fill="var(--sheet)" w={2} off={0} />
      {props.shut !== true && <path d="M-22 -22H9L23 -28" stroke="var(--glow)" strokeWidth="3" fill="none" />}
      <path d="M-9 0V-30L4 -37M17 -4V-33L-16 -33" stroke="var(--fir)" strokeWidth="2.6" fill="none" />
      <ellipse cx="0" cy="-34" rx="9.5" ry="4.2" fill="var(--sack)" stroke="var(--k)" strokeWidth="1.8" /><path d="M-6.5 -35C-6.5 -42 6.5 -42 6.5 -35C6 -32.4 -6 -32.4 -6.5 -35Z" fill="var(--coat)" stroke="var(--k)" strokeWidth="1.8" />
    </g>
  );
}

/** Whether things move by themselves on these pages, by the motion setting's level. */
export const moves = (level: string): boolean => level !== "off";
