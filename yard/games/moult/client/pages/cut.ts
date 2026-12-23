// A card taken out of the deck is a leaf cut out of a book: the knife goes down beside its fold, the leaf comes away and
// falls out of the page, and a narrow stub is left where it was bound.

import { lift } from "./goes.tsx";
import { CUTS } from "./times.ts";
import { KNIFE, tool } from "./tools.ts";

/** How far in from the fold the knife goes, in shares of the card's width, down its height: no hand cuts quite straight. */
const LINE = [0.085, 0.07, 0.08, 0.066, 0.076] as const;
const line = LINE.map((x, i) => `${100 * x}% ${(100 * i) / (LINE.length - 1)}%`);
const STUB = `polygon(0% 0%, ${line.join(", ")}, 0% 100%)`, LEAF = `polygon(100% 0%, ${line.join(", ")}, 100% 100%)`;

/** Cuts `card` out of `page`, which it is positioned in. `under`: what is left lying in its place. */
export function cutsOut(page: HTMLElement, card: HTMLElement, pace: number, under: "nothing" | "card"): () => void {
  const stub = lift(page, card, card).copy, leaf = lift(page, card, card).copy, w = leaf.offsetWidth, h = leaf.offsetHeight, falls = page.offsetHeight - leaf.offsetTop + 0.2 * h;
  stub.style.clipPath = STUB;
  leaf.style.clipPath = LEAF;
  leaf.style.transformOrigin = "8% 100%";
  if (under === "nothing") card.style.visibility = "hidden";
  leaf.insertAdjacentHTML("beforebegin", tool(KNIFE, w / 310));
  const knife = leaf.previousElementSibling as SVGElement;
  Object.assign(knife.style, { left: leaf.style.left, top: leaf.style.top, zIndex: "4" });
  const cut = CUTS.cut * pace, ran = [
    knife.animate(LINE.map((x, i) => ({ transform: `translate(${x * w}px, ${((i / (LINE.length - 1)) * 1.06 - 0.03) * h}px) rotate(${i % 2 === 0 ? 4 : -2}deg)` })), { duration: cut, fill: "both", easing: "cubic-bezier(.3, 0, .7, 1)" }),
    knife.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80 * pace, delay: cut, fill: "both" }),
    leaf.animate([{ transform: "none" }, { transform: "translateX(1.5%) rotate(2.5deg)", offset: CUTS.cut / (CUTS.cut + CUTS.falls), easing: "cubic-bezier(.45, 0, .9, .6)" }, { transform: `translate(${0.22 * w}px, ${falls}px) rotate(17deg)` }], { duration: cut + CUTS.falls * pace, fill: "both" }),
  ];
  return () => {
    ran.forEach((a) => a.cancel());
    for (const el of [stub, leaf, knife]) el.remove();
    card.style.visibility = "";
  };
}
