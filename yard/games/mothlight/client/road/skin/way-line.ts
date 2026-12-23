// The line of lamps on the last page (../way-line.tsx): paper lanterns as they hang over a harbour at a feast, a colour for
// each kind of stop, the stop's own mark on the paper.

import { LAST_STOP } from "../../../../../packages/core/src/index.ts";
import { night, warm } from "./look.ts";

type Paper = { readonly heart: string; readonly body: string; readonly edge: string };
const PAPER: Readonly<Record<string, Paper>> = {
  fight: { heart: "#fff3c9", body: "#ffd071", edge: "#c98838" },
  hard: { heart: "#ffd9c4", body: "#f58a78", edge: "#a83c50" },
  cove: { heart: "#fffbe6", body: "#f7e3a4", edge: "#b59454" },
  shop: { heart: "#e2fff4", body: "#7fdcc6", edge: "#2f8d8b" },
  wreck: { heart: "#f2fbff", body: "#b5d3e4", edge: "#5b7fa0" },
  dark: { heart: "#f1e6ff", body: "#b9a0ec", edge: "#6a4fa8" },
  [LAST_STOP]: { heart: "#ffffff", body: "#ffe9a8", edge: "#c98838" },
};
const kindOf = (kind: string): string => (kind in PAPER ? kind : kind === "ambush" || kind === "unknown" ? "dark" : "fight");
export const paperOf = (kind: string): string => PAPER[kindOf(kind)]!.body;

const OUT = { heart: "#33456f", body: "#22325c", edge: "#121d3d" }, INK = "#2a1b2c", PALE = "#c9d9ee", IRON = "#0d1533";

/** A paper lantern, 64 across and 74 high, its mark on it: a round one, or for a beacon a tall one with corners. */
export function lampSvg(kind: string, mark: string, lit: boolean): string {
  const { heart, body, edge } = lit ? PAPER[kindOf(kind)]! : OUT, id = `wl-${kindOf(kind)}-${lit ? 1 : 0}`, tall = kind === LAST_STOP;
  const shape = tall ? "M14 12H50L58 24V54L50 66H14L6 54V24Z" : kindOf(kind) === "shop" || kindOf(kind) === "cove" ? "M16 10H48C60 22 60 54 48 66H16C4 54 4 22 16 10Z" : "M20 10H44C66 18 66 58 44 66H20C-2 58 -2 18 20 10Z";
  const ribs = tall ? "M14 12V66M50 12V66" : "M8 25Q32 31 56 25M4.500 38Q32 45 59.500 38M8 52Q32 58 56 52";
  return `<svg viewBox="0 0 64 74" width="100%" height="100%" aria-hidden="true" style="display:block;overflow:visible"><defs><radialGradient id="${id}" cx=".5" cy=".56" r=".62"><stop stop-color="${heart}"/><stop offset=".55" stop-color="${body}"/><stop offset="1" stop-color="${edge}"/></radialGradient></defs>
    <path d="${shape}" fill="url(#${id})" stroke="${IRON}" stroke-width="1.800"/><path d="${ribs}" fill="none" stroke="${edge}" stroke-width="1.600" stroke-opacity="${lit ? 0.55 : 0.9}"/>
    <path d="M20 5H44V12H20ZM22 64H42V70H22Z" fill="${IRON}" stroke="${lit ? edge : "#3a4c78"}" stroke-width="1.200"/>
    <g transform="translate(${tall ? 10 : 13.500} ${tall ? 16.500 : 20}) scale(${tall ? 0.69 : 0.58})" style="color:${lit ? INK : PALE};--chart-sea:${lit ? body : OUT.body};--warm:${lit ? heart : PALE}">${mark}</g></svg>`;
}

/** The line itself: the night round it, its body, and the lay of its strands. */
export function lineSvg(wide: number, high: number, ends: number, low: number, thick: number): string {
  // The parabola of `hang`, as one curve: its middle handle lies twice as far down.
  const d = `M0 ${ends}Q${wide / 2} ${2 * low - ends} ${wide} ${ends}`;
  return `<svg width="${wide}" height="${high}" viewBox="0 0 ${wide} ${high}" fill="none" style="position:absolute;left:0;top:0;overflow:visible"><path d="${d}" stroke="${night(0.8)}" stroke-width="${thick * 2.4}"/><path d="${d}" stroke="#7f6049" stroke-width="${thick * 1.4}"/><path d="${d}" stroke="#f0dcae" stroke-width="${thick * 0.7}" stroke-dasharray="5 4"/></svg>`;
}

/** How bright a lamp behind Pip still is at the end of a run lost. */
export const EMBER = { lit: 0.62, glow: 0.3 } as const;

export const wayStyle = `
.way-line{position:relative;color:var(--pale)}
.way-lamp{position:absolute;display:block;transform-origin:50% 0;animation:way-sways 5.2s ease-in-out infinite alternate}
.way-lamp:nth-of-type(3n){animation-duration:6.4s;animation-delay:-2.1s}.way-lamp:nth-of-type(3n+1){animation-duration:4.6s;animation-delay:-3.3s}
@keyframes way-sways{from{rotate:-1.6deg}to{rotate:1.6deg}}
.way-lamp>*{position:absolute;display:block}
.way-lamp>b{left:calc(50% - .8px);top:0;width:1.6px;background:#7f6049}
.way-lamp>span{left:0;width:100%;aspect-ratio:64/74}
.way-lit{opacity:${EMBER.lit}}
.way-glow{border-radius:50%;background:radial-gradient(closest-side,var(--paper-lit),transparent);mix-blend-mode:screen;opacity:${EMBER.glow};pointer-events:none}
/* Each stands in the water under it. */
.way-wet{border-radius:50%;background:radial-gradient(closest-side,var(--paper-lit),transparent);opacity:${EMBER.glow * 0.5};scale:.55 1;pointer-events:none}
.way-line[data-won] .way-lit{opacity:1}.way-line[data-won] .way-glow{opacity:.62}.way-line[data-won] .way-wet{opacity:.34}
.way-lamp[data-end] :is(.way-lit,.way-glow,.way-wet){opacity:0}
.way-lamp[data-end] .way-out{filter:drop-shadow(0 0 1.500px #ff9d92) drop-shadow(0 0 7px rgba(255,120,110,.75))}
.way-smoke{border-radius:50% 50% 40% 60%;background:radial-gradient(closest-side at 50% 70%,rgba(201,217,238,.5),transparent);animation:way-smokes 3.4s ease-out infinite;pointer-events:none}
@keyframes way-smokes{0%{opacity:0;translate:0 40%;scale:.4 .5}25%{opacity:.8}100%{opacity:0;translate:18% -46%;scale:1.1 1.2}}
/* Past the end the line goes on without a light. */
.way-bulb{position:absolute;translate:-50% 0;border-radius:40% 40% 50% 50%;background:linear-gradient(#0d1533 24%,rgba(74,98,140,.55) 26%,rgba(24,38,76,.8))}
/* Who would go again has the first lamp struck. */
.road-page:has([data-control="again"]:is(:hover,:focus-visible)) .way-line:not([data-won]) .way-lamp:nth-of-type(2):not([data-end]) .way-lit{opacity:1}
.road-page:has([data-control="again"]:is(:hover,:focus-visible)) .way-line:not([data-won]) .way-lamp:nth-of-type(2):not([data-end]) .way-glow{opacity:.8}
.way-line .way-lit,.way-line .way-glow{transition:opacity .3s}
.way-smoke,.way-lamp{will-change:auto}
.last-pack{display:flex;align-items:center;gap:12px}
.last-pack i{position:relative;display:block;width:38px;height:34px}
.last-pack i::before,.last-pack i::after{content:"";position:absolute;left:7px;top:3px;width:21px;height:28px;border-radius:4px;background:#f7f2e2;border:1.500px solid ${night(0.9)};rotate:-11deg}
.last-pack i::after{left:14px;rotate:8deg;background:linear-gradient(${warm(0.9)},#f7f2e2 60%)}
`;
