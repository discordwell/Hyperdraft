// A face, drawn with the pen and laid on the head from in front: brows, lids, a nose and a mouth in the hand the game's
// painted faces are in (small eyes under a heavy lid, one shade beside the nose, few lines). Centimetres of the head,
// y up from the joint of the neck; the face's right is the picture's left.

import type * as THREE from "three";
import { drawing } from "./boards.ts";
import type { Spot } from "./cutout.ts";
import { paint, round } from "./cutout.ts";

export type Face = {
  /** How far the eyes are open, 0 shut to 1, or shut for joy. */
  readonly eyes: number | "joy";
  /** Where they look, -1 to 1: to the picture's right, and up. */
  readonly look?: Spot;
  /** How high each brow is, the picture's left and right one, -1 to 1; and how they lean: worried (-1) to cross (1). */
  readonly brows: readonly [left: number, right: number, lean: number];
  readonly mouth: "smug" | "grin" | "full" | "talks" | "down" | "flat";
  /** Shares of the usual: how long the head is, how broad the jaw, how large the nose. */
  readonly long?: number;
  readonly jaw?: number;
  readonly nose?: number;
  readonly lips?: string;
  readonly beard?: string;
  readonly glasses?: boolean;
  /** Lines under the eyes and beside the mouth. */
  readonly worn?: boolean;
};

/** What of the head the drawing covers, cm: from the left, from below, across, up. */
export const FACE = { x: -14, y: -5, w: 28, h: 34 } as const;
const INK = "#321a3a";

/** A colour turned towards the night's violet, for its shade (`by` below 0: towards the light). */
export function toned(hex: string, by: number): string {
  const to = by < 0 ? [255, 238, 222] : [74, 44, 96];
  const k = Math.abs(by);
  return `#${[0, 1, 2].map((i) => Math.round(Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * (1 - k) + to[i]! * k).toString(16).padStart(2, "0")).join("")}`;
}

export function face(f: Face, skin: string, hair: string): THREE.Texture {
  return drawing(FACE.w, FACE.h, (pen) => {
    pen.translate(-FACE.x, FACE.y + FACE.h);
    pen.scale(1, -1);
    pen.fillStyle = skin;
    pen.fillRect(FACE.x, FACE.y, FACE.w, FACE.h);
    const [dark, darker, light, blush] = [toned(skin, 0.2), toned(skin, 0.36), toned(skin, -0.3), "#d9708a"];
    const soft = (x: number, y: number, rx: number, ry: number, color: string, much: number): void => {
      pen.save();
      pen.translate(x, y);
      pen.scale(rx, ry);
      const g = pen.createRadialGradient(0, 0, 0.35, 0, 0, 1);
      g.addColorStop(0, `${color}${Math.round(much * 255).toString(16).padStart(2, "0")}`);
      g.addColorStop(1, `${color}00`);
      pen.fillStyle = g;
      pen.fillRect(-1, -1, 2, 2);
      pen.restore();
    };
    const line = (at: readonly Spot[], wide: number, color = INK): void => paint(pen, [{ at, line: wide, open: true }], color);
    const shape = (at: readonly Spot[], fill: string, wide?: number): void => paint(pen, [wide === undefined ? { at, fill } : { at, fill, line: wide }], INK);
    const nose = f.nose ?? 1;
    const smiling = f.mouth === "grin" || f.mouth === "smug";

    for (const s of [-1, 1]) soft(s * 5.4, 8.2, 3.2, 2.6, blush, 0.3);
    // The sockets, and the plane beside the nose that the light does not reach.
    for (const s of [-1, 1]) shape([[s * 1.2, 13.6], [s * 2.4, 15.4], [s * 5, 15.6], [s * 6.4, 14], [s * 5.2, 12.6], [s * 2.6, 12.2]], dark);
    shape([[0.5, 14.6], [1.3, 13.4], [1.5, 10.6], [2.3 * nose, 8.6], [1.4 * nose, 7.6], [0.4, 9.4]], dark);
    shape([[-1.7 * nose, 7.6], [0, 7], [1.9 * nose, 7.6], [1, 6.2], [-0.8, 6.2]], dark);

    const [lx, ly] = f.look ?? [0, 0];
    for (const [i, s] of [-1, 1].entries()) {
      const x = s * 3.7;
      const y = 13;
      if (f.eyes === "joy") {
        shape([[x - 2, y - 0.5], [x - 1, y + 0.8], [x + 1, y + 0.8], [x + 2, y - 0.5], [x, y + 0.2]], dark);
        line([[x - 1.9, y - 0.5], [x - 0.9, y + 0.65], [x + 0.6, y + 0.75], [x + 1.9, y - 0.5]], 0.62);
        line([[x - s * 0.4 + 1.6 * s, y - 1.2], [x + 2.6 * s, y - 0.6]], 0.26, darker);
      } else {
        const open = 0.55 + 1.35 * f.eyes;
        const lid = y - 0.75 + open;
        const almond: readonly Spot[] = [[x - 1.75, y - 0.1], [x - 0.8, lid], [x + 0.8, lid], [x + 1.75, y - 0.1], [x + 0.8, y - 0.85], [x - 0.8, y - 0.85]];
        shape(almond, "#f1e8e2");
        pen.save();
        round(pen, almond);
        pen.clip();
        pen.fillStyle = INK;
        pen.beginPath();
        pen.ellipse(x + lx * 0.85, y - 0.05 + ly * 0.5, 0.78, 0.92, 0, 0, 7);
        pen.fill();
        pen.restore();
        // The lid over it, heavier outwards, and the fold of it.
        shape([[x - 1.9, y], [x - 0.8, lid], [x + 0.8, lid], [x + 1.9, y], [x + 1.2, y + 1.55], [x - 1.2, y + 1.55]], toned(skin, 0.1));
        line([[x - 1.95, y - 0.15], [x - 0.8, lid + 0.05], [x + 0.8, lid + 0.05], [x + 1.95, y - 0.1], [x + (s > 0 ? 2.4 : 1.95), y + (s > 0 ? 0.2 : -0.1)]], 0.52);
        line([[x - 1.4, y + 1.3], [x, y + 1.7], [x + 1.5, y + 1.25]], 0.24);
        line([[x - 1, y - 0.95], [x + 1.1, y - 0.95]], 0.2, darker);
        if (f.worn === true) (line([[x - 1.6, y - 1.7], [x - 0.2, y - 2.3], [x + 1.4, y - 1.8]], 0.26, darker), soft(x, y - 1.6, 2, 1, "#6a4a78", 0.3));
      }
      const h = 16.7 + f.brows[i as 0 | 1] * 1.3;
      const lean = f.brows[2] * 0.95;
      shape([[x - s * 2.2, h - lean - 0.1], [x, h + 0.75], [x + s * 2.6, h + lean * 0.7 - 0.3], [x + s * 0.4, h - 0.1], [x - s * 2, h - lean - 1.05]], hair);
      if (f.brows[i as 0 | 1] > 0.5) line([[x - 1.6, h + 1.9], [x + 0.2, h + 2.4], [x + 1.8, h + 1.8]], 0.2, darker);
    }

    line([[1.1, 11.6], [1.3, 10], [2.1 * nose, 8.7], [1.7 * nose, 7.6], [0.9 * nose, 7.7]], 0.32);
    line([[-1.8 * nose, 8.5], [-2 * nose, 7.9], [-1.4 * nose, 7.6]], 0.28);
    soft(-0.3, 9, 0.9, 1.1, light, 0.7);

    const m = 4.4;
    if (f.beard !== undefined) shape([[-7.4, 8], [-5, 6.2], [-2.6, 6.6], [0, 6.3], [2.6, 6.6], [5, 6.2], [7.4, 8], [7, 2], [3.6, -2.6], [0, -3.6], [-3.6, -2.6], [-7, 2]], f.beard);
    if (f.mouth === "grin") {
      shape([[-3.9, m + 1.5], [-2, m + 0.8], [0, m + 0.6], [2, m + 0.8], [3.9, m + 1.5], [2.7, m - 0.9], [0, m - 1.7], [-2.7, m - 0.9]], "#f6f0ea", 0.42);
      line([[-3.2, m + 0.2], [0, m - 0.6], [3.2, m + 0.2]], 0.16, "#b9a6b8");
    } else if (f.mouth === "smug") {
      if (f.lips !== undefined) shape([[-2.4, m], [-0.8, m + 0.75], [0, m + 0.5], [0.8, m + 0.8], [2.8, m + 0.6], [1.2, m - 0.7], [-0.8, m - 0.75]], f.lips);
      line([[-2.6, m + 0.2], [-1.2, m - 0.2], [1, m - 0.1], [2.6, m + 0.55], [3.2, m + 1.15]], 0.42);
    } else if (f.mouth === "full") {
      line([[-2, m + 0.1], [-0.8, m + 0.45], [0.4, m + 0.1], [1.6, m + 0.35]], 0.42);
      line([[3.1, m + 2.6], [4.6, m + 1.6], [4.9, m - 0.2], [4, m - 1.6]], 0.3);
      soft(3.8, m + 0.8, 2.4, 2.4, light, 0.5);
    } else if (f.mouth === "talks") {
      shape([[-1.9, m + 0.7], [0, m + 1.2], [2.1, m + 0.9], [1.7, m - 1.1], [0, m - 1.8], [-1.6, m - 1.1]], "#5a2440", 0.38);
      shape([[-1.5, m + 0.7], [0, m + 0.95], [1.6, m + 0.75], [1.3, m + 0.15], [-1.2, m + 0.1]], "#f6f0ea");
    } else if (f.mouth === "flat") line([[-2.3, m], [0, m + 0.15], [2.3, m]], 0.4);
    else line([[-2.7, m - 0.8], [-1.3, m + 0.2], [0.2, m + 0.4], [1.6, m + 0.1], [2.8, m - 0.9]], 0.42);
    if (f.beard === undefined && f.mouth !== "grin") line([[-1.2, m - 2.1], [0.2, m - 2.4], [1.5, m - 2]], 0.24, darker);
    if (smiling || f.worn === true) for (const s of [-1, 1]) line([[s * 2.9 * nose ** 0.5, 7.6], [s * 4.3, 6.2], [s * 4.6, m + (smiling ? 0.6 : -0.6)]], 0.26, darker);
  }, 26);
}
