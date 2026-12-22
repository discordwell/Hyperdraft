// The page the sheets are drawn on (person-sheet.ts): one person's paintings, and the figure the stage makes of them.
import * as THREE from "three";
import { noir } from "@yard/content-noir";
import { light } from "../../shell/src/cinema/scene.tsx";
import "../src/shared/assets/drawings.ts";
import { initAssets } from "../src/shared/assets/resolve.ts";
import type { PoseArt } from "../src/stage/actors.ts";
import { loadPose, paintingFile } from "../src/stage/actors.ts";
import { loadBody } from "../src/stage/body.ts";
import { LIGHTS } from "../src/stage/cinema.ts";
import { loadRelief, Standing } from "../src/stage/standing.ts";

/** One figure to draw: a pose, its moment (seconds since the pose was cut to, and on the idles' clock), a turn and a lean. */
export type Shot = { readonly pose: string; readonly since: number; readonly now?: number; readonly turn?: number; readonly lean?: number; readonly paint?: boolean; readonly flat?: boolean };

const WIDE = 640; // at least: a cell widens to the widest painting
const HIGH = 700;
/** The figure's height at rest on the sheet, as a share of a cell. */
const TALL = 0.86;

await initAssets(noir.content);

async function draw(id: string, rows: readonly (readonly Shot[])[]): Promise<string> {
  const cols = Math.max(...rows.map((r) => r.length));
  const sheet = document.createElement("canvas");
  sheet.height = HIGH * rows.length;
  const arts = new Map<string, PoseArt>();
  for (const pose of new Set(["idle", ...rows.flat().map((s) => s.pose)])) {
    const a = await loadPose(id, pose, 1);
    if (a !== null) arts.set(pose, a);
  }
  const idle = arts.get("idle")!;
  const k = (HIGH * TALL) / (idle.bottom - idle.top);
  const wide = Math.max(WIDE, ...[...arts.values()].map((a) => Math.ceil((a.right - a.left) * k) + 80));
  sheet.width = wide * cols;
  const g = sheet.getContext("2d")!;
  const back = g.createLinearGradient(0, 0, 0, HIGH);
  back.addColorStop(0, "#26323b");
  back.addColorStop(0.78, "#3b4a50");
  back.addColorStop(0.8, "#2a3338");
  back.addColorStop(1, "#1d2428");
  const gl = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(wide * 2, HIGH * 2, false);
  const scene = new THREE.Scene();
  light(scene, LIGHTS);
  const camera = new THREE.OrthographicCamera((-2.5 * wide) / HIGH, (2.5 * wide) / HIGH, 2.5, -2.5, 0.01, 50);
  camera.position.z = 10;
  for (const [r, row] of rows.entries())
    for (const [c, s] of row.entries()) {
      const art = arts.get(s.pose)!;
      const ax = art.placed?.anchor ?? art.feetX;
      const ay = art.placed?.baseline ?? art.bottom;
      // The painting's middle in the cell's, the feet on one line.
      const x = wide / 2 + (ax - (art.left + art.right) / 2) * k;
      const y = HIGH * 0.95;
      g.save();
      g.translate(c * wide, r * HIGH);
      g.fillStyle = back;
      g.fillRect(0, 0, wide, HIGH);
      if (s.paint === true) g.drawImage(art.texture.source.resource as HTMLCanvasElement, x - ax * k, y - ay * k, art.width * k, art.height * k);
      else {
        const file = paintingFile(id, "", s.pose);
        await Promise.all([loadRelief(file), s.flat === true ? null : loadBody(file, { x: ax, y: ay })]);
        const f = new Standing();
        scene.add(f.root);
        const shown = { tint: null, toward: 0, drain: 0, value: 1, alpha: 1, rim: 0, rimColor: new THREE.Color(0), clip: null, lamp: 0, act: 1, side: id === "augie" ? 1 : -1, sway: 0, now: s.now ?? 0, turn: s.turn ?? 0 } as const;
        const stance = { id, file, art, ax, ay, x, y, ground: y, sx: k, sy: k, lean: s.lean ?? 0, turn: 0, body: null };
        // Another painting first, so the pose is one he has just cut to, then its moment.
        f.show({ ...stance, file: "before" }, { ...shown, time: 0 }, 1, 5 / HIGH, wide / 2, HIGH / 2);
        f.show(stance, { ...shown, time: 100 }, 1, 5 / HIGH, wide / 2, HIGH / 2);
        f.show(stance, { ...shown, time: 100 + s.since }, 1, 5 / HIGH, wide / 2, HIGH / 2);
        renderer.render(scene, camera);
        g.drawImage(gl, 0, 0, wide, HIGH);
        f.destroy();
      }
      g.restore();
    }
  renderer.dispose();
  return sheet.toDataURL("image/png");
}

(globalThis as unknown as { draw: typeof draw }).draw = draw;
document.title = "ready";
