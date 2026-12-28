// What cannot be had is not shaken: it says what is missing. The containers she has not got open and are hollow, the drop
// drains to what she has; and where nothing is missing, the racks or the hands that are full shut once. Nothing is paid
// and nobody waits for it; what stands open stays so while the page stands. (Asked for so, 2026-12-23.)

import type { No } from "../../rules/observe.ts";
import { pace } from "./pace.ts";

export type Answers = { readonly no: () => void; /** A knock on a container with nothing in it, so many ms from now. */ readonly empty: (how: { readonly after: number }) => void };

const TAKES = 350;
/** The doors strike the stop at this share of it. */
const STOP = 0.42;
const SWING = [1, -0.44, -0.2, -0.33, -0.3].map((x, i) => ({ transform: `scaleX(${x})`, offset: [0, STOP, 0.62, 0.82, 1][i]!, easing: i === 0 ? "cubic-bezier(.5, 0, .9, .6)" : "ease-out" }));
const shuts = (from: number, to: number): Keyframe[] => [from, to, to, from].map((y, i) => ({ transform: `scaleY(${y})`, offset: [0, 0.4, 0.62, 1][i]!, easing: "ease-in-out" }));
const SWELL = [{ scale: 1 }, { scale: 1.16, offset: 0.35 }, { scale: 1 }];
/** What of hers is full when this is the reason. */
const FULL: Readonly<Partial<Record<No, "racks" | "hands" | "blood">>> = { racks: "racks", hands: "hands", whole: "blood" };

/** `no`: the thing on the page that was pressed. A hand shuts by its fingers, which go down into the palm. */
export function refuse(no: HTMLElement, says: Answers): void {
  const ms = TAKES * pace(), price = no.querySelector<HTMLElement>('.hf-price[data-poor="true"]'), all = (css: string): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(css)];
  if (price !== null) {
    price.dataset["open"] = "";
    const leaves = price.querySelectorAll(".hf-leaf");
    if (leaves.length > 0) says.empty({ after: ms * STOP }); else says.no();
    if (ms === 0) return;
    leaves.forEach((leaf) => leaf.animate(SWING, ms));
    price.querySelector(".hf-drains")?.animate([{ clipPath: "inset(0 0 0 0)" }, {}], { duration: ms, easing: "cubic-bezier(.3, 0, .3, 1)" });
    return;
  }
  // At a dock what is missing of the price is an outline from the first (`look/dock.tsx`): it swells.
  const lacks = no.querySelectorAll<HTMLElement>('.lk-cost > [data-lacks="true"]');
  if (lacks.length > 0) {
    says.empty({ after: 0 });
    if (ms > 0) lacks.forEach((el) => el.animate(SWELL, ms));
    return;
  }
  says.no();
  if (ms === 0) return;
  const full = no.dataset["short"] === "racks" ? "racks" : FULL[(no.dataset["why"] ?? "done") as No];
  const racks = full === "racks" ? all(".hf-bar .hf-rack") : [], hands = full === "hands" ? all(".hf-lifting .hf-hand > path:first-child") : [];
  for (const el of racks) for (const pseudoElement of ["::before", "::after"]) el.animate(shuts(0, 1), { duration: ms, pseudoElement });
  for (const el of hands) el.animate(shuts(1, 0.3), ms);
  if (full === "blood") all('.hf-bar [data-value-of="blood"] > .hf-mark')[0]?.animate(SWELL, ms);
  // Nothing of hers is the reason: the words are.
  if (racks.length + hands.length === 0) no.querySelector("[data-why], .hf-why")?.animate(SWELL, ms);
}
