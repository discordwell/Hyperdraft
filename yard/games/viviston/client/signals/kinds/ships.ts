// The ships that come alongside. Nobody strikes: one breaks off its blow, one is adrift, a small one is afraid of her hands, one opens.

import { painted } from "../../art.ts";
import { standIn } from "../../peoples.ts";
import { picture } from "../../fight/foes.ts";
import { closed, unarmed } from "../closed.ts";
import type { Painting } from "../draw.ts";
import { painting, sizeOf } from "../draw.ts";
import { AT } from "../moments.ts";
import type { G, Palm, Place, Shows, Spot } from "../scene.ts";
import { between, clamp, comes, hangs, mix, nearest, nears, passes, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";

type Ship = Extract<Happens, { readonly is: "alongside"; readonly who: "ship" }>;
/** How long each is seen, of the room's width. */
const LONG: Readonly<Record<string, number>> = { start: 0.74, properDistance: 0.72, porter: 0.56, pigeon: 0.46 };

let cold: HTMLCanvasElement | null = null;
/** The Bitaxi ship with its engine out: its flame is part of the painting. */
function coldOf(im: HTMLImageElement): HTMLCanvasElement {
  if (cold !== null) return cold;
  cold = document.createElement("canvas");
  cold.width = im.naturalWidth; cold.height = im.naturalHeight;
  const g = cold.getContext("2d") as G;
  g.drawImage(im, 0, 0);
  g.globalCompositeOperation = "destination-out"; g.beginPath(); g.ellipse(0.955 * cold.width, 0.123 * cold.height, 0.036 * cold.width, 0.034 * cold.height, -0.3, 0, 7); g.fill();
  return cold;
}
/** The painting of a ship, a craft of the docks shut; null while it is not here yet. */
export function shipOf(id: string): Painting | null {
  if (id === "start") return picture("ship/start");
  if (id === "passenger" || id === "clinic") return closed(id);
  return picture(painted(`foe/${id}`) === null ? `foe/${standIn(id)}` : `foe/${id}`);
}
/** A lit window: a small warm pane, and what of its light falls on the plate round it. `fresh`: it was lit just now. */
export function pane(g: G, x: number, y: number, w: number, h: number, on: number, fresh = 0): void {
  if (on <= 0) return;
  g.save(); g.translate(x, y); g.scale(1, (h * 2) / w);
  const r = w * (1.05 + 0.5 * fresh), halo = g.createRadialGradient(0, 0, 0, 0, 0, r);
  halo.addColorStop(0, `rgba(240,158,84,${(0.5 + 0.4 * fresh) * on})`); halo.addColorStop(0.5, `rgba(226,136,70,${(0.16 + 0.2 * fresh) * on})`); halo.addColorStop(1, "rgba(210,120,60,0)");
  g.fillStyle = halo; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
  g.fillStyle = `rgba(255,${Math.round(214 + 26 * fresh)},${Math.round(150 + 70 * fresh)},${on})`; g.fillRect(x - w / 2, y - h / 2, w, h);
}
/** Draws with 0..1 of the painting's own width and height, its middle at `at`, `long` wide. */
function on(g: G, im: Painting, at: Spot, long: number, turn: number, draw: (w: number, h: number) => void): void {
  const own = sizeOf(im), h = (long * own.h) / own.w;
  g.save(); g.translate(at.x, at.y); g.rotate(turn); g.translate(-long / 2, -h / 2); draw(long, h); g.restore();
}
const HERE: Spot = { x: 0, y: 0 };
const highOf = (im: Painting, long: number): number => { const { w, h } = sizeOf(im); return (long * h) / w; };

/** It only comes, and lies there; what is dead goes on turning a little. */
function lies(what: Ship, at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, im = shipOf(what.id), dead = what.does === "drifts";
  if (im === null) return [];
  const long = Math.min(wide * (LONG[what.id] ?? 0.5), (tall * 0.9 * sizeOf(im).w) / sizeOf(im).h), to = { x: (room.left + room.right) / 2, y: room.top + tall * 0.56 };
  const p = nears({ x: room.left + wide * (dead ? 0.2 : 0.86), y: room.bottom - tall * 0.1 }, to, t, AT.there), high = highOf(im, long);
  // The one like her looks at her, and lies in the shade.
  const like = what.id === "start";
  g.save(); g.translate(p.x, p.y + 4 * k * Math.sin(at.now * 0.45) * soft(AT.there, AT.there + 1500, t)); if (like) g.scale(-1, 1);
  painting(g, im, 0, 0, high * p.size, high, dead ? mix(-0.55, 0.12, comes(0, 1200, t)) + 0.02 * Math.sin(at.now * 0.2) : mix(0.2, like ? 0.12 : 0, comes(0, AT.there, t)), Math.max(p.dark, dead ? 0.55 : like ? 0.4 : 0));
  g.restore();
  return [];
}

/** She comes with her whole ship, as they do when they strike; and stands. Then her engine goes out, and there is a light in one window. */
function breaksOff(at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, warm = shipOf("bitaxi1") as HTMLImageElement | null;
  if (warm === null) return [];
  const long = Math.min(500 * k, (room.right - room.left) * 0.6, (room.bottom - room.top) * 0.98), arm = nearest(at, mix(room.left, room.right, 0.6)), root = at.roots[arm];
  if (root == null) return [];
  // The painting's bow is at its lower left: turned upside down and so far round, it looks up at her, and the sun is still on its left.
  const high = highOf(warm, long), turn = 0.74, c = Math.cos(turn), s = Math.sin(turn), bow = { x: (0.03 - 0.5) * long, y: (0.5 - 0.94) * high }, tip = { x: bow.x * c - bow.y * s, y: bow.x * s + bow.y * c };
  const stops = { x: root.x + 24 * k - tip.x, y: Math.max(root.y + 92 * k, room.top + 2 * k) - tip.y }, far = { x: room.right - 20 * k, y: room.bottom + long * 0.9 }, HALT = AT.stands - 60;
  const rush = clamp(t / HALT) ** 1.35, over = t > HALT ? 0.05 * rings(HALT, 560, t, 0.8) - 0.05 * (1 - soft(HALT, HALT + 60, t)) : 0, p = between(far, stops, rush + over), size = mix(0.6, 1, rush);
  const out = soft(AT.dark - 60, AT.dark + 130, t), lit = soft(AT.window - 30, AT.window + 50, t), y = p.y + 4 * k * Math.sin(at.now * 0.5) * soft(AT.window, AT.window + 1500, t);
  g.save(); g.translate(p.x, y); g.rotate(turn + 0.7 * over); g.scale(1, -1);
  if (out < 1) on(g, warm, HERE, long * size, 0, (w, h) => {
    // The flame, as long as she is fast.
    const l = w * (0.06 + 0.3 * (1 - soft(HALT - 120, HALT + 60, t))) * (1 - out), x = 0.925 * w, z = 0.128 * h, f = g.createLinearGradient(x, z, x + l, z - l * 0.32);
    f.addColorStop(0, "rgba(240,246,255,.95)"); f.addColorStop(0.3, "rgba(170,194,250,.7)"); f.addColorStop(1, "rgba(96,120,210,0)");
    g.fillStyle = f; g.beginPath(); g.moveTo(x, z - 0.014 * w); g.lineTo(x + l, z - l * 0.32); g.lineTo(x, z + 0.014 * w); g.fill();
  });
  painting(g, out < 0.5 ? warm : coldOf(warm), 0, 0, high * size, high, 0, 0.3 * out + 0.35 * (1 - rush));
  on(g, warm, HERE, long * size, 0, (w, h) => pane(g, 0.548 * w, 0.425 * h, 0.024 * w, 0.015 * w, lit, 1 - soft(AT.window, AT.window + 260, t)));
  g.restore();
  // The hands nearest to it fly up against it from both sides, and sink again.
  const up = comes(HALT - 170, HALT + 10, t) * (1 - 0.66 * soft(AT.dark + 60, AT.window + 120, t)), point = { x: stops.x + tip.x, y: stops.y + tip.y };
  return [arm, nearest(at, root.x + 60 * k, [arm])].sort((a, b) => (at.roots[a]?.x ?? 0) - (at.roots[b]?.x ?? 0)).flatMap((i, n): Palm[] => {
    const hang = hangs(at, i), from = at.roots[i];
    return hang === null || from == null ? [] : [passes(hang, { ...hang, x: point.x + (n === 0 ? -88 : 84) * k, y: Math.max(from.y + 62 * k, point.y + (n === 0 ? 8 : -6) * k), size: 19, shut: 0, tremble: 0.2 * (1 - soft(AT.dark, AT.window, t)), on: { x: point.x, y: point.y + 40 * k, r: 6 * k } }, up)];
  });
}

/** The Court craft without its weapons has a row of windows where they have their line of gold. `lit`: how far each is lit, and how lately. */
export function windows(g: G, im: Painting, spot: Spot, long: number, turn: number, lit: (i: number) => readonly [number, number]): void {
  on(g, im, spot, long, turn, (w, h) => {
    const [a, b] = SLIT, slope = Math.atan2((b[1] - a[1]) * h, (b[0] - a[0]) * w), l = Math.hypot((b[1] - a[1]) * h, (b[0] - a[0]) * w);
    g.save(); g.translate(a[0] * w, a[1] * h); g.rotate(slope);
    g.fillStyle = "#14161b"; g.fillRect(-0.06 * w, -0.006 * w, l * 1.12, 0.012 * w);
    for (let i = 0; i < UP; i++) { const x = ((i + 0.5) / UP) * l, [much, fresh] = lit(i); g.fillStyle = "#07080b"; g.fillRect(x - 0.022 * w, -0.0095 * w, 0.044 * w, 0.019 * w); pane(g, x, 0, 0.036 * w, 0.0135 * w, much, fresh); }
    g.restore();
  });
}
/** The row of windows in the dark slit of a Court ship, from bow to stern, as shares of its painting. */
const SLIT = [[0.4, 0.598], [0.9, 0.121]] as const, UP = 6;
/** Adrift and without a light: then somebody goes from window to window. */
function wakes(what: Ship, at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, im = unarmed(what.id);
  if (im === null) return [];
  const long = Math.min(wide * 0.98, (tall * 1.2 * sizeOf(im).w) / sizeOf(im).h), high = highOf(im, long), p = nears({ x: room.right - wide * 0.05, y: room.bottom - tall * 0.05 }, { x: room.left + wide * 0.4, y: room.top + tall * 0.68 }, t, 860);
  const turn = mix(0.62, 0.1, comes(0, 1500, t)) + 0.015 * Math.sin(at.now * 0.22), spot = { x: p.x, y: p.y + 3 * k * Math.sin(at.now * 0.4) };
  painting(g, im, spot.x, spot.y, high * p.size, high, turn, Math.max(p.dark, 0.6));
  windows(g, im, spot, long * p.size, turn, (i) => { const at = AT.wakes[i]!; return [soft(at - 20, at + 30, t), 1 - soft(at, at + 260, t)]; });
  return [];
}

/** He comes near; a hand only stirs; and he is off, and stays where they do not reach. */
function shies(what: Ship, at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, im = shipOf(what.id), arm = nearest(at, room.right), hang = hangs(at, arm), root = at.roots[arm];
  if (im === null || hang === null || root == null) return [];
  const long = Math.min(176 * k, tall * 0.5), high = highOf(im, long), near = { x: Math.min(room.right - long * 0.58, hang.x + 230 * k), y: Math.min(room.bottom - high, hang.y + 112 * k) }, away = { x: room.right - long * 0.36, y: room.bottom - high * 0.44 };
  const come = comes(-80, AT.stirs + 40, t), back = comes(AT.shies, AT.keeps, t), start = rings(AT.shies, 420, t, 0.9), from = { x: room.right + long * 0.4, y: room.bottom - tall * 0.3 };
  const p = back > 0 ? between(near, away, back) : between(from, near, come), size = back > 0 ? mix(1, 0.66, back) : mix(0.5, 1, come), sway = soft(AT.keeps, AT.keeps + 1200, t);
  const spot = { x: p.x + 6 * k * Math.sin(at.now * 0.7) * sway, y: p.y - 26 * k * Math.sin(Math.PI * clamp((t - AT.shies) / (AT.keeps - AT.shies))) + 4 * k * Math.sin(at.now * 0.9) * sway }, turn = -0.05 + 0.34 * start + 0.06 * back;
  painting(g, im, spot.x, spot.y, high * size, high, turn, Math.max(0, 0.7 * (1 - soft(0, 300, t)), 0.16 * back));
  // Both his jets towards her, as hard as they go.
  const jets = t < AT.shies ? 0 : 1 - soft(AT.shies + 60, AT.shies + 320, t);
  if (jets > 0) on(g, im, spot, long * size, turn, (w, h) => { for (const [y, l] of [[0.3, 0.52], [0.78, 0.44]] as const) {
    const far = l * w * comes(AT.shies - 10, AT.shies + 130, t), x = 0.1 * w, f = g.createLinearGradient(x, 0, x - far, 0);
    f.addColorStop(0, `rgba(238,244,246,${0.9 * jets})`); f.addColorStop(0.35, `rgba(206,218,222,${0.4 * jets})`); f.addColorStop(1, "rgba(190,204,210,0)");
    g.fillStyle = f; g.beginPath(); g.moveTo(x, (y - 0.03) * h); g.lineTo(x - far, (y - 0.13) * h); g.lineTo(x - far, (y + 0.13) * h); g.lineTo(x, (y + 0.03) * h); g.fill();
  } });
  // It meant nothing by it, and goes back.
  const stir = soft(AT.stirs - 40, AT.stirs + 70, t) * (1 - 0.7 * soft(AT.shies + 160, AT.keeps + 120, t));
  return [passes(hang, { ...hang, x: hang.x + 32 * k, y: hang.y + 22 * k, size: 17, shut: 0, on: { ...near, r: 20 * k } }, stir)];
}

/** The eye of its shutter, as shares of the painting. */
const EYE = { left: 0.113, right: 0.893, top: 0.2, bottom: 0.81 };
/** It moors, and its shutter goes to both sides: five containers, in a row, closed. */
function opens(at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, im = shipOf("station");
  if (im === null) return [];
  const long = Math.min(620 * k, wide * 0.74, (tall * sizeOf(im).w) / sizeOf(im).h), high = highOf(im, long), p = nears({ x: room.right - wide * 0.1, y: room.bottom - tall * 0.08 }, { x: room.left + wide * 0.5, y: room.top + tall * 0.53 }, t, AT.moors);
  const spot = { x: p.x, y: p.y + 6 * k * rings(AT.moors + 40, 420, t, 1) + 3 * k * Math.sin(at.now * 0.4) * soft(AT.open, AT.open + 1500, t) }, open = soft(AT.opening, AT.open, t);
  painting(g, im, spot.x, spot.y, high * p.size, high, 0, p.dark);
  if (open <= 0) return [];
  on(g, im, spot, long * p.size, 0, (w, h) => {
    const l = EYE.left * w, r = EYE.right * w, mid = ((EYE.top + EYE.bottom) / 2) * h, m = (l + r) / 2, lens = (): void => { g.beginPath(); g.moveTo(l, mid); g.quadraticCurveTo(m, 2 * EYE.top * h - mid, r, mid); g.quadraticCurveTo(m, 2 * EYE.bottom * h - mid, l, mid); g.closePath(); };
    g.save(); lens(); g.clip();
    // The hold: a back wall in cold gold light, a floor, and what stands on it.
    g.fillStyle = "#6d5a36"; g.fillRect(l, 0, r - l, h);
    g.fillStyle = "#9f8655"; g.fillRect(l, mid - 0.2 * h, r - l, 0.36 * h); g.fillStyle = "#cbb27c"; g.fillRect(l, mid - 0.2 * h, r - l, 0.02 * h);
    for (let i = 1; i < 10; i++) { g.fillStyle = "rgba(60,46,26,.5)"; g.fillRect(l + (i / 10) * (r - l), mid - 0.2 * h, 0.004 * w, 0.36 * h); }
    g.fillStyle = "#463a26"; g.fillRect(l, mid + 0.12 * h, r - l, h);
    g.fillStyle = "#8f7747"; g.fillRect(l, mid + 0.12 * h, r - l, 0.012 * h);
    const cw = 0.118 * w;
    [2, 4, 3, 1, 5].forEach((paint, i) => {
      const box = picture(`box/${paint}`), x = m + (i - 2) * cw * 1.1, y = mid + 0.045 * h;
      g.fillStyle = "rgba(20,14,8,.55)"; g.fillRect(x - cw * 0.5, y + cw * 0.34, cw * 1.06, cw * 0.08);
      if (box !== null) painting(g, box, x, y, cw * 0.76, cw * 0.76);
    });
    const shade = g.createLinearGradient(0, mid - 0.3 * h, 0, mid + 0.3 * h);
    shade.addColorStop(0, "rgba(16,12,10,.8)"); shade.addColorStop(0.3, "rgba(16,12,10,0)"); shade.addColorStop(0.75, "rgba(16,12,10,.05)"); shade.addColorStop(1, "rgba(16,12,10,.75)");
    g.fillStyle = shade; g.fillRect(l, 0, r - l, h);
    // Its slats go to both sides, and lie on each other there.
    const go = (0.5 - 0.055) * (r - l) * open;
    for (const side of [-1, 1] as const) {
      g.save(); g.beginPath(); g.rect(side < 0 ? l - w : m + go, 0, side < 0 ? m - go - (l - w) : w, h); g.clip(); g.translate(side * go, 0);
      painting(g, im, w / 2, h / 2, h, high); g.restore();
      g.fillStyle = "rgba(6,6,8,.8)"; g.fillRect(m + side * go - (side < 0 ? 0.012 * w : 0), 0, 0.012 * w, h);
    }
    g.restore();
  });
  return [];
}

export const ships = (what: Ship): Shows => (at, t, behind) => {
  switch (what.does) {
    case "lies": case "drifts": return lies(what, at, t, behind);
    case "breaks off": return breaksOff(at, t, behind);
    case "wakes": return wakes(what, at, t, behind);
    case "shies": return shies(what, at, t, behind);
    case "opens": return opens(at, t, behind);
  }
};
