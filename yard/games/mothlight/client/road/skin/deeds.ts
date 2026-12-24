// The small things an answer sends on their way over a painting of the road: a heart, buttons, a flame, and what the water
// and the fire do as they take one. Flat shapes in the painting's own warm light. deeds.tsx moves them.

import { CHART } from "./chart.ts";

const FLAME = { heart: "#fff6d8", glow: "#ffd58a", edge: "#f2a24a", ember: "#c4502c" } as const;
const INK = "#1a1320";
/** The edge moonlight has on the water, by act. */
const RIM: Readonly<Record<number, string>> = { 1: "#b4e0e6", 2: "#a9c8ff", 3: "#eab4c6" };

const svg = (view: string, body: string): string => `<svg viewBox="${view}" width="100%" height="100%" style="display:block;overflow:visible" aria-hidden="true">${body}</svg>`;
const HEART = "M20 36C8 27 2 19 2 11.500A9.300 9.300 0 0 1 20 8A9.300 9.300 0 0 1 38 11.500C38 19 32 27 20 36Z";
const heart = (body: string, lit: string): string =>
  `<path d="${HEART}" fill="${body}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 36C8 27 2 19 2 11.500A9.300 9.300 0 0 1 10 2.600C6 9 10 25 20 36Z" fill="${INK}" opacity=".28"/><path d="M25 7.500Q32 4 35 10.500Q35.500 14 33 17.500Q33 10 25 7.500Z" fill="${lit}"/>`;

/** A long feather in Pip's colours, its quill at 0 0. */
export const FEATHER = `<path d="M0 0Q-60 -26 -138 6Q-80 36 0 6Z" fill="#2b8f97"/><path d="M0 2Q-60 -12 -138 6Q-80 22 0 6Z" fill="${FLAME.glow}"/><circle cx="-96" cy="4" r="9" fill="#14304a"/><circle cx="-96" cy="4" r="4" fill="${FLAME.heart}"/><path d="M4 3L-138 6" stroke="#4a2c22" stroke-width="2.500"/><path d="M-40 -13l14 12M-66 -14l16 14M-40 20l14 -14M-66 24l16 -17" stroke="#14304a" stroke-width="1.500"/>`;

export const DEED = {
  heart: svg("0 0 40 38", heart("#cf4a54", "#ffc4b4")),
  /** What heals is warm all through. */
  warmth: svg("0 0 40 38", heart(FLAME.edge, FLAME.heart)),
  button: svg("0 0 30 30", `<circle cx="15" cy="16" r="13" fill="#6b4654" stroke="${INK}" stroke-width="1.600"/><circle cx="15" cy="14.600" r="12.200" fill="#efc3ae"/><path d="M4.500 11Q8 3.500 16 3.300" stroke="#fff0dd" stroke-width="2.400" fill="none" stroke-linecap="round"/><circle cx="15" cy="14.600" r="8.400" fill="none" stroke="#a06a80" stroke-width="1.600"/>${[[12, 11.600], [18, 11.600], [12, 17.600], [18, 17.600]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.900" fill="${INK}"/>`).join("")}`),
  flame: svg("-6 -11 12 12", [[1, FLAME.edge], [0.74, FLAME.glow], [0.44, FLAME.heart]].map(([k, color]) => `<path transform="scale(${k})" d="M0 0C-3.400 0-4.600-2.600-3.600-5C-3-6.500-1.200-7.200-.8-10C1.400-8.400 4.300-5.600 4-2.700C3.800-.9 2.200 0 0 0Z" fill="${color}"/>`).join("")),
  /** The one the harbour cat has in her mouth. */
  feather: svg("-141 -30 150 68", FEATHER),
} as const;
export type DeedPicture = keyof typeof DEED;

export const deedStyle = `
.deeds{position:absolute;inset:0;z-index:4;pointer-events:none}
.deeds>*,.deeds>*>*{position:absolute}
.deeds>*{opacity:0}
.deeds b{font-size:34px;line-height:1;font-weight:600;white-space:nowrap;color:${CHART.pale};-webkit-text-stroke:6px rgba(${CHART.night},.82);paint-order:stroke;letter-spacing:0}
.deeds b[data-cost]{color:#ff9d92}
.deed-ring{border-radius:50%;border:2.500px solid var(--rim);box-sizing:border-box}
.deed-drop{border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:var(--rim)}
.deed-bloom{border-radius:50%;background:radial-gradient(circle,rgba(${CHART.glow},.85),rgba(${CHART.glow},.34) 34%,transparent 68%)}
.deed-lit{filter:drop-shadow(0 0 10px rgb(${CHART.glow}))}
.deed-smoke{border-radius:50%;background:radial-gradient(circle,rgba(150,160,182,.55),rgba(120,130,152,.2) 52%,transparent 72%)}
.deed-black{border-radius:50%;background:radial-gradient(circle,rgba(6,5,10,.9),rgba(10,8,16,.5) 50%,transparent 72%)}
.deed-spark{border-radius:50%;background:${FLAME.glow};box-shadow:0 0 6px ${FLAME.edge}}
.deed-streak{border-radius:3px;background:${FLAME.glow};box-shadow:0 0 8px rgba(${CHART.glow},.6)}
.deed-mark{display:grid;place-items:center;border-radius:50%;background:rgba(${CHART.night},.86);border:2px solid ${CHART.warm};color:${CHART.pale};box-shadow:0 0 18px rgba(${CHART.glow},.4)}
.deed-mark[data-cost]{border-color:${CHART.danger};color:${CHART.danger};box-shadow:0 0 18px rgba(241,120,104,.35)}
.deed-mark svg{position:static}
.deed-shine{position:absolute;overflow:hidden;border-radius:10px;inset:0}
.deed-shine i{position:absolute;top:-20%;bottom:-20%;width:46%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,246,216,.85),transparent)}
`;
export const rimOf = (act: number): string => RIM[act] ?? RIM[1]!;
