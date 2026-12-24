// The way to start that was pressed is a container under her: one of her crane hands comes down for it and takes it up into a free place of her lower row, while the words go and her doors shut (asked for so, 2026-12-24).
// It goes up behind her, for her bays are open there too. No longer than she takes to leave.
import type { Painting } from "../look/softly.ts";
import type { Spot } from "./fight/arms-types.ts";
import { picture } from "../look/art.ts";
import type { Cranes } from "../look/cranes.ts";
import { EDGE, GRIP } from "../look/cranes.ts";
import { under } from "./her-layer.tsx";
import { sound } from "./sound/mouth.ts";

/** Its hand is there, it has closed, and the container is in its place: each a part of the whole time. */
const DOWN = 0.3, SHUT = 0.36, UP = 0.92;
/** A hand of hers that takes something large and near is larger too, but not as much as that. */
const NEARER = 0.55;
const smooth = (t: number): number => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** `into`: the middle of the free place now, and how large a container is there; `k`: a dot of her cranes' painting in pixels. `lasts`: all of it, in ms. What comes back takes it away, for on the next page she lies elsewhere. */
export function takesUp(button: HTMLElement, make: Cranes, into: () => (Spot & { readonly wide: number; readonly high: number; readonly k: number }) | null, lasts: number): () => void {
  const from = button.getBoundingClientRect(), wide = button.offsetWidth, high = button.offsetHeight, near = from.width / wide, d = Math.min(2, Math.max(1, devicePixelRatio));
  const host = Object.assign(document.createElement("div"), { className: "hf-takes" }), box = Object.assign(document.createElement("div"), { className: "hf-taken" }), canvas = Object.assign(document.createElement("canvas"), { width: innerWidth * d, height: innerHeight * d }), g = canvas.getContext("2d")!;
  // It is the button's own steel and its own word.
  const { font, color, letterSpacing, padding } = getComputedStyle(button); box.style.cssText = `--h:${high}px;width:${wide}px;height:${high}px;font:${font};color:${color};letter-spacing:${letterSpacing};padding:${padding}`; box.append(...[...button.childNodes].map((n) => n.cloneNode(true)));
  host.append(box, canvas); under().hold.append(host); button.style.visibility = "hidden";
  let hand: Painting | null = null; void picture(GRIP.picture).then((it) => { hand = it; });
  const began = performance.now(); let frame = 0, set = false;
  const draw = (now: number): void => {
    frame = requestAnimationFrame(draw); const place = into(), t = (now - began) / lasts; if (place === null) return;
    const up = smooth((t - SHUT) / (UP - SHUT)), size = mix(near, place.wide / wide, up), tall = mix(near, place.high / high, up), at = { x: mix(from.left + from.width / 2, place.x, up), y: mix(from.top + from.height / 2, place.y, up) }, top = at.y - (tall * high) / 2;
    box.style.transform = `translate(${at.x - wide / 2}px, ${at.y - high / 2}px) scale(${size}, ${tall})`;
    if (up === 1 && !set) { set = true; sound.rack({ gain: -12, rate: 0.92 }); }
    // Her hand: how large it is there, and how far it is still over the edge that it takes. What is over its foot is not seen: her upper row is open too.
    const k = place.k * (size / (place.wide / wide)) ** NEARER, /* behind the middle of her, between her two rows */ foot = place.y - 1.2 * place.wide, wrist = { x: at.x, y: mix(foot - GRIP.high * k, top - EDGE * k, smooth(t / DOWN)) };
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); if (hand === null || t < 0.02) return;
    g.save(); g.beginPath(); g.rect(0, foot, innerWidth, innerHeight); g.clip();
    const line = Array.from({ length: 24 }, (_, i): Spot => ({ x: mix(place.x, wrist.x, smooth(i / 20)), y: mix(Math.min(foot, wrist.y) - 60 * k, wrist.y + 4 * k, i / 23) }));
    make.along(g, { i: 2, id: "takes", line, bend: 6, wrist: GRIP.wrist * k, foot: "post", under: 60 * k }); g.drawImage(hand, wrist.x - GRIP.eye.x * k, wrist.y - GRIP.eye.y * k, GRIP.wide * k, GRIP.high * k); g.restore();
  };
  frame = requestAnimationFrame(draw);
  return () => { cancelAnimationFrame(frame); host.remove(); };
}
