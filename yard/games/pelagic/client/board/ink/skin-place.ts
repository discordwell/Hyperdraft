// What her arms hold up: a card's empty place, dotted and shaded as every place in this water is, with the picture of
// what it is for: a plus, for a card is wanted there, or, once one is meant for it, what that card's colour would do. And the three
// choices of a card with no colour. Told where and how much; keeps nothing.

import type { Colour } from "../../../mechanics/types.ts";
import type { Pt } from "../measure.ts";
import { TAU, clamp, lerp, smooth } from "../measure.ts";
import type { Act } from "../../../skin/palette.ts";
import { p as C } from "../../../skin/palette.ts";
import { FACE } from "../../../skin/type.ts";
import { TAKES, sign } from "../skin-paint.ts";
import { eyesOf, IN_INK, PAD, ghostly } from "../skin-cloud.ts";

type G = CanvasRenderingContext2D;
type Box = Pt & { readonly w: number; readonly h: number; readonly rot: number };

function card(w: number, h: number): Path2D {
  const path = new Path2D();
  path.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.11);
  return path;
}

/** What a colour does, as a picture `r` round: the burst that is on every foe, her own shape in ink, what boils off a kin. */
function emblem(g: G, act: Act, c: Colour, at: Pt, r: number, clock: number, alpha: number): void {
  if (alpha < 0.02 || r < 2) return;
  g.save();
  g.translate(at.x, at.y);
  g.lineCap = "round";
  g.lineJoin = "round";
  if (c === "glow") {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.15);
    f.addColorStop(0, `rgba(255,247,206,${0.75 * alpha})`);
    f.addColorStop(1, "rgba(255,243,184,0)");
    g.fillStyle = f;
    g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    g.globalAlpha = alpha;
    g.fillStyle = "#fffbe4";
    g.save();
    g.rotate(0.2 * Math.sin(clock * 0.9));
    for (let i = 0; i < 12; i++) {
      g.rotate(TAU / 12);
      const long = r * (i % 2 === 0 ? 1.06 : 0.66) * (1 + 0.07 * Math.sin(clock * 5 + i * 2));
      g.beginPath();
      g.moveTo(0, -r * 0.11);
      g.lineTo(long, 0);
      g.lineTo(0, r * 0.11);
      g.fill();
    }
    g.restore();
    g.beginPath();
    g.arc(0, 0, r * 0.3, 0, TAU);
    g.fill();
  } else if (c === "drift") {
    const s = ghostly(act);
    if (s !== null) {
      const k = (2.5 * r) / s.width;
      const f = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.2);
      f.addColorStop(0, `rgba(226,206,255,${0.6 * alpha})`);
      f.addColorStop(1, "rgba(200,170,250,0)");
      g.fillStyle = f;
      g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
      g.globalAlpha = alpha;
      g.drawImage(s, (-s.width * k) / 2, (-s.height * k) / 2 + r * 0.03, s.width * k, s.height * k);
      const own = { w: 300 * k, h: (s.height - 2 * PAD) * k };
      for (const [x, y, q] of eyesOf()) {
        g.fillStyle = "#fffbe6";
        g.beginPath();
        g.ellipse(x * own.w, y * own.h + r * 0.03, q * own.h * 1.15, q * own.h * 0.95, 0, 0, TAU);
        g.fill();
      }
    }
  } else {
    const f = g.createRadialGradient(0, r * 0.55, 0, 0, r * 0.55, r);
    f.addColorStop(0, `rgba(255,170,70,${0.7 * alpha})`);
    f.addColorStop(1, "rgba(250,130,40,0)");
    g.fillStyle = f;
    g.fillRect(-r * 1.1, -r * 0.6, r * 2.2, r * 2.2);
    g.globalAlpha = alpha;
    for (const [col, wd] of [["#a8430f", 0.4], ["#ffb95c", 0.22]] as const) {
      g.strokeStyle = col;
      g.lineWidth = r * wd;
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        for (let k = 0; k <= 12; k++) {
          const u = k / 12;
          const px = i * r * 0.56 + r * 0.15 * Math.sin(u * 7.4 - clock * 3.2 + i);
          const py = r * lerp(0.78, i === 0 ? -0.86 : -0.52, u);
          if (k === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.stroke();
      }
    }
  }
  g.restore();
}

/**
 * A card's empty place. `show`: 1 awake, less in her sleep. `lit`: a card is looked at or held that could go there. `on`:
 * what stands in it, and how much: none is the plus.
 */
export function place(g: G, act: Act, q: Box, o: { readonly show: number; readonly lit: number; readonly sleep: number; readonly deeds: readonly Colour[]; readonly told: number; readonly clock: number }): void {
  const { show, lit, clock } = o;
  if (show < 0.02) return;
  const awake = 1 - o.sleep;
  g.save();
  g.translate(q.x, q.y);
  g.rotate(q.rot);
  const path = card(q.w, q.h);
  const k = q.w / 86;
  g.globalAlpha = show * 0.8;
  g.fillStyle = `rgba(38,20,54,${lerp(0.42, 0.62, lit)})`;
  g.fill(path);
  if (lit > 0.02) {
    const f = g.createRadialGradient(0, 0, q.w * 0.1, 0, 0, q.h * 0.62);
    f.addColorStop(0, "rgba(252,255,245,0)");
    f.addColorStop(1, `rgba(252,255,245,${0.3 * lit})`);
    g.fillStyle = f;
    g.fill(path);
  }
  g.lineJoin = "round";
  g.lineCap = "round";
  g.globalAlpha = show * Math.max(0.34 * awake, 0.6 * lit);
  g.strokeStyle = C.ink;
  g.lineWidth = (5.5 + 2 * lit) * Math.max(0.6, k);
  g.stroke(path);
  g.globalAlpha = show * lerp(lerp(0.86, 0.6, o.sleep), 1, lit);
  // Green like every place that takes what is held.
  g.strokeStyle = o.told > 0.5 ? TAKES : C.foam;
  g.lineWidth = (2.2 + 1 * lit) * Math.max(0.8, k);
  // As the other places: dots at rest, a whole line once a card may go there.
  if (lit < 0.5 && o.sleep < 0.5) g.setLineDash([2.4 * k, 8 * k]);
  g.stroke(path);
  g.setLineDash([]);
  // In her sleep it is shut, as whoever waits is.
  sign(g, "wait", 0, q.h * 0.02, q.w * 0.3, show * 0.75 * o.sleep, clock);
  // A card is wanted here. A cloud of ink stood in it, and three of them were taken for ink she had (a newcomer, 2026-12-24).
  const ink = awake * (1 - o.told);
  if (ink > 0.02) {
    const r = q.w * 0.15 * (1 + 0.06 * Math.sin(clock * 2.1));
    g.save();
    g.globalAlpha = show * ink * 0.62;
    g.strokeStyle = C.foam;
    g.lineWidth = q.w * 0.07;
    g.beginPath();
    g.moveTo(-r, 0);
    g.lineTo(r, 0);
    g.moveTo(0, -r);
    g.lineTo(0, r);
    g.stroke();
    g.restore();
  }
  g.restore();
  if (o.told > 0.02 && o.deeds.length > 0 && o.deeds.length < 3) {
    const n = o.deeds.length;
    o.deeds.forEach((c, i) => {
      const y = n === 1 ? 0 : (i - 0.5) * q.h * 0.46;
      emblem(g, act, c, { x: q.x - Math.sin(q.rot) * y, y: q.y + Math.cos(q.rot) * y }, q.w * (n === 1 ? 0.4 : 0.3) * lerp(0.6, 1, o.told), clock, show * o.told);
    });
  }
}

/**
 * What the first card held over the water would wait for, made before: her shape in ink, and what every colour does,
 * drawn once where nobody sees it. False while the drawings it is cut from have not come.
 */
export function readyPlace(act: Act): boolean {
  if (ghostly(act) === null) return false;
  const c = document.createElement("canvas");
  c.width = c.height = 320;
  const g = c.getContext("2d");
  if (g === null) return true;
  for (const deed of ["glow", "drift", "heat"] as const) place(g, act, { x: 160, y: 160, w: 86, h: 120, rot: 0.1 }, { show: 0.9, lit: 1, sleep: 0, deeds: [deed], told: 0.9, clock: 0 });
  // A canvas on no page is drawn when somebody asks for its picture.
  void globalThis.createImageBitmap?.(c).then((picture) => picture.close(), () => {});
  return true;
}

/** Where the three choices wait in the place they come out of, each `r` round. */
export const inPlace = (q: Box, i: number): Pt & { readonly r: number } => ({ x: q.x + (i === 1 ? 0.21 : -0.21) * q.w, y: q.y + (i - 1) * q.h * 0.27, r: q.w * 0.25 });

/** What an ink does to the small ones and to the hunter, each its number. */
type Parts = { readonly small: string; readonly hunter: string };

/** A foe over its number, half as long as `s` twice, its head to Maren: the small ones' is small and the hunter's is big. */
function swimmer(g: G, x: number, y: number, s: number): void {
  g.beginPath();
  g.ellipse(x - s * 0.2, y, s, s * 0.58, 0, 0, TAU);
  g.moveTo(x + s * 0.6, y);
  g.lineTo(x + s * 1.35, y - s * 0.62);
  g.lineTo(x + s * 1.35, y + s * 0.62);
  g.closePath();
  g.fill();
}

/** One of the three things a card of no colour may do, on a drop of her ink. `on`: the one it is over. `out`: how far it has come out of the place. `says`: its number, under the picture. `idle`: it would do nothing now, and is dull and struck through. */
export function choice(g: G, act: Act, c: Colour, at: Pt, r: number, on: number, out: number, alpha: number, clock: number, says: string | Parts = "", idle = false): void {
  if (alpha < 0.02) return;
  const k = r * lerp(0.88, 1.18, on);
  g.save();
  g.translate(at.x, at.y);
  if (on > 0.02) {
    const f = g.createRadialGradient(0, 0, k * 0.6, 0, 0, k * 1.8);
    f.addColorStop(0, IN_INK[c]);
    f.addColorStop(1, "rgba(255,255,255,0)");
    g.globalAlpha = alpha * on * 0.8;
    g.fillStyle = f;
    g.fillRect(-2 * k, -2 * k, 4 * k, 4 * k);
  }
  const drop = smooth(0.1, 0.7, out);
  if (drop > 0.02) {
    g.globalAlpha = alpha * drop;
    g.fillStyle = "#2b1a3f";
    g.strokeStyle = on > 0.5 ? "#fcfff5" : idle ? "rgba(252,255,245,.34)" : IN_INK[c];
    g.lineWidth = r * lerp(0.07, 0.13, on);
    // Round, with the run of a drop at its edge.
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU;
      const q = k * (1 + 0.035 * Math.sin(a * 5 + clock * 1.7 + at.x));
      if (i === 0) g.moveTo(Math.cos(a) * q, Math.sin(a) * q);
      else g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
  const lit = alpha * lerp(0.9, 1, clamp(on + 0.4)) * (idle ? 0.32 : 1);
  if (says === "") return emblem(g, act, c, at, k * lerp(0.92, 0.7, drop), clock, lit);
  const two = typeof says !== "string";
  emblem(g, act, c, { x: at.x, y: at.y - k * (two ? 0.42 : 0.26) * drop }, k * lerp(0.92, two ? 0.42 : 0.5, drop), clock, lit);
  g.save();
  g.globalAlpha = alpha * drop * (idle ? 0.45 : 1);
  g.font = `800 ${k * 0.62}px ${FACE}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = C.foam;
  if (two) {
    g.font = `800 ${k * 0.5}px ${FACE}`;
    for (const [side, size, n] of [[-1, 0.13, says.small], [1, 0.21, says.hunter]] as const) {
      swimmer(g, at.x + side * k * 0.34, at.y + k * 0.18, k * size);
      g.fillText(n, at.x + side * k * 0.34, at.y + k * 0.58);
    }
  } else g.fillText(says, at.x, at.y + k * 0.52);
  // The bar that lies through whatever does not happen (crossed.tsx).
  if (idle) {
    g.globalAlpha = alpha * drop;
    g.translate(at.x, at.y);
    g.rotate(-0.6);
    g.lineCap = "round";
    for (const [col, wd] of [[C.ink, 0.19], [C.foam, 0.1]] as const) {
      g.strokeStyle = col;
      g.lineWidth = k * wd;
      g.beginPath();
      g.moveTo(-k * 0.74, 0);
      g.lineTo(k * 0.74, 0);
      g.stroke();
    }
  }
  g.restore();
}

/**
 * What a card in her arm gives, on its face: its colour's sign, `r` round, and its number. `done`: how much of the ink is
 * there, and so of the sign; the rest is a shade of it. `on`: how lit it is.
 */
export function tag(g: G, act: Act, c: Colour, at: Pt, r: number, says: string, o: { readonly on: number; readonly done: number }, alpha: number, clock: number): void {
  if (alpha < 0.02) return;
  const { on, done } = o;
  const [px, high] = [r * 1.15, r * 1.7];
  g.save();
  g.font = `800 ${px}px ${FACE}`;
  g.textAlign = "left";
  g.textBaseline = "middle";
  // As wide as the widest of them, so that three stand as a column.
  const w = says === "" ? 0 : g.measureText("0/0").width;
  const all = says === "" ? 1.72 * r : 2 * r + w + px * 0.42;
  const left = at.x - all / 2;
  g.globalAlpha = alpha;
  g.beginPath();
  g.roundRect(left, at.y - high / 2, all, high, high / 2);
  g.fillStyle = C.ink;
  g.fill();
  g.strokeStyle = on > 0.5 ? C.foam : IN_INK[c];
  g.lineWidth = high * lerp(0.06, 0.1, on);
  g.stroke();
  g.globalAlpha = alpha * lerp(0.62, 1, done);
  g.fillStyle = C.foam;
  g.fillText(says, left + 2 * r + (w - g.measureText(says).width) / 2, at.y + px * 0.04);
  g.restore();
  const q = { x: left + r * 0.86, y: at.y };
  if (done > 0.98) return choice(g, act, c, q, r, 0.6 * on, 1, alpha, clock);
  choice(g, act, c, q, r, 0, 1, alpha * 0.45, clock);
  g.save();
  g.beginPath();
  g.rect(q.x - 2 * r, q.y + 1.25 * r - 2.5 * r * done, 4 * r, 2.5 * r * done + r);
  g.clip();
  choice(g, act, c, q, r, 0.6 * on, 1, alpha, clock);
  g.restore();
}
