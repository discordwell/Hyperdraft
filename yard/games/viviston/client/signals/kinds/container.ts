// A hand of hers holds one of her containers out under her: somebody knocks in it, or it falls open (`hold.ts`).

import { picture } from "../../fight/foes.ts";
import { AT } from "../moments.ts";
import type { G, Shows } from "../scene.ts";
import { between, clamp, comes, hangs, mix, nearest, passes, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";
import { hold } from "./hold.ts";

/** The door end of the picture: from this share of its width on, and its upper and lower edge there. */
const DOOR = 0.885, TOP = 0.075, FOOT = 0.955;
/** Where somebody knocks, as shares of the picture: near the door, never twice in one place. */
const FIST = [[0.7, 0.62], [0.76, 0.5], [0.67, 0.55]] as const;

/** The wall gives outwards at one place, `much` from 0 to 1. */
function dent(g: G, im: HTMLImageElement, w: number, h: number, [u, v]: readonly [number, number], much: number): void {
  const x = (u - 0.5) * w, y = (v - 0.5) * h, r = w * 0.13, big = 1 + 0.085 * much;
  g.save();
  g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, 7); g.clip();
  g.translate(x, y); g.scale(big, big); g.translate(-x, -y);
  g.drawImage(im, -w / 2, -h / 2, w, h);
  g.restore();
  // The sun stands at the upper left: what stands out is light there and dark below.
  const lit = g.createRadialGradient(x - r * 0.3, y - r * 0.34, r * 0.1, x, y, r);
  lit.addColorStop(0, `rgba(255,246,226,${0.34 * much})`); lit.addColorStop(0.5, "rgba(255,246,226,0)"); lit.addColorStop(0.82, `rgba(14,10,12,${0.36 * much})`); lit.addColorStop(1, "rgba(14,10,12,0)");
  g.fillStyle = lit; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
/** Rust that comes off where it is struck; there is no down, so it goes away from the wall and stays about. */
function dust(g: G, x: number, y: number, k: number, t: number, seed: number): void {
  if (t <= 0 || t > 900) return;
  const q = t / 900;
  for (let i = 0; i < 9; i++) {
    const a = ((seed * 7 + i * 5) * 2.399) % 6.283, far = (16 + 46 * ((i * 0.618 + seed * 0.31) % 1)) * k * comes(0, 1, q), size = (1.1 + 1.7 * ((i * 0.38) % 1)) * k;
    g.fillStyle = i % 3 === 0 ? `rgba(214,196,170,${0.8 * (1 - q)})` : `rgba(128,72,48,${0.9 * (1 - q)})`;
    g.fillRect(x + Math.cos(a) * far, y + Math.sin(a) * far, size, size);
  }
}

const knocked: Shows = (at, t, behind, before) => {
  const { room, k } = at, home = at.part(at.box.id), tall = room.bottom - room.top;
  const w = Math.min(304 * k, (room.right - room.left) * 0.38, tall * 0.8), h = w * 0.76;
  const there = { x: mix(room.left, room.right, 0.6), y: room.bottom - h * 0.62 };
  // The hand is on it first; then it comes out of her, sinks a little further than the arm wanted, and is held.
  const grip = soft(0, 90, t), out = soft(AT.out, AT.jolt - 30, t), sag = 11 * k * rings(AT.jolt - 170, 420, t, 0.9);
  const jolt = rings(AT.jolt, 300, t, 2), hits = AT.knocks.map((n) => clamp((t - n + 18) / 18) * (1 - soft(n + 10, n + 130, t))), hit = Math.max(...hits);
  const mid = between(home ?? there, there, out), size = mix(home === null ? 0.3 : (home.r * 1.7) / w, 1, out);
  const x = mid.x + (7 * jolt + 2 * hit) * k, y = mid.y + sag + (8 * jolt - 3 * hit) * k, turn = 0.045 * jolt + 0.02 * hit + 0.05 * (1 - out) + 0.018;
  const im = picture(`box/${at.box.paint}`), ajar = soft(AT.light - 40, AT.light + 150, t);
  const g = behind;
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(size, size);
  if (im !== null) {
    const edge = (DOOR - 0.5) * w, top = (TOP - 0.5) * h, foot = (FOOT - 0.5) * h, gap = 0.052 * w * ajar;
    // Light falls out of it, over the dust.
    if (ajar > 0) {
      const fan = g.createRadialGradient(edge, 0, 0, edge, 0, w * 0.72);
      fan.addColorStop(0, `rgba(255,206,138,${0.62 * ajar})`); fan.addColorStop(0.35, `rgba(255,186,116,${0.24 * ajar})`); fan.addColorStop(1, "rgba(255,176,104,0)");
      g.fillStyle = fan; g.beginPath(); g.moveTo(edge, top); g.lineTo(edge + w * 0.62, top - h * 0.34); g.lineTo(edge + w * 0.7, foot + h * 0.1); g.lineTo(edge, foot); g.fill();
    }
    g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, edge + w / 2, h); g.clip(); g.drawImage(im, -w / 2, -h / 2, w, h);
    hits.forEach((much, i) => { if (much > 0) dent(g, im, w, h, FIST[i]!, much); });
    g.restore();
    if (ajar > 0) {
      const warm = g.createLinearGradient(0, top, 0, foot);
      warm.addColorStop(0, "#f4b872"); warm.addColorStop(0.3, "#ffe3ab"); warm.addColorStop(0.62, "#ffd793"); warm.addColorStop(1, "#c97e45");
      g.fillStyle = "#1c1214"; g.fillRect(edge - 1.5 * k, top, gap + 3 * k, foot - top);
      g.globalAlpha = ajar; g.fillStyle = warm; g.fillRect(edge, top + 3 * k, gap, foot - top - 6 * k); g.globalAlpha = 1;
    }
    // The door itself, turned a little to us as it gives.
    const sx = DOOR * im.naturalWidth, sw = (1 - DOOR) * im.naturalWidth, dw = (1 - DOOR) * w * (1 - 0.1 * ajar);
    g.save(); g.translate(edge + gap, 0); g.transform(1, 0.06 * ajar, 0, 1, 0, 0); g.drawImage(im, sx, 0, sw, im.naturalHeight, 0, -h / 2, dw, h);
    if (ajar > 0) { g.fillStyle = `rgba(20,12,16,${0.3 * ajar})`; g.fillRect(2.4 * k, top, dw - 2.4 * k, foot - top); g.fillStyle = `rgba(255,226,170,${0.9 * ajar})`; g.fillRect(0, top + 2 * k, 2.4 * k, foot - top - 4 * k); }
    g.restore();
  }
  AT.knocks.forEach((n, i) => dust(g, (FIST[i]![0] - 0.5) * w, (FIST[i]![1] - 0.5) * h, k, t - n, i));
  g.restore();
  void before;
  const arm = nearest(at, there.x), hang = hangs(at, arm);
  if (hang === null) return [];
  const c = Math.cos(turn), s = Math.sin(turn), px = -0.2 * w * size, py = -0.47 * h * size;
  return [passes(hang, { arm, x: x + px * c - py * s, y: y + px * s + py * c, size: mix(15, 27, out) * Math.min(1, w / (270 * k)), shut: 0.72 + 0.2 * hit, tremble: 0.25 * hit, on: { x: x - 0.14 * w * size, y: y - 0.05 * h, r: 0.36 * w * size } }, grip)];
};

export const container = (what: Extract<Happens, { readonly is: "container" }>): Shows => (what.does === "knocks" ? knocked : hold);
