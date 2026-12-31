// What flies over the board while a turn plays: a sign from whoever works to whom it reaches, a number that grows where hours land,
// a hop of whoever works. All of it is laid on one element over the page and leaves nothing behind.

import type { Lies } from "../client/figure/floor.ts";
import type { Sign } from "./says.ts";

type At = readonly [x: number, y: number];
export class Flying {
  private readonly sums = new Map<number, { n: number; at: number; readonly el: HTMLElement }>();
  private up = 0;
  private readonly layer: HTMLElement;
  private readonly draws: (sign: Sign | Lies) => string;
  private readonly size: number;
  constructor(layer: HTMLElement, draws: (sign: Sign | Lies) => string, size: number) {
    this.layer = layer;
    this.draws = draws;
    this.size = size;
  }

  fly(sign: Sign | Lies, from: At, to: At, ms: number, delay = 0): void {
    // More than this at once is only a cloud.
    if (this.up > 22) return;
    this.up++;
    const el = document.createElement("i"), lift = Math.min(70, Math.abs(to[0] - from[0]) * 0.22 + 20), way = ([x, y]: At, by: number): string => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${by})`;
    el.innerHTML = this.draws(sign);
    el.style.cssText = `position:absolute;left:0;top:0;width:${this.size}px;height:${this.size}px;color:var(--paper);filter:drop-shadow(0 0 2px var(--ink))`;
    this.layer.append(el);
    el.animate([{ transform: way(from, 0.7) }, { transform: way([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - lift * 0.5], 1.15) }, { transform: way(to, 1) }], { duration: Math.max(80, ms), delay, fill: "backwards" }).onfinish = () => {
      this.up--;
      el.remove();
    };
  }

  /** A number at somebody (0: him), which adds up while more comes quickly. */
  count(id: number, n: number, [x, y]: At, colour: string): void {
    const now = performance.now(), had = this.sums.get(id);
    let sum = had;
    if (sum === undefined || now - sum.at > 480) {
      had?.el.remove();
      sum = { n: 0, at: now, el: document.createElement("b") };
      sum.el.className = "display";
      sum.el.style.cssText = `position:absolute;left:0;top:0;color:${colour};font-size:${this.size * 1.25}px;line-height:1;-webkit-text-stroke:5px var(--ink);paint-order:stroke fill;font-variant-numeric:tabular-nums`;
      this.layer.append(sum.el);
      this.sums.set(id, sum);
    }
    sum.n += n;
    sum.at = now;
    const { el } = sum, by = 1 + Math.min(this.size < 20 ? 0.4 : 1, sum.n / 260), way = (dy: number, z: number): string => `translate(${x}px,${y + dy}px) translate(-50%,-50%) scale(${z})`;
    el.textContent = sum.n.toLocaleString("en-US");
    for (const a of el.getAnimations()) a.cancel();
    el.animate([{ transform: way(-8, by * 1.3), opacity: 1 }, { transform: way(-14, by), opacity: 1, offset: 0.25 }, { transform: way(-20, by), opacity: 1, offset: 0.7 }, { transform: way(-42, by), opacity: 0 }], { duration: 950, fill: "forwards" }).onfinish = () => {
      if (this.sums.get(id)?.el === el) this.sums.delete(id);
      el.remove();
    };
  }

  /** Whoever leaves takes their number along. */
  gone(id: number): void {
    this.sums.get(id)?.el.remove();
    this.sums.delete(id);
  }

  /** One loud word, for a moment. */
  word(says: string, [from, y]: At, size: number, ms = 1300): void {
    // Over the last seat of a row "GOES HOME" ran out of the page (a player at a desk, 2026-12-30).
    const x = Math.max(4, Math.min(from, this.layer.clientWidth - says.length * size * 0.66 - 8)), el = document.createElement("b"), way = (by: number, lean: number): string => `translate(${x}px,${y}px) translate(0,-50%) rotate(${lean}deg) scale(${by})`;
    el.className = "display";
    el.textContent = says;
    el.style.cssText = `position:absolute;left:0;top:0;color:var(--focus);font-size:${size}px;font-style:italic;line-height:1;-webkit-text-stroke:${size / 7}px var(--ink);paint-order:stroke fill;transform-origin:0 50%`;
    this.layer.append(el);
    el.animate([{ transform: way(0.3, -14) }, { transform: way(1.1, -6), offset: 0.15 }, { transform: way(1, -8), offset: 0.3 }, { transform: way(1.04, -6), offset: 0.6 }, { transform: way(1, -7), offset: 0.85, opacity: 1 }, { transform: way(1, -7), opacity: 0 }], { duration: ms }).onfinish = () => el.remove();
  }

  /** Where somebody is drawn now, also one who has just left; null for whoever is not. */
  placed(id: number): At | null {
    const at = /translate\((-?[\d.]+)px, ?(-?[\d.]+)px\)/.exec(this.layer.parentElement?.querySelector<HTMLElement>(`[data-man="${id}"]`)?.style.transform ?? "");
    return at === null ? null : [Number(at[1]), Number(at[2])];
  }

  /** Somebody of the board, by their id, does something. */
  move(id: number, how: "works" | "hit" | "step" | "anew" | "fails"): void {
    const el = this.layer.parentElement?.querySelector<HTMLElement>(`[data-man="${id}"] [data-figure]`);
    const lean = id % 2 === 0 ? 1 : -1;
    el?.animate({
      works: [{ transform: "none" }, { transform: "translateY(-10%) scale(1.07,.96)", offset: 0.35 }, { transform: "none" }],
      hit: [{ transform: "none" }, { transform: `translateX(${5 * lean}px) rotate(${4 * lean}deg)` }, { transform: "none" }],
      step: [{ transform: "none" }, { transform: "scale(1.16)" }, { transform: "none" }],
      anew: [{ transform: "none" }, { transform: "scale(.75,1.15) rotate(8deg)" }, { transform: "none" }],
      // Down behind the desk, and up again as if nothing had been.
      fails: [{ transform: "none" }, { transform: "translateY(18%) scale(1.1,.55) rotate(-6deg)", offset: 0.2 }, { transform: "translateY(18%) scale(1.1,.55) rotate(-6deg)", offset: 0.6 }, { transform: "scale(.9,1.12)", offset: 0.8 }, { transform: "none" }],
    }[how], { duration: how === "hit" ? 130 : how === "fails" ? 900 : 240, easing: "ease-out" });
  }

  shake(n: number): void {
    const by = Math.min(8, 1 + n / 3);
    this.layer.parentElement?.animate([{ transform: "none" }, { transform: `translate(${by}px,${by / 2}px)` }, { transform: `translate(${-by * 0.7}px,0)` }, { transform: "none" }], { duration: 150 });
  }
}
