// What hangs and lies on the trading boat, drawn over her painting: the cloths and their pegs, the little lamps, the boards;
// and how they move. Only opacity and place change.

import { night, shadowText, warm } from "./look.ts";
import { MASTS } from "../lighter.ts";
import { nights } from "./pictures/kit.ts";

const LIT = { heart: "#ffedbd", glow: "#fbc877", edge: "#d5874c", hem: "#9a5644", ink: "#33201d" } as const;
const WOOD = { light: "#c49a6c", face: "#a67c55", dark: "#5d4236", iron: "#17131f" } as const;

/** Each cloth's own cut, in shares of its width and height: no two have the same hem. */
const CUTS = [
  "M.012 .03Q.16 .058 .3 .026Q.5 .062 .7 .024Q.86 .052 .985 .016Q1.004 .3 .984 .55Q.992 .8 .972 .962Q.8 1.002 .6 .972Q.35 .956 .034 .988Q.004 .7 .02 .5Q0 .2 .012 .03Z",
  "M.02 .02Q.16 .05 .3 .028Q.5 .058 .7 .026Q.84 .056 .99 .03Q.98 .35 .996 .6Q.984 .84 .99 .978Q.74 .954 .52 .984Q.24 1.004 .012 .962Q.03 .66 .008 .42Q.02 .2 .02 .02Z",
  "M.01 .026Q.15 .056 .3 .024Q.5 .064 .7 .026Q.85 .05 .988 .022Q1 .26 .98 .5Q1 .78 .978 .984Q.82 .962 .62 .99Q.3 .97 .02 .976Q.012 .74 .026 .52Q-.004 .3 .01 .026Z",
  "M.016 .018Q.15 .052 .3 .026Q.5 .06 .7 .028Q.86 .054 .986 .028Q.976 .28 .994 .52Q.98 .76 .986 .956Q.7 .994 .46 .968Q.2 .964 .022 .99Q.006 .72 .018 .46Q.022 .2 .016 .018Z",
  "M.01 .03Q.16 .054 .3 .028Q.5 .06 .7 .022Q.84 .05 .99 .02Q.984 .32 .998 .56Q.982 .82 .984 .98Q.78 .97 .55 .992Q.26 .966 .026 .97Q.004 .66 .022 .4Q0 .2 .01 .03Z",
] as const;
const cut = (i: number, w: number, h: number): string => CUTS[i % CUTS.length]!.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${(Number(x) * w).toFixed(1)} ${(Number(y) * h).toFixed(1)}`);

/** Card `i`'s piece of sailcloth, `w` by `h`: with its lamp behind it, or in the dark of the act's night. */
export function clothArt(i: number, w: number, h: number, act: number, lit: boolean): string {
  const n = nights[act - 1]!, d = cut(i, w, h), id = `cloth-${i}-${lit ? "lit" : "out"}`, x = (t: number) => (t * w).toFixed(1), y = (t: number) => (t * h).toFixed(1);
  const seam = `M${x(0.5 + (i - 2) * 0.05)} 6Q${x(0.52)} ${y(0.5)} ${x(0.48 + (i - 2) * 0.05)} ${y(0.97)}`;
  const folds = `M${x(0.03)} ${y(0.05)}Q${x(0.07)} ${y(0.4)} ${x(0.035)} ${y(0.9)}M${x(0.965)} ${y(0.05)}Q${x(0.93)} ${y(0.5)} ${x(0.962)} ${y(0.92)}M${x(0.3)} ${y(0.03)}Q${x(0.26)} ${y(0.06)} ${x(0.2)} ${y(0.07)}M${x(0.7)} ${y(0.03)}Q${x(0.75)} ${y(0.06)} ${x(0.8)} ${y(0.07)}`;
  // Mended at a corner: a scrap of other cloth, sewn on.
  const patch = i % 2 === 0 ? `<g transform="translate(${x(0.07)} ${y(0.905)}) rotate(${i * 6 - 9})"><path d="M0 2L31-1L36 17L5 23Z" fill="${lit ? LIT.edge : n.far}" fill-opacity="${lit ? 0.7 : 0.9}"/><path d="M4-3l1 7M14-4l1 7M24-5l1 7M32 5l7-1M33 12l7-1M28 16l1 7M17 18l1 7M8 19l1 7M-2 8l7-1M0 16l7-1" stroke="${lit ? LIT.hem : n.haze}" stroke-width="1.700" stroke-opacity=".75" stroke-linecap="round"/></g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" style="display:block;overflow:visible"><defs>${lit
    ? `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x(0.5)}" cy="${y(0.46)}" r="${(h * 0.62).toFixed(1)}"><stop offset="0" stop-color="${LIT.heart}"/><stop offset=".62" stop-color="${LIT.heart}"/><stop offset=".8" stop-color="${LIT.glow}"/><stop offset="1" stop-color="${LIT.edge}"/></radialGradient>`
    : `<linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${n.far}"/><stop offset="1" stop-color="${n.near}"/></linearGradient>`}</defs>
    <path d="${d}" fill="url(#${id})"/><path d="${folds}" stroke="${lit ? LIT.hem : n.deep}" stroke-width="5" stroke-opacity="${lit ? 0.28 : 0.5}" stroke-linecap="round" fill="none"/><path d="${seam}" stroke="${lit ? LIT.hem : n.deep}" stroke-width="2" stroke-opacity=".4" fill="none"/>${patch}
    <path d="${d}" fill="none" stroke="${lit ? LIT.hem : n.rim}" stroke-width="${lit ? 2.5 : 1.6}" stroke-opacity="${lit ? 0.75 : 0.34}"/></svg>`;
}

/** A wooden peg astride the line, its legs down over the hem. */
export const PEG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 30" width="14" height="30" style="display:block;overflow:visible"><path d="M2.500 5Q7-1 11.500 5L12.300 29H9L7.700 14H6.300L5 29H1.700Z" fill="${WOOD.face}" stroke="${WOOD.iron}" stroke-width="1.400" stroke-linejoin="round"/><path d="M4 6L3.200 27" stroke="${WOOD.light}" stroke-width="1.800" stroke-linecap="round"/><path d="M2 11h10" stroke="${WOOD.dark}" stroke-width="2.200"/></svg>`;

const FLAME_D = "M0 0C-3.400 0-4.600-2.600-3.600-5C-3-6.500-1.200-7.200-.8-10C1.400-8.400 4.300-5.600 4-2.700C3.800-.9 2.200 0 0 0Z";
const flame = (x: number, y: number, k: number): string => `<path transform="translate(${x} ${y}) scale(${k})" d="${FLAME_D}" fill="${LIT.glow}"/><path transform="translate(${x} ${y}) scale(${k * 0.55})" d="${FLAME_D}" fill="#fff6d8"/>`;
/** A find's own small lamp, in the straw beside it: the lamp, and the flame that is out where it is too dear. */
export const DISH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 24" width="40" height="24" style="display:block;overflow:visible"><path d="M3 9Q18 14 30 8Q36 5 39 6Q37 13 31 16Q27 22 18 22Q6 21 3 9Z" fill="${WOOD.dark}" stroke="${WOOD.iron}" stroke-width="1.600"/><path d="M5 11Q18 15 31 10" stroke="${WOOD.light}" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M3 10q-5 0 -4 5t7 3" stroke="${WOOD.iron}" stroke-width="2.600" fill="none"/></svg>`;
export const WICK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 24" width="40" height="24" style="display:block;overflow:visible">${flame(37, 7, 2)}</svg>`;

/** One of Pip's lights on her rail; and the hook that waits for the next. */
export const SOLD_LIGHT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 58" width="30" height="58" style="display:block;overflow:visible"><circle cx="15" cy="38" r="26" fill="${LIT.glow}" opacity=".16"/><circle cx="15" cy="38" r="17" fill="${LIT.glow}" opacity=".2"/><path d="M15 0V17" stroke="${WOOD.iron}" stroke-width="2.200"/><path d="M6 27H24L26 50H4Z" fill="${LIT.glow}"/>${flame(15, 49, 1.7)}<path d="M3 50H27V55H3ZM4 27L15 17L26 27Z" fill="${WOOD.iron}"/><path d="M6 27L4 50M24 27L26 50M15 27V34" stroke="${WOOD.iron}" stroke-width="1.800"/></svg>`;
export const HOOK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 58" width="30" height="58" style="display:block;overflow:visible"><path d="M15 0V12Q15 16 19 17Q25 20 22 26Q18 31 12 28" fill="none" stroke="${WOOD.iron}" stroke-width="6" stroke-linecap="round"/><path d="M15 0V12Q15 16 19 17Q25 20 22 26Q18 31 12 28" fill="none" stroke="${WOOD.light}" stroke-width="2.400" stroke-linecap="round"/></svg>`;

/** Her masts and stays over the top of her painting, for a window that shows more sky than it has: 1728 by 600 px, standing on its upper edge. */
export function topsArt(act: number): string {
  const n = nights[act - 1]!, mast = (x: number, w: number): string => `<path d="M${x - w * 0.36} 0h${w * 0.72}V601h-${w * 0.72}Z" fill="url(#tops-${x})"/><path d="M${x - w * 0.16} 0V601M${x + w * 0.14} 0V601" stroke="${n.deep}" stroke-width="2.500" stroke-opacity=".6"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1728 600" width="1728" height="600" style="display:block"><defs>${Object.values(MASTS).map(({ x }) => `<linearGradient id="tops-${x}"><stop offset="0" stop-color="${x < 800 ? "#4a3a48" : n.rim}"/><stop offset=".16" stop-color="#4a3a48"/><stop offset=".84" stop-color="#1c1626"/><stop offset="1" stop-color="${x < 800 ? n.rim : "#1c1626"}"/></linearGradient>`).join("")}</defs>
    <path d="M75 0L77 600M78 0L83 600M1394 0L1391 600M1396 0L1403 600" stroke="${n.deep}" stroke-width="3" stroke-opacity=".85"/>${mast(MASTS.fore.x, 26)}${mast(MASTS.main.x, 34)}</svg>`;
}

const wide = (d: string, more: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 70" preserveAspectRatio="none">${`<path d="${d}" fill="#3a2a30" stroke="#120e18" stroke-width="2" vector-effect="non-scaling-stroke"/>`}${more}</svg>`)}")`;
/** A board of driftwood that says what is done there. */
const BOARD = wide("M4 6Q60 2 122 5T236 4Q239 20 236 34T237 66Q170 69 118 65T4 67Q1 48 4 34T4 6Z", `<path d="M10 20Q80 15 150 21T230 18M12 38Q70 43 130 37T228 41M10 55Q90 51 160 56T230 53" stroke="#120e18" stroke-opacity=".4" stroke-width="1.600" fill="none"/><path d="M6 8Q60 4 122 7T234 6" stroke="#c49a6c" stroke-opacity=".6" stroke-width="1.600" fill="none"/>`);

export const traderStyle = `
.trader{position:absolute;pointer-events:none}
.trader-boat{position:absolute;left:0;top:0;width:1728px;height:898px;transform-origin:0 0}
.trader-rides,.trader-layer{position:absolute;inset:0}
.trader-tops{position:absolute;left:0;bottom:100%}
.trader-rides{transform-origin:50% 88%}
.trader button{pointer-events:auto}
.trader i{display:block;pointer-events:none}
.trader-slot{position:absolute;width:0;height:0}
.trader-sways{position:absolute;left:0;top:0;transform-origin:0 0}
.trader-hangs{position:absolute;transform-origin:50% 0;transition:rotate .22s,translate .22s}
.trader-slot[data-sold] .trader-hangs{opacity:0;pointer-events:none}
.trader-halo{position:absolute;left:-34%;right:-34%;top:-16%;bottom:-22%;background:radial-gradient(closest-side,${warm(0.62)} 48%,${warm(0.2)} 72%,transparent)}
.trader-cloth{position:absolute;inset:0}
.trader .trader-pick{position:absolute;display:block;padding:0;border:0;background:none;box-shadow:none;min-width:0;min-height:0;color:inherit;text-transform:none;letter-spacing:0;text-align:center;font-family:var(--font-body);font-weight:500;filter:none}
.trader :is(.trader-pick,.trader-board):disabled{opacity:1;background-color:transparent;border:0}
.trader-card{position:relative;display:block;border-radius:14px;box-shadow:0 3px 9px rgba(51,32,29,.55)}
.trader-shade{position:absolute;inset:0;border-radius:13px;background:${night(0.46)}}
.trader-slot [data-refused]{animation:none}
.trader-lit,.trader-shade{transition:opacity .3s}
[data-out] .trader-lit{opacity:0}
.trader-slot:not([data-out]) .trader-shade{opacity:0}
.trader-price{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:7px;font-family:var(--font-display);line-height:1;color:${LIT.ink};pointer-events:none}
.trader-price[data-short]{color:var(--pale);opacity:.82}
.trader-price[data-tag]{left:auto;right:-5px;padding:0 9px 0 7px;rotate:3deg;border-radius:3px 9px 9px 3px;background:${LIT.heart};border:1.5px solid ${LIT.hem};box-shadow:0 3px 6px ${night(0.5)}}
.trader-price[data-tag][data-short]{background:${night(1)};border-color:var(--soft);opacity:1}
.trader-peg{position:absolute;top:-10px;width:14px;height:30px;margin-left:-7px;transform-origin:50% 9px}
.trader-hangs:has(.trader-pick:is(:hover,:focus-visible):not(:disabled,[data-gone])){rotate:0deg;translate:0 -3px;z-index:2}
.trader-slot:has(.trader-pick:is(:hover,:focus-visible)){z-index:2}
.trader-sways:has(.trader-pick:is(:hover,:focus-visible)){animation-play-state:paused!important}
.trader-pick .trader-card,.trader-pick .trader-find{transition:transform .18s}
.trader-pick:is(:hover,:focus-visible):not(:disabled,[data-gone]) .trader-card{transform:scale(1.035)}
.trader-pick:is(:hover,:focus-visible):not(:disabled) .trader-find{transform:translateY(-7px) scale(1.05)}
.trader-pick:is(:hover,:focus-visible){outline:none}
.trader-pick:focus-visible .trader-card{box-shadow:0 0 0 4px ${LIT.heart}}
.trader-glow{position:absolute;border-radius:50%;background:radial-gradient(closest-side,${warm(0.62)},${warm(0.24)} 46%,transparent)}
.trader-lamp{position:absolute;width:40px;height:24px}
.trader-find{display:block;position:absolute;left:50%;top:0;translate:-50% 0;filter:drop-shadow(0 6px 6px ${night(0.7)})}
.trader-said{position:absolute;display:grid;justify-items:center;align-content:start;text-shadow:${shadowText};color:var(--pale)}
.trader-said b{font-family:var(--font-display);font-weight:400;display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;column-gap:12px;line-height:1.1;white-space:nowrap}
.trader-said b>span{font-size:0.84em;color:var(--warm)}
[data-out] .trader-said b>span{color:var(--soft)}
[data-out] .trader-said{color:var(--soft)}
[data-out] .trader-find{filter:brightness(.62) saturate(.8)}
.trader-said .rule{display:block;text-wrap:balance}
.trader-rail i{position:absolute;width:30px;height:58px;margin-left:-15px;transform-origin:50% 0}
.trader .trader-board{position:absolute;display:grid;place-items:center;align-content:center;gap:6px;border:0;border-radius:0;box-shadow:none;background:${BOARD} 0 0/100% 100% no-repeat;color:var(--pale);font-family:var(--font-display);font-weight:400;font-size:24px;line-height:1.12;text-transform:none;letter-spacing:0;padding:12px 16px;text-align:center;text-wrap:balance;min-height:0;transition:filter .15s,color .15s,translate .15s}
.trader .trader-board:is(:hover,:focus-visible):not(:disabled){color:var(--warm);filter:brightness(1.35);translate:0 -2px;outline:none}
.trader .trader-board:disabled{color:var(--soft)}
.trader-board>span{display:inline-flex;align-items:center;gap:7px;color:var(--warm)}
.trader-board:disabled>span{color:var(--soft)}
.trader .trader-ropes{position:absolute;bottom:calc(100% - 9px);width:3px;background:linear-gradient(90deg,${WOOD.light},${WOOD.dark});opacity:.8}
.trader-burns::before{content:"";position:absolute;left:44px;top:-262px;width:152px;height:236px}
.trader-burns::after{content:"";position:absolute;left:-34px;top:-352px;width:300px;height:300px;border-radius:50%;background:radial-gradient(closest-side,${warm(0.6)},${warm(0.22)} 45%,transparent);opacity:0;transition:opacity .2s;pointer-events:none}
.trader-burns:is(:hover,:focus-visible):not(:disabled)::after{opacity:1}
@media (prefers-reduced-motion:no-preference){
.trader[data-moves] .trader-rides{animation:trader-rides 7.4s ease-in-out infinite}
.trader[data-moves] .trader-sways{animation:trader-sways 6s ease-in-out infinite}
}
@keyframes trader-rides{0%,100%{transform:translateY(-3px) rotate(-.1deg)}50%{transform:translateY(3px) rotate(.1deg)}}
@keyframes trader-sways{0%,100%{transform:rotate(-.42deg)}50%{transform:rotate(.42deg)}}
`;
