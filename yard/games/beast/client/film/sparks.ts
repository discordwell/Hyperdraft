// The sparks of a torn cable in a film's picture (shots.ts `sparks`), on a canvas of their own over it: each burst is thrown
// from its place in the painting, wherever the camera has it by now, falls, and is out before it lies there.

import type { Size } from "../../../../packages/shell/src/game.ts";
import type { Eye, Shot } from "./shots.ts";
import { PAINTED, shownBy } from "./shots.ts";

const LIVES = 900, EACH = 26, ASPECT = PAINTED.w / PAINTED.h;
/** The same numbers for the same spark every time. */
const rolled = (n: number): number => {
  const x = Math.sin(n * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export class SparksOn {
  private readonly shot: Shot;
  constructor(shot: Shot) {
    this.shot = shot;
  }

  draw(canvas: HTMLCanvasElement, size: Size, ms: number, eye: Eye): void {
    const s = this.shot.sparks;
    const now = s === undefined ? [] : s.when.map((w) => ({ w, age: (ms - w) % s.every, round: Math.floor((ms - w) / s.every) })).filter((x) => ms >= x.w && x.age < LIVES);
    // Out of sight and not wiped clean: a canvas cleared once and then left alone may show the frame before that again
    // (seen in Chromium, 2026-12-25: a burst stood still over every second page to the end of the run).
    canvas.style.visibility = now.length === 0 ? "hidden" : "visible";
    if (s === undefined || now.length === 0) return;
    const g = canvas.getContext("2d");
    if (g === null) return;
    if (canvas.width !== size.w || canvas.height !== size.h) Object.assign(canvas, { width: size.w, height: size.h });
    g.clearRect(0, 0, size.w, size.h);
    const view = shownBy(eye, size), { runsTo } = this.shot, [across, down, on] = eye.gone;
    // Where a point of the painting stands in the frame from there (film.ts `into`, the other way round).
    const seen = (x: number, y: number) => {
      const k = 1 / (1 - on / s.away), [dx, dy] = [(x - runsTo[0]) * ASPECT, y - runsTo[1]];
      return { x: ((runsTo[0] + ((dx - across / s.away) * k) / ASPECT - view.x) / view.w) * size.w, y: ((runsTo[1] + (dy - down / s.away) * k - view.y) / view.h) * size.h };
    };
    const unit = size.h / view.h;
    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";
    for (const { w, age, round } of now) {
      const o = seen(...s.at), t = age / 1000, seed = w + round * 31;
      if (age < 130) {
        const r = unit * 0.09 * (1 - age / 260), glow = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, r);
        glow.addColorStop(0, "rgba(215,235,255,.95)");
        glow.addColorStop(0.25, "rgba(150,195,255,.45)");
        glow.addColorStop(1, "rgba(90,140,255,0)");
        g.fillStyle = glow;
        g.fillRect(o.x - r, o.y - r, 2 * r, 2 * r);
      }
      for (let i = 0; i < EACH; i++) {
        const lives = 0.25 + 0.65 * rolled(seed + i), left = 1 - t / lives;
        if (left <= 0) continue;
        const turn = Math.PI * (0.05 + 0.9 * rolled(seed + i * 3.1)), fast = 0.12 + 0.5 * rolled(seed + i * 7.7) ** 2;
        const at = (q: number) => ({ x: o.x + unit * Math.cos(turn) * fast * q, y: o.y + unit * (Math.sin(turn) * fast * 0.35 * q + 0.62 * q * q) });
        const [a, b] = [at(Math.max(0, t - 0.028)), at(t)];
        g.strokeStyle = `rgba(255, ${Math.round(170 + 70 * left)}, ${Math.round(90 + 130 * left)}, ${Math.min(1, left * 1.6)})`;
        g.lineWidth = unit * 0.0022 * (0.6 + left);
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
    }
  }
}
