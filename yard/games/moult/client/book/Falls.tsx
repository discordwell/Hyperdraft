// What comes down of itself while a place is left alone (light.ts): in the wood a leaf lets go somewhere above the picture,
// slips from side to side and lies there; in the pit, where sand lies as steep as it can, a little of it runs; and off the
// chalk, which the frost has loosened, a crumb hops down its own scree. In Hasp and at the King's nothing falls that nobody
// drops. It is before the ground and behind whoever stands on it, and is swept away as a turn of hers begins.

import { useEffect, useRef } from "react";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import { INK } from "../inks.ts";
import { swept } from "./tells.ts";
import { leftAlone, useMoves } from "./light.ts";

/** The painter's sheet of a ground, which is laid as wide as the picture and stands on its foot. */
const SHEET = { w: 2172, h: 723 } as const;
/** How long a leaf is on that sheet, px, and at least on the glass. */
const LONG = 23, LEAST = 10;
/** A slip from one side to the other, and how it comes to lie, ms; it is on the ground so long after its rustle begins (audio/things.ts `leaf.falls`, whose two slides are the last two slips). */
const SLIP = 450, LIES = 145, RUSTLES = 1100;
/** It sets out so long after the light; and no more than so many lie there. */
const AFTER = 1300, MOST = 6;
const GONE = 200, SWEPT = 340;

type Way = readonly [u0: number, v0: number, u1: number, v1: number];
type Falling = { readonly what: "leaf"; readonly fill: string; readonly rib: string } | { readonly what: "sand" | "chalk"; /** From where to where on the sheet, 0 to 1. */ readonly ways: readonly Way[] };
const FALLS: Readonly<Record<string, Falling>> = {
  "ground/hanger-wood": { what: "leaf", fill: "#c56f30", rib: "#6d3517" },
  "ground/hollow-beech": { what: "leaf", fill: "#b9773c", rib: "#6b3f1a" },
  "ground/fallen-oak": { what: "leaf", fill: "#8d9b57", rib: "#4f5b2c" },
  "ground/gate": { what: "leaf", fill: "#5f8a4c", rib: "#2c4a26" },
  "ground/lane": { what: "leaf", fill: "#9a9a4a", rib: "#57581f" },
  "ground/yard": { what: "leaf", fill: "#c08a45", rib: "#6d441d" },
  "ground/sand-pit": { what: "sand", ways: [[0.2, 0.44, 0.34, 0.61], [0.4, 0.5, 0.54, 0.67], [0.6, 0.57, 0.74, 0.73]] },
  "ground/chalk-hole": { what: "chalk", ways: [[0.2, 0.5, 0.45, 0.86], [0.7, 0.5, 0.92, 0.88]] },
};

/** A beech leaf lying on its side, its stalk to the left; as long as 44. */
const leafOf = (fill: string, rib: string, px: number): string => {
  const line = 44 / px;
  return `<svg viewBox="-6 -12 44 24" width="${px}" height="${px * 0.545}" stroke-linejoin="round" stroke-linecap="round"><path d="M-5 3L6 0" stroke="${INK.iron}" stroke-width="${line}"/><path d="M4 0C7 -8 15 -11 21 -10C28 -10 34 -5 38 0C34 5 28 10 21 10C14 11 7 7 4 0Z" fill="${fill}" stroke="${INK.iron}" stroke-width="${line}"/><path d="M5 0H32" stroke="${rib}" stroke-width="${line * 0.8}"/></svg>`;
};
const crumbOf = (px: number, turn: number): string => `<svg viewBox="-12 -11 24 22" width="${px}" height="${px * 0.92}"><path transform="rotate(${turn})" d="M-9 -3L-3 -9L6 -7L10 1L4 8L-6 7Z" fill="#efe5d0" stroke="${INK.iron}" stroke-width="${(24 / px) * 1.2}" stroke-linejoin="round"/><path transform="rotate(${turn})" d="M-9 -3L-1 -2L4 8" fill="none" stroke="${INK.line}" stroke-width="${(24 / px) * 0.7}"/></svg>`;
const SAND = ["#8f6c3c", "#a9824c", "#7d5d33"] as const, GRAINS = 14;
const dot = (r: number, i: number): string => `<svg viewBox="-3 -3 6 6" width="${2 * r}" height="${2 * r}"><circle r="3" fill="${SAND[i % 3]}"/></svg>`;
/** The furrow it runs in, drawn from its upper end: steep at first, then less, and wider the farther down. */
const furrow = (long: number, sag: number, thick: number): string => `<svg viewBox="0 -4 100 40" width="${long}" height="40" preserveAspectRatio="none" style="translate:0 -4px"><path d="M0 0Q42 ${2 * sag} 100 0V${thick}Q42 ${2 * sag + thick * 0.7} 0 0Z" fill="${SAND[1]}" opacity=".5"/></svg>`;

type Box = { readonly w: number; readonly h: number };
/** Where a point of the sheet is in the picture, px, and how large the sheet is laid. */
const laid = ({ w, h }: Box) => {
  const k = Math.max(w / SHEET.w, h / SHEET.h);
  return { k, x: (u: number): number => w / 2 + (u - 0.5) * SHEET.w * k, y: (v: number): number => h - (1 - v) * SHEET.h * k };
};
export type Free = readonly (readonly [from: number, to: number])[];
const frame = (x: number, y: number, turn: number, flat = 1): Keyframe => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(1, ${flat.toFixed(2)})` });

/** A leaf's way down to `x`, `y` from over the picture's edge, and how long it takes. */
function slips(x: number, y: number, long: number, side: 1 | -1): { readonly frames: Keyframe[]; readonly ms: number } {
  const n = Math.min(6, Math.max(4, Math.round((y * 4.7) / SLIP))), ms = n * SLIP + LIES, wide = long * 1.8, top = -long, deep = (y - top) * 0.97, frames: Keyframe[] = [];
  for (let i = 0; i < n; i++) {
    const s = (i % 2 === 0 ? side : -side), a = wide * (1 - 0.08 * i);
    for (let j = 0; j < 14; j++) {
      const p = j / 14, over = Math.sin(Math.PI * p);
      // It hangs where it turns about and drops as it slips, its fore edge down.
      frames.push({ ...frame(x - s * a * Math.cos(Math.PI * p), top + (deep * (i + p - 0.12 * Math.sin(2 * Math.PI * p))) / n, s * 26 * over, 0.4 + 0.5 * over), offset: ((i + p) * SLIP) / ms });
    }
  }
  const s = n % 2 === 0 ? -side : side, at = x + s * wide * (1 - 0.08 * (n - 1));
  return { frames: [...frames, { ...frame(at, top + deep, 0, 0.45), offset: (n * SLIP) / ms }, frame(at + s * 3, y, s * 14, 0.72)], ms };
}

/** `free`: where nobody stands before it, px from the picture's left; everywhere, where it is not said. */
export function Falls(props: { readonly ground: string; readonly free?: Free }) {
  const box = useRef<HTMLDivElement>(null), free = useRef(props.free), moves = useMoves(), falling = FALLS[props.ground];
  free.current = props.free;
  useEffect(() => {
    const on = box.current;
    if (on === null || falling === undefined || !moves) return;
    const put = (svg: string, frames: Keyframe[], time: KeyframeAnimationOptions): Animation => {
      const el = document.createElement("span");
      el.innerHTML = svg;
      on.append(el);
      return el.animate(frames, { fill: "both", ...time });
    };
    const off = (el: Element): void => el.remove();
    const heard = leftAlone(() => {
      const pic: Box = { w: on.offsetWidth, h: on.offsetHeight }, at = laid(pic), open = (free.current ?? [[0, pic.w]]).filter(([a, b]) => b - a > 60 * Math.min(1, at.k)), going: Animation[] = [];
      let says: ReturnType<typeof setTimeout> | undefined;
      const seen = (x: number): boolean => open.some(([a, b]) => x > a && x < b);
      const sets = setTimeout(() => {
        if (falling.what === "leaf") {
          if (on.childElementCount >= MOST) return;
          const long = Math.max(LEAST, LONG * at.k), all = open.length > 0 ? open : [[0, pic.w] as const];
          // The wider a gap is, the likelier it comes down there.
          let roll = Math.random() * all.reduce((n, [a, b]) => n + b - a, 0);
          const [a, b] = all.find(([p, q]) => (roll -= q - p) <= 0) ?? all[0]!, edge = Math.min((b - a) / 2, long * 2.2 + 8);
          const { frames, ms } = slips(a + edge + Math.random() * (b - a - 2 * edge), at.y(0.905 + 0.045 * Math.random()), long, Math.random() < 0.5 ? 1 : -1);
          going.push(put(leafOf(falling.fill, falling.rib, long), frames, { duration: ms }));
          says = setTimeout(() => sayTouch("back", { kind: "control", id: "leaf-falls" }), ms - RUSTLES);
          return;
        }
        const ways = falling.ways.filter(([u0, , u1]) => seen(at.x((u0 + u1) / 2))), [u0, v0, u1, v1] = (ways.length > 0 ? ways : falling.ways)[Math.floor(Math.random() * (ways.length || falling.ways.length))]!;
        const [x0, y0, x1, y1] = [at.x(u0), at.y(v0), at.x(u1), at.y(v1)], turn = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
        if (falling.what === "sand") {
          // It lets go at one place, runs in a furrow of its own and spreads a little where it comes to rest.
          const long = Math.hypot(x1 - x0, y1 - y0) * 0.8, sag = 9 * at.k, on1 = (p: number, aside: number): string => `translate(${(x0 + (x1 - x0) * p).toFixed(1)}px, ${(y0 + (y1 - y0) * p + sag * 4 * Math.min(1, p / 0.8) * (1 - Math.min(1, p / 0.8)) + aside).toFixed(1)}px)`;
          const runs = (svg: string, frames: Keyframe[], time: KeyframeAnimationOptions): void => { const a = put(svg, frames, time); a.onfinish = () => off((a.effect as KeyframeEffect).target!); going.push(a); };
          const cut = (x: number, opacity: number, offset: number): Keyframe => ({ transform: `${on1(0, 0)} rotate(${turn.toFixed(1)}deg) scale(${x}, 1)`, opacity, offset });
          runs(furrow(long, sag, 4 * at.k), [cut(0.02, 1, 0), cut(0.55, 1, 0.3), cut(0.97, 1, 0.55), cut(1, 0.8, 0.7), cut(1, 0, 1)], { duration: 3000 });
          for (let i = 0; i < GRAINS; i++) {
            const far = 0.62 + 0.26 * Math.random(), aside = (Math.random() - 0.5) * 22 * at.k;
            runs(dot((1.7 + (i % 3) * 0.7) * Math.max(0.6, at.k), i), [{ transform: on1(0, 0), opacity: 0 }, { transform: on1(far * 0.06, aside * 0.25), opacity: 1, offset: 0.12 }, { transform: on1(far * 0.36, aside * 0.4), opacity: 1, offset: 0.34 }, { transform: on1(far * 0.74, aside * 0.55), opacity: 1, offset: 0.62 }, { transform: on1(far, aside), opacity: 1, offset: 0.86 }, { transform: on1(far, aside), opacity: 0 }], { duration: 1700, delay: 70 * i });
          }
        } else if (on.childElementCount < MOST) {
          for (let i = 0; i < 2; i++) {
            const small = Math.max(5, (16 - 5 * i) * at.k), hops = 6 + i, aside = (Math.random() - 0.5) * 60 * at.k, end = at.y(0.91 + 0.02 * i), frames = Array.from({ length: 49 }, (_, j): Keyframe => {
              const p = j / 48, q = p ** 1.3, hop = (p * hops) % 1, down = p > 0.86 ? (p - 0.86) / 0.14 : 0;
              return frame(x0 + (x1 - x0 + aside) * q + 18 * at.k * down, (p > 0.86 ? y1 + (end - y1) * down : y0 + (y1 - y0) * q) - 4 * hop * (1 - hop) * (22 - 14 * p) * at.k, 420 * q);
            });
            going.push(put(crumbOf(small, i * 40), frames, { duration: 1700 + 260 * i, delay: i * 120 }));
          }
        }
      }, AFTER);
      return (now) => {
        clearTimeout(sets);
        clearTimeout(says);
        for (const a of going) {
          const el = (a.effect as KeyframeEffect).target!;
          if (a.playState !== "running") continue;
          if (now) off(el);
          else el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GONE, fill: "forwards" }).onfinish = () => off(el);
        }
      };
    });
    const sweeps = swept.subscribe(() => {
      for (const [i, el] of [...on.children].entries()) el.firstElementChild!.animate([{ transform: "none" }, { transform: "translateX(40px) scale(0)" }], { duration: SWEPT, delay: 60 * i, easing: "ease-in", fill: "forwards" }).onfinish = () => off(el);
    });
    return () => { heard(); sweeps(); on.replaceChildren(); };
  }, [falling, moves]);
  return falling === undefined ? null : <div ref={box} className="b-falls" aria-hidden="true" />;
}
