// Her own hands do it: they do not agree, one takes what drifts by, or one goes to what hurts and does not dare to touch it.

import { missile as iron } from "../../fight/blows.ts";
import { picture } from "../../fight/foes.ts";
import type { Metal } from "../../fight/metal.ts";
import { metalOf } from "../../fight/metal.ts";
import { printOf } from "../draw.ts";
import { AT } from "../moments.ts";
import type { G, Palm, Place, Shows } from "../scene.ts";
import { between, clamp, comes, falls, hangs, mix, nearest, passes, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";

/** The half by her bow pulls forward; the other half lets go. */
function disagree(at: Place, t: number): readonly Palm[] {
  const { room, k } = at, seen = at.roots.flatMap((r, arm) => (r === null ? [] : [{ arm, r }])).sort((a, b) => b.r.x - a.r.x);
  const fore = Math.ceil(seen.length / 2), tall = room.bottom - room.top, most = tall < 260 * k ? 2 : fore;
  return seen.flatMap(({ arm, r }, i): Palm[] => {
    const hang = hangs(at, arm);
    if (hang === null) return [];
    // In a low room a third hand would only crowd the two (asked for by the lead, 2026-12-23).
    if (i >= most && i < fore) return [hang];
    if (i < fore) {
      const wait = AT.pulls + 45 * i, back = soft(wait - 170, wait - 20, t) * (1 - soft(wait - 20, wait + 90, t)), out = comes(wait - 10, wait + 330, t), rank = i / Math.max(1, fore - 1 || 1);
      const to = { x: Math.min(room.right - (98 + 10 * i) * k, r.x + (210 - 34 * i) * k), y: Math.min(room.bottom - 50 * k, r.y + (74 + 104 * i) * Math.min(k, tall / 390)) };
      const strain = 6 * k * rings(wait + 330, 300, t, 2), shut = 0.05 + 0.75 * soft(wait + 250, wait + 420, t);
      const works: Palm = { arm, x: to.x + strain, y: to.y, size: mix(21, 24, rank), shut, tremble: 0.18 * soft(wait + 300, wait + 500, t), on: { x: to.x + 120 * k, y: to.y + 6 * k, r: 26 * k } };
      return [{ ...passes(hang, works, out), x: mix(hang.x, works.x, out) - 22 * k * back, y: mix(hang.y, works.y, out) + 8 * k * back }];
    }
    // One after the other, from where they were asked to help.
    const j = i - fore, lift = soft(40, 260, t), wait = AT.lets + 95 * j, let_ = falls(wait, wait + 330, t), y = Math.min(room.bottom - 40 * k, r.y + (196 + 34 * ((j * 2 + 1) % 3)) * Math.min(k, tall / 390));
    const up: Palm = { ...hang, x: hang.x + 46 * k, y: hang.y + 26 * k, size: 17, shut: 0.5 }, down: Palm = { arm, x: r.x - (26 + 16 * j) * k, y: y + 12 * k * rings(wait + 330, 460, t, 1.4), size: 20, shut: 0.16, limp: 1, tired: 0.32 };
    return [t < wait ? passes(hang, up, lift) : { ...passes(up, down, let_), limp: let_, tired: 0.32 * let_ }];
  });
}

/** It came from below and behind, and stands in her flank by a third of its length. The hand nearest to it goes there and does not touch it. */
const LIES = Math.PI + 0.66, INTO = 0.3, LONG = 236;
/** The missile alone, its middle at 0, 0. */
export const ticks = (g: G, now: number, m: Metal): void => iron(g, LONG, false, now, m);
function missile(at: Place, t: number, before: G): readonly Palm[] {
  const { room, k } = at, rib = at.part("rib:2"), u = Math.min(k, (room.bottom - room.top) / 300);
  if (rib === null) return [];
  // She comes in small, and it with her.
  const bow = at.part("rib:0"), stern = at.part("rib:4"), long = Math.min(LONG * u, bow === null || stern === null ? Infinity : 0.92 * Math.hypot(bow.x - stern.x, bow.y - stern.y)), burns = soft(AT.flares - 60, AT.flares + 90, t), beats = AT.ticks.map((n) => rings(n, 210, t, 1.2)), beat = beats.reduce((a, b) => a + b, 0);
  const g = before, r = long * 0.21, tail = { x: Math.sin(LIES) * long * (1 - INTO), y: -Math.cos(LIES) * long * (1 - INTO) };
  g.save();
  g.translate(rib.x + 2.4 * u * beat, rib.y - 1.8 * u * beat); g.rotate(LIES);
  // Here y runs along it, into her. What is swollen round it, dark towards the hole.
  g.save(); g.scale(1, 0.66);
  const sore = g.createRadialGradient(0, 0, r * 0.7, 0, 0, r * (1.9 + 0.12 * Math.max(0, beat)));
  sore.addColorStop(0, "rgba(58,16,24,.96)"); sore.addColorStop(0.4, "rgba(110,42,48,.86)"); sore.addColorStop(0.68, "rgba(136,76,78,.42)"); sore.addColorStop(1, "rgba(140,86,88,0)");
  g.fillStyle = sore; g.beginPath(); g.arc(0, 0, r * 2.05, 0, 7); g.fill();
  g.fillStyle = "#16090c"; g.beginPath(); g.arc(0, 0, r * 1.08, 0, 7); g.fill();
  g.restore();
  g.save(); g.beginPath(); g.rect(-long, -long * 1.2, long * 2, long * 1.2); g.ellipse(0, 0, r * 1.02, r * 0.62, 0, 0, 7); g.clip();
  g.translate(0, -long * (0.5 - INTO)); g.scale(long / LONG, long / LONG); ticks(g, at.now, metalOf("picket"));
  // The fuse: an ember in its seams, that runs up to her at every tick.
  g.scale(LONG / 109, LONG / 109); g.translate(0, 54);
  for (let i = 0; i < 8; i++) {
    const y = -27 - 7.83 * i, far = (7 - i) / 7, run = Math.max(...AT.ticks.map((n) => { const q = (t - n + 90) / 200 - far * 0.6; return q < 0 || q > 0.5 ? 0 : 1 - Math.abs(q - 0.2) / 0.3; }), 0);
    g.fillStyle = `rgba(222,84,44,${burns * (0.3 + 0.12 * Math.sin(at.now * 2.4)) + 0.62 * clamp(run)})`; g.fillRect(-21.4, y - 0.4, 42.8, 2.1);
  }
  const ember = g.createRadialGradient(0, -106, 0, 0, -106, 20 + 8 * burns);
  ember.addColorStop(0, `rgba(255,206,142,${0.95 * burns})`); ember.addColorStop(0.22, `rgba(232,108,52,${0.7 * burns})`); ember.addColorStop(0.6, `rgba(170,52,32,${0.2 * burns})`); ember.addColorStop(1, "rgba(150,40,30,0)");
  g.fillStyle = ember; g.fillRect(-50, -152, 100, 60);
  g.restore();
  // Her skin has closed up against it: its own shadow on the iron, then the lip, thick where it was pushed together.
  const sinks = g.createLinearGradient(0, -r * 0.5, 0, r * 0.6);
  sinks.addColorStop(0, "rgba(16,6,9,0)"); sinks.addColorStop(1, "rgba(16,6,9,.9)");
  g.fillStyle = sinks; g.beginPath(); g.rect(-r * 1.02, -r * 0.5, r * 2.04, r * 0.5); g.ellipse(0, 0, r * 1.02, r * 0.62, 0, 0, Math.PI); g.fill();
  const lip = (color: string, far: number, thick: number): void => {
    g.fillStyle = color; g.beginPath(); g.ellipse(0, far * u, r * 1.06, r * 0.64 + thick * u, 0, 0, Math.PI); g.ellipse(0, far * u, r * 1.03, r * 0.64, 0, Math.PI, 0, true); g.fill();
  };
  lip("#431d26", -2.5, 15); lip("#81505a", -0.5, 11); lip("#a97c80", 2.6, 5.5); lip("rgba(238,206,196,.8)", 5, 1.7);
  // It is drawn in to the hole in folds.
  g.lineCap = "round";
  for (const [a, far] of [[0.35, 1.5], [0.8, 1.72], [1.3, 1.6], [1.75, 1.78], [2.3, 1.58], [2.8, 1.45]] as const) {
    const c = Math.cos(a) * r, s = Math.sin(a) * r * 0.66;
    g.lineWidth = 2.6 * u; g.strokeStyle = "rgba(58,22,30,.55)"; g.beginPath(); g.moveTo(c * 1.2, s * 1.26); g.lineTo(c * far, s * far); g.stroke();
  }
  g.restore();
  const end = { x: rib.x + tail.x, y: rib.y + tail.y }, to = { x: end.x + 104 * u, y: Math.min(room.bottom - 30 * k, end.y + 78 * u) }, arm = nearest(at, to.x + 40 * u), hang = hangs(at, arm);
  if (hang === null) return [];
  // At every tick it starts back, and dares less.
  const back = soft(AT.ticks[1] - 10, AT.ticks[1] + 60, t) * 10 + soft(AT.ticks[2] - 10, AT.ticks[2] + 60, t) * 16 + 12 * Math.max(0, beat);
  const near: Palm = { arm, x: to.x + back * u, y: to.y + back * 0.6 * u, size: 23, shut: 0.1 + 0.12 * soft(AT.ticks[2], AT.ticks[2] + 160, t), tremble: 0.35, on: { ...between(end, rib, 0.25), r: 10 * u } };
  return [passes(hang, near, soft(60, 560, t))];
}

/** A capsule tumbles by, she has it, and it opens: what was rolled up in it hangs from her fingers. */
function letter(at: Place, t: number, behind: G, before: G): readonly Palm[] {
  const { room, k } = at, tall = room.bottom - room.top, wide = room.right - room.left, w = Math.min(334 * k, tall * 0.92, wide * 0.42), h = (w * 2.2) / 3;
  const there = { x: room.left + wide * 0.56, y: room.bottom - h - 14 * k }, from = { x: room.left - 60 * k, y: room.bottom - 10 * k };
  const come = clamp(t / AT.has), way = 1 - (1 - come) ** 1.7, held = t >= AT.has, open = comes(AT.opens - 30, AT.opens + 260, t), g = behind, turn = 0.035 + 0.05 * rings(AT.opens + 150, 420, t, 1);
  const half = (x: number, y: number, a: number, side: -1 | 1, on: G): void => {
    // One half of a dull steel case, its round end outwards.
    const l = 25 * k, r = 12 * k, body = on.createLinearGradient(0, -r, 0, r);
    body.addColorStop(0, "#d6dcdd"); body.addColorStop(0.16, "#9aa3a7"); body.addColorStop(0.55, "#5d666c"); body.addColorStop(1, "#262b31");
    on.save(); on.translate(x, y); on.rotate(a); on.scale(side, 1); on.fillStyle = "#101317"; on.beginPath(); on.ellipse(0, 0, 3.4 * k, r, 0, 0, 7); on.fill();
    on.fillStyle = body; on.beginPath(); on.moveTo(0, -r); on.lineTo(l * 0.7, -r); on.quadraticCurveTo(l, -r, l, 0); on.quadraticCurveTo(l, r, l * 0.7, r); on.lineTo(0, r); on.closePath(); on.fill();
    on.fillStyle = "rgba(20,24,28,.7)"; on.fillRect(3 * k, -r, 2 * k, 2 * r); on.restore();
  };
  if (open <= 0) {
    const p = held ? there : between(from, there, way), a = held ? 0.1 : -5.2 * (1 - way) + 0.1, y = p.y - (held ? 0 : 46 * k * Math.sin(Math.PI * way));
    half(p.x, y, a, 1, g); half(p.x, y, a, -1, g);
  } else {
    // The case has come apart in her hand; its halves go their way, and stay about.
    const off = comes(AT.opens - 30, AT.opens + 700, t), sway = at.now * 0.35;
    half(there.x + (40 + 118 * off) * k, there.y + (4 - 34 * off + 3 * Math.sin(sway)) * k, 0.1 - 1.3 * off, 1, g);
    half(there.x - (40 + 132 * off) * k, there.y + (4 + 12 * off + 3 * Math.cos(sway * 1.2)) * k, 0.1 + 0.9 * off, -1, g);
    const im = printOf(picture("whole/wilf")), roll = (15 - 10.5 * open) * k, down = Math.max(1, h * open), over = w * mix(0.2, 1, comes(AT.opens - 30, AT.opens + 130, t));
    g.save(); g.translate(there.x, there.y); g.rotate(turn);
    if (im !== null) g.drawImage(im, 0, 0, im.width, im.height * open, -over / 2, 0, over, down);
    // What is still rolled up, and in the end a paper that has not forgotten it.
    const curl = g.createLinearGradient(0, down - roll, 0, down + roll);
    curl.addColorStop(0, "rgba(120,104,84,.0)"); curl.addColorStop(0.3, "#b8a98c"); curl.addColorStop(0.55, "#efe6d2"); curl.addColorStop(1, "#8d7d66");
    g.fillStyle = curl; g.fillRect(-over / 2, down - roll, over, roll * 2); g.restore();
  }
  void before;
  const arm = nearest(at, there.x), hang = hangs(at, arm);
  if (hang === null) return [];
  const waits: Palm = { arm, x: there.x + 10 * k, y: there.y - 34 * k, size: 25 * Math.min(1, w / (290 * k)), shut: 0, on: { x: there.x - 30 * k, y: there.y + 10 * k, r: 20 * k } }, shut = soft(AT.has - 50, AT.has + 60, t);
  const holds: Palm = { ...waits, x: there.x, y: there.y - 12 * k, shut: mix(0.95, 0.72, open), on: { x: there.x, y: there.y + 12 * k, r: 14 * k } };
  return [shut <= 0 ? passes(hang, waits, soft(80, AT.has - 90, t)) : passes(waits, holds, shut)];
}

export const hands = (what: Extract<Happens, { readonly is: "hands" }>): Shows => (at, t, behind, before) => {
  switch (what.does) {
    case "disagree": return disagree(at, t);
    case "stops short": return missile(at, t, before);
    case "takes": return letter(at, t, behind, before);
  }
};
