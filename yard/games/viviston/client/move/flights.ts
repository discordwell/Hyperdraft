// What a choice brings goes to where it belongs: a part to its place on her, blood and containers to the bar. It lies
// over the pages, belongs to none of them and holds nobody up: the next press ends it.

import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import type { Spot } from "./press.ts";

type Look = { readonly x: number; readonly y: number; readonly scale: number; readonly turn?: number; readonly seen?: number };
type Flight = { readonly el: HTMLElement; readonly from: number; readonly ms: number; /** 0 to 1; null while its place is not known. */ readonly at: (t: number) => Look | null; readonly done: (() => void) | undefined };

let flights: Flight[] = [];
let frame = 0;
function layer(): HTMLElement {
  const old = document.getElementById("hf-moves");
  if (old !== null) return old;
  const el = Object.assign(document.createElement("div"), { id: "hf-moves", inert: true });
  el.setAttribute("aria-hidden", "true");
  document.body.append(el);
  return el;
}
function draw(): void {
  const now = performance.now();
  flights = flights.filter((f) => {
    const t = (now - f.from) / f.ms;
    if (t >= 1) return f.el.remove(), f.done?.(), false;
    const look = t < 0 ? null : f.at(t);
    f.el.style.visibility = look === null ? "hidden" : "visible";
    if (look !== null) Object.assign(f.el.style, { transform: `translate(${look.x}px, ${look.y}px) rotate(${look.turn ?? 0}deg) scale(${look.scale})`, opacity: String(look.seen ?? 1) });
    return true;
  });
  frame = flights.length > 0 ? requestAnimationFrame(draw) : 0;
}
/** `el` moves for `ms`, from `wait` on; its middle is at the place it says. */
export function move(el: HTMLElement, wait: number, ms: number, at: Flight["at"], done?: () => void): void {
  layer().append(el);
  el.classList.add("hf-moving");
  flights.push({ el, from: performance.now() + wait, ms, at, done });
  cancelAnimationFrame(frame);
  draw();
}
/** Whatever is on its way is there. */
export function land(): void {
  cancelAnimationFrame(frame);
  frame = 0;
  for (const f of flights.splice(0)) f.el.remove();
}
/** One of the page's own small drawings, to be moved. */
export function drawn(node: ReactNode): HTMLElement {
  const el = document.createElement("span");
  createRoot(el).render(node);
  return el;
}

const middle = (r: DOMRect): Spot => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const mixed = (a: number, b: number, t: number): number => a + (b - a) * t;
/** It lets go slowly and is caught softly. */
const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** From one place to another, which may itself be moving, in a bow: `bend`, how far out of the straight line, as a share of the way. */
export function way(from: Spot, to: () => Spot | null, bend: number): (t: number) => Spot | null {
  return (t) => {
    const end = to();
    if (end === null) return null;
    const p = ease(t), out = Math.sin(Math.PI * p) * bend;
    return { x: mixed(from.x, end.x, p) + (end.y - from.y) * out, y: mixed(from.y, end.y, p) - (end.x - from.x) * out };
  };
}
export { ease, middle, mixed };
