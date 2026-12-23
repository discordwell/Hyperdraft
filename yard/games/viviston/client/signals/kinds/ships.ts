// The ships that come alongside. Nobody strikes: one breaks off its blow, one is adrift, a small one is afraid of her hands, one opens.

import { standIn } from "../../peoples.ts";
import { picture } from "../../fight/foes.ts";
import { closed } from "../closed.ts";
import type { Painting } from "../draw.ts";
import { painting, sizeOf } from "../draw.ts";
import { AT } from "../moments.ts";
import type { G, Palm, Place, Shows, Spot } from "../scene.ts";
import { between, clamp, comes, hangs, mix, nearest, nears, passes, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";

type Ship = Extract<Happens, { readonly is: "alongside"; readonly who: "ship" }>;
/** How long each is seen, of the room's width. */
const LONG: Readonly<Record<string, number>> = { start: 0.7, properDistance: 0.68, porter: 0.52, pigeon: 0.42 };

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
  return picture(`foe/${id}`) ?? picture(`foe/${standIn(id)}`);
}
/** A lit window: a small warm pane, and what of its light falls on the plate round it. `fresh`: it was lit just now. */
export function pane(g: G, x: number, y: number, w: number, h: number, on: number, fresh = 0): void {
  if (on <= 0) return;
  g.fillStyle = `rgba(244,170,96,${(0.2 + 0.3 * fresh) * on})`; g.beginPath(); g.ellipse(x, y, w * (1.5 + 0.8 * fresh), h * (1.7 + 0.8 * fresh), 0, 0, 7); g.fill();
  g.fillStyle = `rgba(255,${Math.round(214 + 26 * fresh)},${Math.round(150 + 70 * fresh)},${on})`; g.fillRect(x - w / 2, y - h / 2, w, h);
}
/** Draws with 0..1 of the painting's own width and height, its middle at `at`, `long` wide. */
function on(g: G, im: Painting, at: Spot, long: number, turn: number, draw: (w: number, h: number) => void): void {
  const own = sizeOf(im), h = (long * own.h) / own.w;
  g.save(); g.translate(at.x, at.y); g.rotate(turn); g.translate(-long / 2, -h / 2); draw(long, h); g.restore();
}
const highOf = (im: Painting, long: number): number => { const { w, h } = sizeOf(im); return (long * h) / w; };

/** It only comes, and lies there; what is dead goes on turning a little. */
function lies(what: Ship, at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, im = shipOf(what.id), dead = what.does === "drifts";
  if (im === null) return [];
  const long = Math.min(wide * (LONG[what.id] ?? 0.5), (tall * 0.9 * sizeOf(im).w) / sizeOf(im).h), to = { x: (room.left + room.right) / 2, y: room.top + tall * 0.56 };
  const p = nears({ x: room.left + wide * (dead ? 0.2 : 0.86), y: room.bottom - tall * 0.1 }, to, t, AT.there), high = highOf(im, long);
  painting(g, im, p.x, p.y + 4 * k * Math.sin(at.now * 0.45) * soft(AT.there, AT.there + 1500, t), high * p.size, high, dead ? mix(-0.55, 0.12, comes(0, 1200, t)) + 0.02 * Math.sin(at.now * 0.2) : mix(0.2, 0, comes(0, AT.there, t)), Math.max(p.dark, dead ? 0.55 : 0));
  return [];
}

/** She comes with her whole ship, as they do when they strike; and stands. Then her engine goes out, and there is a light in one window. */
function breaksOff(at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, warm = shipOf("bitaxi1") as HTMLImageElement | null;
  if (warm === null) return [];
  const long = Math.min(560 * k, (room.right - room.left) * 0.64, (room.bottom - room.top) * 1.36), turn = 0.72, arm = nearest(at, mix(room.left, room.right, 0.62)), root = at.roots[arm];
  if (root == null) return [];
  // The painting's bow is at its lower left; turned so far it looks up at her.
  const high = highOf(warm, long), bow = { x: (0.03 - 0.5) * long, y: (0.94 - 0.5) * high }, c = Math.cos(turn), s = Math.sin(turn), tip = { x: bow.x * c - bow.y * s, y: bow.x * s + bow.y * c };
  const stops = { x: root.x + 40 * k - tip.x, y: Math.max(root.y + 74 * k, room.top + 4 * k) - tip.y }, far = { x: room.right + long * 0.55, y: room.bottom + long * 0.5 };
  const rush = clamp(t / (AT.stands - 60)) ** 1.35, brake = rings(AT.stands - 60, 520, t, 1), q = rush + 0.045 * brake * Number(t > AT.stands - 60) * -1 + (t > AT.stands - 60 ? 0.045 * (1 - soft(AT.stands - 60, AT.stands + 460, t)) : 0);
  const p = between(far, stops, q), size = mix(0.72, 1, rush), out = soft(AT.dark - 60, AT.dark + 130, t), lit = soft(AT.window - 30, AT.window + 50, t), still = soft(AT.window, AT.window + 1500, t);
  const spot = { x: p.x, y: p.y + 4 * k * Math.sin(at.now * 0.5) * still }, a = turn + 0.05 * brake;
  if (out < 1) on(g, warm, spot, long * size, a, (w, h) => {
    // The flame, as long as she is fast; it flares once more as she brakes.
    const l = w * (0.05 + 0.24 * (1 - soft(AT.stands - 160, AT.stands, t))) * (1 - out), x = 0.925 * w, y = 0.128 * h, f = g.createLinearGradient(x, y, x + l, y - l * 0.32);
    f.addColorStop(0, "rgba(240,246,255,.95)"); f.addColorStop(0.3, "rgba(170,194,250,.7)"); f.addColorStop(1, "rgba(96,120,210,0)");
    g.fillStyle = f; g.beginPath(); g.moveTo(x, y - 0.016 * w); g.lineTo(x + l, y - l * 0.32); g.lineTo(x, y + 0.016 * w); g.fill();
  });
  painting(g, out < 0.5 ? warm : coldOf(warm), spot.x, spot.y, high * size, high, a, 0.3 * out + 0.35 * (1 - rush));
  on(g, warm, spot, long * size, a, (w, h) => pane(g, 0.548 * w, 0.425 * h, 0.02 * w, 0.013 * w, lit, 1 - soft(AT.window, AT.window + 260, t)));
  // The hands nearest to her fly up against it, and sink again.
  const up = comes(AT.stands - 210, AT.stands - 20, t) * (1 - 0.62 * soft(AT.dark + 60, AT.window + 120, t)), reach = { x: spot.x + tip.x * size, y: spot.y + tip.y * size };
  return [arm, nearest(at, root.x, [arm])].flatMap((i, n): Palm[] => {
    const hang = hangs(at, i), from = at.roots[i];
    return hang === null || from == null ? [] : [passes(hang, { ...hang, x: mix(from.x, reach.x, 0.62) + (n === 0 ? -34 : -92) * k, y: from.y + (52 + 26 * n) * k, size: 17, shut: 0, tremble: 0.2 * (1 - soft(AT.dark, AT.window, t)), on: { ...reach, r: 6 * k } }, up)];
  });
}

/** The row of windows in the dark slit of a Court ship, from bow to stern, as shares of its painting. */
const SLIT = [[0.4, 0.598], [0.9, 0.121]] as const, UP = 6;
/** Adrift and without a light: then somebody goes from window to window. */
function wakes(what: Ship, at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, im = shipOf(what.id);
  if (im === null) return [];
  const long = Math.min(wide * 0.7, (tall * 1.02 * sizeOf(im).w) / sizeOf(im).h), high = highOf(im, long), p = nears({ x: room.right - wide * 0.05, y: room.bottom - tall * 0.05 }, { x: room.left + wide * 0.53, y: room.top + tall * 0.57 }, t, 860);
  const turn = mix(0.62, 0.1, comes(0, 1500, t)) + 0.015 * Math.sin(at.now * 0.22), spot = { x: p.x, y: p.y + 3 * k * Math.sin(at.now * 0.4) };
  painting(g, im, spot.x, spot.y, high * p.size, high, turn, Math.max(p.dark, 0.6));
  on(g, im, spot, long * p.size, turn, (w, h) => {
    const [a, b] = SLIT, slope = Math.atan2((b[1] - a[1]) * h, (b[0] - a[0]) * w);
    // Its line of gold is out.
    g.save(); g.translate(a[0] * w, a[1] * h); g.rotate(slope); const l = Math.hypot((b[1] - a[1]) * h, (b[0] - a[0]) * w);
    g.fillStyle = "#14161b"; g.fillRect(-0.06 * w, -0.006 * w, l * 1.12, 0.012 * w);
    AT.wakes.forEach((wakesAt, i) => { const lit = soft(wakesAt - 20, wakesAt + 30, t), x = ((i + 0.5) / UP) * l; g.fillStyle = "#07080b"; g.fillRect(x - 0.022 * w, -0.0095 * w, 0.044 * w, 0.019 * w); pane(g, x, 0, 0.036 * w, 0.0135 * w, lit, 1 - soft(wakesAt, wakesAt + 260, t)); });
    g.restore();
  });
  return [];
}

/** He comes near; a hand only stirs; and he is off, and stays where they do not reach. */
function shies(what: Ship, at: Place, t: number, g: G): readonly Palm[] {
  const { room, k } = at, wide = room.right - room.left, tall = room.bottom - room.top, im = shipOf(what.id), arm = nearest(at, room.right), hang = hangs(at, arm), root = at.roots[arm];
  if (im === null || hang === null || root == null) return [];
  const long = Math.min(214 * k, tall * 0.56), high = highOf(im, long), near = { x: Math.min(room.right - long * 0.7, hang.x + 210 * k), y: Math.min(room.bottom - high, hang.y + 96 * k) }, away = { x: room.right - long * 0.36, y: room.bottom - high * 0.44 };
  const come = comes(-80, AT.stirs + 40, t), back = comes(AT.shies, AT.keeps, t), start = rings(AT.shies, 420, t, 0.9), from = { x: room.right + long * 0.4, y: room.bottom - tall * 0.3 };
  const p = back > 0 ? between(near, away, back) : between(from, near, come), size = back > 0 ? mix(1, 0.62, back) : mix(0.5, 1, come), sway = soft(AT.keeps, AT.keeps + 1200, t);
  const spot = { x: p.x + 6 * k * Math.sin(at.now * 0.7) * sway, y: p.y - 26 * k * Math.sin(Math.PI * clamp((t - AT.shies) / (AT.keeps - AT.shies))) + 4 * k * Math.sin(at.now * 0.9) * sway }, turn = -0.05 + 0.34 * start + 0.06 * back;
  // He brakes with everything he has.
  const puff = t < AT.shies ? 0 : 1 - soft(AT.shies, AT.shies + 380, t);
  if (puff > 0) for (const [dx, dy, r] of [[-0.62, 0.1, 0.16], [-0.8, 0.2, 0.22], [-0.7, -0.12, 0.13]] as const) { g.fillStyle = `rgba(214,220,216,${0.5 * puff})`; g.beginPath(); g.ellipse(near.x + dx * long * (1.5 - 0.6 * puff), near.y + dy * long * (1.6 - 0.6 * puff), r * long * (1.3 - 0.5 * puff), r * long * 0.62 * (1.3 - 0.5 * puff), 0.2, 0, 7); g.fill(); }
  painting(g, im, spot.x, spot.y, high * size, high, turn, Math.max(0, 0.7 * (1 - soft(0, 300, t)), 0.16 * back));
  // It meant nothing by it, and goes back.
  const stir = soft(AT.stirs - 40, AT.stirs + 70, t) * (1 - 0.7 * soft(AT.shies + 160, AT.keeps + 120, t));
  return [passes(hang, { ...hang, x: hang.x + 62 * k, y: hang.y + 34 * k, size: 19, shut: 0, on: { ...near, r: 20 * k } }, stir)];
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
    g.fillStyle = "#a98a4e"; g.fillRect(l, mid - 0.2 * h, r - l, 0.36 * h); g.fillStyle = "#cfae6a"; g.fillRect(l, mid - 0.2 * h, r - l, 0.02 * h);
    for (let i = 1; i < 10; i++) { g.fillStyle = "rgba(60,46,26,.5)"; g.fillRect(l + (i / 10) * (r - l), mid - 0.2 * h, 0.004 * w, 0.36 * h); }
    g.fillStyle = "#463a26"; g.fillRect(l, mid + 0.12 * h, r - l, h);
    g.fillStyle = "#8f7747"; g.fillRect(l, mid + 0.12 * h, r - l, 0.012 * h);
    const cw = 0.118 * w;
    [2, 0, 4, 1, 3].forEach((paint, i) => {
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
