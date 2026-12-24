/** Who hides whom: the figures drawn as squares into a small picture, each cell with its depth, by the scene's own models, poses and camera. For tests: no WebGL. */
import { PLATE, shellOf } from './crowd';
import { poseOf } from './folk.js';
import type { Places } from './places';
import type { Actor } from './view';
import { U, mat } from './vox.js';

export interface Seen { /** How much of it nobody stands before, 0 to 1; and of its upper half, by which one knows it. */ free: number; head: number; /** Its middle and its edges on the page. */ x: number; y: number; left: number; right: number; top: number; bottom: number }

/** What is seen of everybody who stands there. `fine`: page pixels to one of the picture. */
export function seenOf(actors: readonly Actor[], places: Places, fine = 2): Map<string, Seen> {
  const w = Math.ceil(places.w / fine), h = Math.ceil(places.h / fine), whose = new Int16Array(w * h).fill(-1), depth = new Float32Array(w * h).fill(Infinity), { cam } = places;
  const own = actors.map((a, i) => {
    const mine = new Set<number>(), cell = Math.max(1, Math.round((cam.scaleAt(a.at) * a.size) / U / fine + 0.35)), half = (cell - 1) / 2;
    for (const { vox, M } of a.fig.items([a.at[0], a.at[1] + a.up, a.at[2]], a.yaw, poseOf(a.fig, a.how, 0), { size: a.size, squash: a.squash })) {
      const shell = shellOf(vox!), all = mat.mul(M, mat.scale(1 / U, 1 / U, 1 / U));
      for (let k = 0; k < shell.length; k += 3) {
        const p = mat.apply(all, [shell[k], shell[k + 1], shell[k + 2]]), [px, py] = cam.project(p), far = Math.hypot(p[0] - cam.eye[0], p[1] - cam.eye[1], p[2] - cam.eye[2]);
        const x0 = Math.round(px / fine - half), y0 = Math.round(py / fine - half);
        for (let y = Math.max(0, y0); y < Math.min(h, y0 + cell); y++) for (let x = Math.max(0, x0); x < Math.min(w, x0 + cell); x++) {
          const at = y * w + x;
          mine.add(at);
          if (far < depth[at]) { depth[at] = far; whose[at] = i; }
        }
      }
    }
    return mine;
  });
  if (places.phone) actors.forEach((a, i) => { // their numbers lie over whoever stands there, their own legs too
    const [x0, y0] = cam.project(a.at);
    for (let y = Math.max(0, Math.round((y0 + PLATE.top) / fine)); y < Math.min(h, (y0 + PLATE.top + PLATE.height) / fine); y++) for (let x = Math.max(0, Math.round((x0 + PLATE.left) / fine)); x < Math.min(w, (x0 + PLATE.left + PLATE.width) / fine); x++) if (whose[y * w + x] !== i) whose[y * w + x] = -2;
  });
  return new Map(actors.map((a, i) => {
    const xs = [...own[i]].map((at) => at % w), ys = [...own[i]].map((at) => Math.floor(at / w));
    const [left, right, top, bottom] = [xs.reduce((m, v) => Math.min(m, v), w), xs.reduce((m, v) => Math.max(m, v), 0), ys.reduce((m, v) => Math.min(m, v), h), ys.reduce((m, v) => Math.max(m, v), 0)];
    let [n, free, upper, clear] = [0, 0, 0, 0];
    for (const at of own[i]) {
      const mine = whose[at] === i, up = Math.floor(at / w) < (top + bottom) / 2;
      n++; if (mine) free++; if (up) { upper++; if (mine) clear++; }
    }
    return [a.id, { free: free / Math.max(1, n), head: clear / Math.max(1, upper), x: cam.project(a.at)[0], y: cam.project(a.at)[1], left: left * fine, right: (right + 1) * fine, top: top * fine, bottom: (bottom + 1) * fine }];
  }));
}
