// The container somebody has left: her hand turns it with its end to us, the door falls open, and nobody is in it. A plate
// of its floor lies loose, and there is iron under it; what kind, one does not see.

import { picture } from "../../fight/foes.ts";
import { AT } from "../moments.ts";
import type { G, Shows, Spot } from "../scene.ts";
import { between, clamp, comes, falls, hangs, mix, nearest, passes, rings, soft } from "../scene.ts";

/** An upright edge: where it stands, and its upper and lower end. */
type Edge = readonly [x: number, top: number, foot: number];
/** Part of a painting, from share `u0` to `u1` of its width, laid between two upright edges. */
function slab(g: G, im: HTMLImageElement, u0: number, u1: number, a: Edge, b: Edge): void {
  const n = Math.max(1, Math.min(16, Math.round(Math.abs(b[0] - a[0]) / 5))), sw = ((u1 - u0) * im.naturalWidth) / n;
  for (let i = 0; i < n; i++) {
    const q = i / n, m = (i + 0.5) / n, top = mix(a[1], b[1], m), foot = mix(a[2], b[2], m), x = mix(a[0], b[0], q), w = (b[0] - a[0]) / n;
    g.drawImage(im, u0 * im.naturalWidth + i * sw, 0, sw, im.naturalHeight, w < 0 ? x + w - 0.4 : x - 0.4, top, Math.abs(w) + 0.8, foot - top);
  }
}
const poly = (g: G, color: string, ...pts: readonly Spot[]): void => { g.fillStyle = color; g.beginPath(); pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y))); g.closePath(); g.fill(); };
const at2 = (a: Spot, b: Spot, c: Spot, d: Spot, u: number, v: number): Spot => between(between(a, b, u), between(d, c, u), v);

export const hold: Shows = (at, t, g) => {
  const { room, k } = at, home = at.part(at.box.id), tall = room.bottom - room.top;
  const w = Math.min(330 * k, (room.right - room.left) * 0.4, tall * 0.86), h = w * 0.76, there = { x: mix(room.left, room.right, 0.55), y: room.bottom - h * 0.6 };
  const grip = soft(0, 90, t), out = soft(AT.out, AT.turns + 20, t), size = mix(home === null ? 0.3 : (home.r * 1.7) / w, 1, out);
  // The door swings as far as it can, and comes back a little.
  const swing = falls(AT.falls - 200, AT.falls, t, 1.7), bang = rings(AT.falls, 420, t, 1.5), slip = comes(AT.slips - 40, AT.slips + 110, t), glint = soft(AT.glints - 40, AT.glints + 40, t);
  const mid = between(home ?? there, there, out), x = mid.x + 4 * k * bang, y = mid.y + 9 * k * rings(AT.turns - 40, 420, t, 0.9) + 3 * k * bang, im = picture(`box/${at.box.paint}`), yaw = 1.02 * soft(AT.turns - 60, AT.falls - 60, t), tilt = 0.05 * (1 - out) + 0.012 + 0.014 * bang;
  const side = w * Math.cos(yaw), end = w * 0.74 * Math.sin(yaw), c = (side - end) / 2, near = 1 + 0.05 * Math.sin(yaw);
  const L: Edge = [c - side, (-h / 2) * (1 - 0.12 * Math.sin(yaw)), (h / 2) * (1 - 0.1 * Math.sin(yaw))], N: Edge = [c, (-h / 2) * near, (h / 2) * near], R: Edge = [c + end, (-h / 2) * (1 - 0.07 * Math.sin(yaw)), (h / 2) * (1 - 0.05 * Math.sin(yaw))];
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(size, size);
  if (im !== null) {
    if (end > 2) {
      const p = end * 0.07, iA: Spot = { x: N[0] + p, y: N[1] + h * 0.075 }, iB: Spot = { x: R[0] - p, y: R[1] + h * 0.075 }, iC: Spot = { x: R[0] - p, y: R[2] - h * 0.06 }, iD: Spot = { x: N[0] + p, y: N[2] - h * 0.065 };
      // How far it goes back, as it is seen from here.
      const back = -side * 0.8, bA = { x: iA.x + back, y: iA.y + h * 0.05 }, bB = { x: iB.x + back, y: iB.y + h * 0.05 }, bC = { x: iC.x + back, y: iC.y - h * 0.3 }, bD = { x: iD.x + back, y: iD.y - h * 0.3 };
      slab(g, im, 0.9, 1, N, R);
      g.save(); g.beginPath(); g.moveTo(iA.x, iA.y); g.lineTo(iB.x, iB.y); g.lineTo(iC.x, iC.y); g.lineTo(iD.x, iD.y); g.closePath(); g.clip();
      poly(g, "#17181b", iA, iB, iC, iD);
      poly(g, "#1d1e22", iA, iB, bB, bA);
      poly(g, "#232327", bA, bB, bC, bD);
      // The far wall, in folds, light only where the door lets it in.
      for (let i = 0; i < 9; i++) { const u0 = i / 9, u1 = (i + 0.62) / 9, u2 = (i + 1) / 9, l = 1 - 0.75 * u0; poly(g, `rgb(${Math.round(34 + 58 * l)},${Math.round(35 + 54 * l)},${Math.round(39 + 50 * l)})`, at2(iB, bB, bC, iC, u0, 0), at2(iB, bB, bC, iC, u1, 0), at2(iB, bB, bC, iC, u1, 1), at2(iB, bB, bC, iC, u0, 1)); poly(g, "#1a1b1f", at2(iB, bB, bC, iC, u1, 0), at2(iB, bB, bC, iC, u2, 0), at2(iB, bB, bC, iC, u2, 1), at2(iB, bB, bC, iC, u1, 1)); }
      // The floor: plates two and two, the nearer the lighter; there is a gap where one has slipped.
      const f = (u: number, v: number): Spot => at2(iD, iC, bC, bD, u, v);
      poly(g, "#151518", iD, iC, bC, bD);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) {
        if (r === 0 && q === 0) continue;
        const v0 = r / 4 + 0.012, v1 = (r + 1) / 4 - 0.012, u0 = q / 2 + 0.012, u1 = (q + 1) / 2 - 0.012, l = 1 - 0.24 * r;
        poly(g, `rgb(${Math.round(124 * l)},${Math.round(112 * l)},${Math.round(97 * l)})`, f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1));
        poly(g, `rgba(226,212,188,${0.5 * l})`, f(u0, v1 - 0.018), f(u1, v1 - 0.018), f(u1, v1), f(u0, v1));
      }
      if (slip > 0) {
        poly(g, "#050507", f(0.01, 0.005), f(0.49, 0.005), f(0.49, 0.245), f(0.01, 0.245));
        // Iron, by two edges of it that take the light.
        if (glint > 0) { g.lineCap = "round"; for (const [u0, v0, u1, v1, wide, how] of [[0.07, 0.17, 0.3, 0.07, 2.4, 1], [0.2, 0.2, 0.36, 0.15, 1.5, 0.6], [0.09, 0.09, 0.15, 0.055, 1.6, 0.7]] as const) { const a = f(u0, v0), b = f(u1, v1); g.lineWidth = wide * k; g.strokeStyle = `rgba(214,226,232,${how * glint})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } }
      }
      // The loose one: it slides off sideways, and lies up on its neighbour.
      const du = 0.36 * slip, dv = 0.05 * slip, up = -h * 0.05 * slip;
      const a = f(0.012 + du, 0.012 + dv), b = f(0.488 + du, 0.012 + dv * 0.3), d = f(0.488 + du, 0.238 + dv * 0.3), e = f(0.012 + du, 0.238 + dv), lift = (s: Spot, q: number): Spot => ({ x: s.x, y: s.y + up * q });
      if (slip > 0) poly(g, "rgba(8,8,10,.6)", f(0.05 + du, dv), f(0.54 + du, 0), f(0.54 + du, 0.23), f(0.05 + du, 0.23 + dv));
      poly(g, "#4a4239", lift(a, 0.3), lift(b, 1.3), { x: lift(b, 1.3).x, y: lift(b, 1.3).y + 3.4 * k }, { x: lift(a, 0.3).x, y: lift(a, 0.3).y + 3.4 * k });
      poly(g, slip > 0.5 ? "#a39580" : "#7c7061", lift(a, 0.3), lift(b, 1.3), lift(d, 1.3), lift(e, 0.3));
      poly(g, "rgba(244,232,208,.7)", lift(e, 0.3), lift(d, 1.3), { x: lift(d, 1.3).x, y: lift(d, 1.3).y + 1.6 * k }, { x: lift(e, 0.3).x, y: lift(e, 0.3).y + 1.6 * k });
      g.restore();
      // The frame round the opening has its own thickness.
      g.lineWidth = 2 * k; g.strokeStyle = "rgba(10,10,12,.7)"; g.beginPath(); g.moveTo(iA.x, iA.y); g.lineTo(iB.x, iB.y); g.lineTo(iC.x, iC.y); g.lineTo(iD.x, iD.y); g.closePath(); g.stroke();
    }
    slab(g, im, 0, 1, L, N);
    // Turned from the sun it is darker; the edge that comes towards us is light.
    g.fillStyle = `rgba(14,14,20,${0.2 * Math.sin(yaw)})`; g.beginPath(); g.moveTo(L[0], L[1]); g.lineTo(N[0], N[1]); g.lineTo(N[0], N[2]); g.lineTo(L[0], L[2]); g.fill();
    if (end > 2) {
      g.fillStyle = "rgba(255,246,226,.55)"; g.fillRect(N[0] - 0.8 * k, N[1] + 3 * k, 1.8 * k, N[2] - N[1] - 6 * k);
      const wide = 2.3 * (swing - 0.05 * bang), away = Math.cos(wide), toward = Math.sin(wide), free: Edge = [R[0] - (end - 4 * k) * away, mix(R[1], N[1], clamp(away)) - h * 0.1 * toward, mix(R[2], N[2], clamp(away)) + h * 0.13 * toward];
      if (away > 0) { slab(g, im, 0.5, 0.86, free, R); g.fillStyle = `rgba(14,14,20,${0.12 + 0.3 * toward})`; g.beginPath(); g.moveTo(free[0], free[1]); g.lineTo(R[0], R[1]); g.lineTo(R[0], R[2]); g.lineTo(free[0], free[2]); g.fill(); }
      else {
        const a = { x: R[0], y: R[1] }, b = { x: free[0], y: free[1] }, c2 = { x: free[0], y: free[2] }, d = { x: R[0], y: R[2] };
        poly(g, "#5d6266", a, b, c2, d); poly(g, "#777d80", at2(a, b, c2, d, 0.12, 0.06), at2(a, b, c2, d, 0.88, 0.06), at2(a, b, c2, d, 0.88, 0.47), at2(a, b, c2, d, 0.12, 0.47)); poly(g, "#6b7174", at2(a, b, c2, d, 0.12, 0.53), at2(a, b, c2, d, 0.88, 0.53), at2(a, b, c2, d, 0.88, 0.94), at2(a, b, c2, d, 0.12, 0.94));
        g.lineWidth = 1.8 * k; g.strokeStyle = "rgba(240,244,240,.75)"; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c2.x, c2.y); g.stroke();
      }
    }
  }
  if (im !== null && end > 2) for (const v of [0.14, 0.5, 0.86]) { g.fillStyle = "#23262a"; g.fillRect(R[0] - 3 * k, mix(R[1], R[2], v) - 5 * k, 7 * k, 10 * k); g.fillStyle = "rgba(240,244,240,.5)"; g.fillRect(R[0] - 3 * k, mix(R[1], R[2], v) - 5 * k, 7 * k, 1.4 * k); }
  g.restore();
  const arm = nearest(at, there.x), hang = hangs(at, arm);
  if (hang === null) return [];
  const cs = Math.cos(tilt), sn = Math.sin(tilt), px = (c - side * mix(0.7, 0.5, Math.sin(yaw))) * size, py = -0.465 * h * size;
  return [passes(hang, { arm, x: x + px * cs - py * sn, y: y + px * sn + py * cs, size: mix(15, 27, out) * Math.min(1, w / (290 * k)), shut: 0.72 + 0.12 * Math.max(0, bang), tremble: 0.3 * Math.max(0, bang), on: { x: x + px, y: y - 0.05 * h, r: 0.32 * w * size } }, grip)];
};
