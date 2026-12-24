// The numbers of the bar go to what they become, and are seen to: each begins as what changes it arrives, or as it is
// paid. The bar is made anew with every page, so what it shows is kept here.

import type { Purse } from "../engine.ts";

/** The lights have a clock of their own (`look/city/burns.ts`). */
export type Counted = "blood" | "containers" | "day";
const COUNTED = ["blood", "containers", "day"] as const;
/** When the first step of a number is, and how long after it each next one: ms. */
export type Steps = { readonly first: number; readonly apart: number };
type Walk = Steps & { readonly from: number; readonly to: number };

let shown: Purse | null = null;
let goal: Purse | null = null;
let walks = new Map<Counted, Walk>();
let began = 0;
let frame = 0;
const hears = new Set<() => void>();
const show = (next: Purse): void => {
  if (shown !== null && COUNTED.every((k) => shown![k] === next[k]) && shown.bloodMax === next.bloodMax) return;
  shown = next;
  for (const h of [...hears]) h();
};
const at = ({ from, to, first, apart }: Walk, t: number): number => {
  const steps = t < first ? 0 : apart <= 0 ? Infinity : 1 + Math.floor((t - first) / apart);
  return to > from ? Math.min(to, from + steps) : Math.max(to, from - steps);
};
function walk(): void {
  const t = performance.now() - began;
  const next: { -readonly [K in keyof Purse]: Purse[K] } = { ...goal! };
  for (const [k, w] of walks) {
    next[k] = at(w, t);
    if (next[k] !== shown?.[k] && shown?.[k] === w.from) swell(k, w);
    if (next[k] === w.to) walks.delete(k);
  }
  show(next);
  frame = walks.size > 0 ? requestAnimationFrame(walk) : 0;
}
/** A number is seen to change: it swells once and has the colour of what becomes of it for as long as it goes. */
function swell(k: Counted, { from, to, apart }: Walk): void {
  const el = document.querySelector(`.hf-bar [data-value-of="${k === "containers" ? "racks" : k}"] > .hf-turns`);
  const color = to > from === (k !== "day") ? "#a9e3d3" : "#ff9384";
  el?.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)", color, offset: 0.3 }, { transform: "scale(1)", color, offset: 0.7 }, { transform: "scale(1)" }], { duration: 420 + apart * Math.abs(to - from), easing: "ease-out" });
}

export const numbers = {
  get: (): Purse | null => shown,
  subscribe: (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h)),
  /** They are this now. */
  set(to: Purse): void {
    cancelAnimationFrame(frame);
    walks.clear();
    show((goal = to));
  },
  /** They become this; what has no time of its own begins at once. A number that is on its way goes on from where it is. */
  go(to: Purse, when: Partial<Record<Counted, Steps>>, within = 320): void {
    if (shown === null) return numbers.set(to);
    const from = shown;
    cancelAnimationFrame(frame);
    goal = to;
    walks = new Map(COUNTED.flatMap((k): [Counted, Walk][] => (from[k] === to[k] ? [] : [[k, { from: from[k], to: to[k], ...(when[k] ?? { first: 0, apart: Math.min(60, within / Math.abs(to[k] - from[k])) }) }]])));
    began = performance.now();
    walk();
  },
  /** They are what they were on their way to. */
  settle(): void { if (goal !== null && walks.size > 0) numbers.set(goal); },
};
