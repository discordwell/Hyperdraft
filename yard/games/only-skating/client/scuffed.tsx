// A card that comes round again in one line is seen to be the used one (mechanics/line/stale.ts goes by the card and not by
// its name, so two of one name may lie side by side in her hand, one fresh and one that counts for half): bits are out of
// its edge, grip tape holds its corner, and the picture is scraped to the paper; more of it at a quarter, and most at
// nothing. It says nothing in words or figures: the card has its own smaller number, paler (signs.tsx `countingLess`), and why is
// said under the pointer (fight.tsx `againOf`).
//
// The rules are the hand's own (`SCUFFED`, in the fight's page while a card there is worn), so no page before it carries them.

import type { CSSProperties, ReactNode } from "react";
import { PALETTE } from "./skin/inks.ts";

/** How far gone a card is that still counts for this share of itself: 1 to 3. */
export type Scuffs = 1 | 2 | 3;
export const scuffsOf = (share: number): Scuffs => (share === 0 ? 3 : share < 0.5 ? 2 : 1);

/** What the element round a hand's card carries. `uid`: two worn cards side by side are not scraped alike. */
export const scuffed = (share: number | undefined, uid: number): { readonly "data-scuffed"?: Scuffs; readonly style?: CSSProperties } =>
  share === undefined ? {} : { "data-scuffed": scuffsOf(share), style: { "--scraped": uid % 2 === 0 ? 1 : -1 } as CSSProperties };

/** Round a card drawn by itself: `counts` is how much of itself it counts for, where that is less than the whole. */
export function Scuffed(props: { readonly counts: number | undefined; readonly uid: number; readonly children: ReactNode }) {
  const used = scuffed(props.counts, props.uid);
  return <div {...used} style={{ display: "contents", ...used.style }}>{props.children}</div>;
}

/** The same numbers each time, so that a card's scrapes never move. */
function dice(seed: number): (from: number, to: number) => number {
  let s = seed;
  return (from, to) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return from + (to - from) * (s / 4294967296);
  };
}
const n = (x: number): string => String(Math.round(x * 10) / 10);
const url = (box: string, body: string, stretch = false): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${box}'${stretch ? " preserveAspectRatio='none'" : ""}>${body}</svg>`).replace(/%20/g, " ").replace(/%3D/g, "=").replace(/%2F/g, "/").replace(/%3A/g, ":")}")`;

/** A scrape over a picture 200 by 120: grit dragged across it, each grain its own thin tear, thick where it bit and gone where it let go. */
function scrape(roll: ReturnType<typeof dice>, x: number, y: number, long: number, wide: number, tears: number): string {
  const lean = -0.34;
  return Array.from({ length: tears }, (_, i) => {
    const across = wide * ((i + roll(-0.4, 0.4)) / tears - 0.5), from = x + roll(-0.12, 0.3) * long, to = x + long * roll(0.6, 1.05);
    const mid = roll(0.25, 0.7), fat = roll(0.5, 2.6) * (1 - Math.abs(across / wide));
    const at = (t: number, off: number): string => `${n(from + (to - from) * t)} ${n(y + across + (from + (to - from) * t - x) * lean + off)}`;
    return `M${at(0, 0)}L${at(mid * 0.5, -fat * 0.6)}L${at(mid, -fat)}L${at(1, 0)}L${at(mid, fat)}L${at(mid * 0.6, fat * 0.4)}Z`;
  }).join("");
}
const SCRAPES: Readonly<Record<Scuffs, string>> = (() => {
  const roll = dice(7);
  const a = scrape(roll, 46, 92, 118, 34, 13), b = scrape(roll, 4, 62, 150, 40, 15), c = scrape(roll, 70, 118, 140, 46, 17);
  return { 1: a, 2: a + b, 3: a + b + c };
})();

/** The bits out of the edge of a card 100 by 140, `bites` of them, none so deep that it comes to the words: the dark it lies on, laid over it. (A mask on a card that moves left parts of it undrawn.) */
function bitten(seed: number, bites: number, deep: number): string {
  const roll = dice(seed);
  const holes = Array.from({ length: bites }, (_, i) => {
    const side = i % 4, along = roll(0.1, 0.94), d = roll(0.45, 1) * deep, w = roll(1.6, 4.4);
    // Down the left, down the right, and along the foot; the top is the kind's cut and is only nicked.
    const at = side === 0 ? [0, along * 140, 1, 0] : side === 1 ? [100, along * 140, -1, 0] : side === 2 ? [along * 100, 140, 0, -1] : [i % 8 === 3 ? 100 : 0, 24 + along * 60, i % 8 === 3 ? -1 : 1, 0];
    const [x, y, dx, dy] = at as [number, number, number, number];
    const p = (t: number, into: number): string => `${n(x + dy * t * w + dx * into)} ${n(y + dx * t * w + dy * into)}`;
    return `M${p(-1.3, -1)}L${p(-0.7, d * 0.5)}L${p(-0.2, d * 0.8)}L${p(0.25, d)}L${p(0.6, d * 0.4)}L${p(1.2, -1)}Z`;
  });
  return url("0 0 100 140", `<path fill='${PALETTE.ink}' d='${holes.join("")}'/>`, true);
}

/** A strip of grip tape 120 by 34: black, sharp with grit, torn off by hand at both ends. */
const TAPE = (() => {
  const roll = dice(23);
  const torn = (x: number, way: number): string => Array.from({ length: 8 }, (_, i) => `${n(x + way * roll(0, 5))} ${n(way > 0 ? (i * 34) / 7 : 34 - (i * 34) / 7)}`).join("L");
  const grit = (many: number): string => Array.from({ length: many }, () => `M${n(roll(4, 116))} ${n(roll(1, 33))}h${n(roll(0.5, 1.2))}`).join("");
  return url("0 0 120 34", `<path fill='#24262f' d='M${torn(0, 1)}L${torn(120, -1)}Z'/><path stroke='#0e0f13' stroke-width='.9' d='${grit(170)}'/><path stroke='#4a4e5a' stroke-width='.7' d='${grit(170)}'/><path stroke='#5d6270' stroke-width='.8' d='M4 .4H116M4 33.6H116'/>`, true);
})();

const LOOK: Readonly<Record<Scuffs, { readonly bites: string; readonly fades: string; readonly tape: string }>> = {
  1: { bites: bitten(5, 9, 4), fades: "saturate(0.72) brightness(0.94)", tape: "width: 40cqw; height: 13cqw;" },
  2: { bites: bitten(11, 17, 5), fades: "saturate(0.4) brightness(0.86)", tape: "width: 50cqw; height: 18cqw;" },
  3: { bites: bitten(17, 27, 6), fades: "saturate(0.08) brightness(0.72)", tape: "width: 62cqw; height: 25cqw;" },
};

// The bites are laid twice, in one place: into the edge, and over the face that lies in it (stickers.ts: so far in, and
// further on a card that is fixed or held). A fixed card's second edge has the card's own `::after`.
const FACE = ".card > div:has(> .card-bar)";
export const SCUFFED = `
[data-scuffed] .card-window::after { content: ""; position: absolute; inset: 0; transform: scaleX(var(--scraped, 1)); pointer-events: none; }
[data-scuffed] ${FACE}::before { content: ""; position: absolute; inset: -2cqw; z-index: 1; pointer-events: none; }
[data-scuffed] .card[data-selected="true"] > div:has(> .card-bar)::before { inset: -3.4cqw; }
[data-scuffed] .card[data-upgraded] > div:has(> .card-bar)::before { inset: -2.7cqw; }
[data-scuffed] ${FACE}::after { content: ""; position: absolute; z-index: 1; left: 88cqw; top: 13cqw; translate: -50% -50%; rotate: 42deg; background: ${TAPE} 0 0 / 100% 100% no-repeat; pointer-events: none; }
${([1, 2, 3] as const)
  .map((k) => {
    const scraped = url("0 0 200 120", `<path fill='${PALETTE.bone}' d='${SCRAPES[k]}'/>`);
    return `[data-scuffed="${k}"] :is(.card:has(.card-bar), ${FACE})::before { background-image: ${LOOK[k].bites}; background-size: 100% 100%; }
[data-scuffed="${k}"] .card-window img { filter: ${LOOK[k].fades}; }
[data-scuffed="${k}"] .card-window::after { background: ${scraped} 50% 50% / cover no-repeat; }
[data-scuffed="${k}"] ${FACE}::after { ${LOOK[k].tape} }`;
  })
  .join("\n")}
`;
