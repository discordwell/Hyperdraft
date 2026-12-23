// The page the sheets are drawn on (person-sheet.ts): one person's paintings, and the body the stage makes of them.
import { Texture } from "pixi.js";
import * as THREE from "three";
import { noir } from "@yard/content-noir";
import { light } from "../../shell/src/cinema/scene.tsx";
import "../src/shared/assets/drawings.ts";
import type { PoseArt } from "../src/stage/actors.ts";
import { paintingFile } from "../src/stage/actors.ts";
import { raster } from "../src/stage/raster.ts";
import { artManifest, initAssets } from "../src/shared/assets/resolve.ts";
import { copySize, shapeOf } from "../src/stage/shape.ts";
import { ahead } from "../src/shared/assets/ahead.ts";
import { loadBody } from "../src/stage/body.ts";
import { LIGHTS } from "../src/stage/cinema.ts";
import { Standing } from "../src/stage/standing.ts";

/**
 * One figure to draw: a pose, and its moment (seconds since the pose was cut to, and on the idles' clock), a turn and a
 * lean. `was` is the pose he had before, and `left` how much of the way back from it is left; `stride` where he is in a walk
 * of four. `paint`: the painting itself. `does`: what he does by the joints of his rest, having no painting of it (body.ts
 * `Act`); `did`, what he did before; `winds`, the blow he winds up for and how far into that he is.
 */
export type Shot = { readonly pose: string; readonly since: number; readonly now?: number; readonly turn?: number; readonly lean?: number; readonly was?: string; readonly left?: number; readonly stride?: number; readonly paint?: boolean; readonly does?: string; readonly did?: string; readonly winds?: { readonly pose: string; readonly at: number } };

/** How large a sheet's cells are, in pixels: how high, and at least how wide (a cell widens to the widest painting). */
export type Cells = { readonly high: number; readonly wide: number };

/** The figure's height at rest on the sheet, as a share of a cell. */
const TALL = 0.86;

await initAssets(noir.content);
// No scene stands here for a body to wait for.
ahead.want([], []);

/** A painting no fight draws yet (Dunne's blows, someone newly painted), straight from the paintings' folder. */
async function unmet(file: string, id: string): Promise<PoseArt | null> {
  const c = await raster(`/@fs${(globalThis as unknown as { __PAINTINGS__: string }).__PAINTINGS__}/${file}.webp`).catch(() => null);
  if (c === null) return null;
  const { cw, ch } = copySize(c.width, c.height);
  const small = document.createElement("canvas");
  Object.assign(small, { width: cw, height: ch });
  const g = small.getContext("2d")!;
  g.drawImage(c, 0, 0, cw, ch);
  const a = g.getImageData(0, 0, cw, ch).data;
  const shape = shapeOf((i) => a[i * 4 + 3]!, c.width, c.height);
  const entry = artManifest()?.characters[id];
  const placed = entry !== undefined && entry.canvas[0] === c.width && entry.canvas[1] === c.height ? entry : null;
  return shape === null ? null : { ...shape, mask: null, texture: Texture.from(c), placed, poseScale: 1, status: "real" };
}

async function draw(id: string, rows: readonly (readonly Shot[])[], { high, wide: least }: Cells): Promise<string> {
  const person = id.startsWith("person.");
  const cols = Math.max(...rows.map((r) => r.length));
  const sheet = document.createElement("canvas");
  sheet.height = high * rows.length;
  const arts = new Map<string, PoseArt & { readonly file: string }>();
  for (const pose of new Set(["idle", ...rows.flat().flatMap((s) => [s.pose, s.was ?? "idle"])])) {
    // Some poses are painted under another name (Ashworth's first blow).
    for (const file of person ? [id] : [`char.${id}.${pose}`, paintingFile(id, "", pose)]) {
      const a = arts.has(pose) ? null : await unmet(file, id);
      if (a !== null) arts.set(pose, { ...a, file });
    }
  }
  const idle = arts.get("idle")!;
  const k = (high * TALL) / Math.max(...[...arts.values()].map((a) => Math.min(1.25 * (idle.bottom - idle.top), a.bottom - a.top)));
  // In a change of pose both poses stand on the same spot, so its cells are as wide as the two of them reach about it.
  const reach = (a: PoseArt): readonly [number, number] => { const x = a.placed?.anchor ?? a.feetX; return [(x - a.left) * k, (a.right - x) * k]; };
  const changes = rows.flat().some((s) => s.was !== undefined || s.does !== undefined);
  // Who strikes by his joints reaches out of his painting by an arm and what it holds.
  const strikes = rows.flat().some((s) => s.winds !== undefined) ? 0.62 * (idle.bottom - idle.top) * k : 0;
  const before = Math.max(strikes, ...[...arts.values()].map((a) => reach(a)[0]));
  // One who goes over by his joints lies as long as he is tall.
  const falls = rows.flat().some((s) => s.does !== undefined) ? 0.72 * (idle.bottom - idle.top) * k : 0;
  const after = Math.max(falls, ...[...arts.values()].map((a) => reach(a)[1]));
  const wide = Math.ceil(Math.max(least, changes ? before + after + 30 : 0, ...[...arts.values()].map((a) => (a.right - a.left) * k + 40)));
  sheet.width = wide * cols;
  const g = sheet.getContext("2d")!;
  const back = g.createLinearGradient(0, 0, 0, high);
  back.addColorStop(0, "#26323b");
  back.addColorStop(0.78, "#3b4a50");
  back.addColorStop(0.8, "#2a3338");
  back.addColorStop(1, "#1d2428");
  const gl = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(wide * 2, high * 2, false);
  const scene = new THREE.Scene();
  light(scene, LIGHTS);
  const camera = new THREE.OrthographicCamera((-2.5 * wide) / high, (2.5 * wide) / high, 2.5, -2.5, 0.01, 50);
  camera.position.z = 10;
  for (const [r, row] of rows.entries())
    for (const [c, s] of row.entries()) {
      const y = high * 0.95;
      const stands = (pose: string) => {
        const art = arts.get(pose)!;
        const ax = art.placed?.anchor ?? art.feetX;
        const ay = art.placed?.baseline ?? art.bottom;
        return { art, ax, ay, file: art.file };
      };
      const one = stands(s.pose);
      // The painting's middle in the cell's, the feet on one line; in a change both poses stand on the same spot.
      const x = !changes ? wide / 2 + (one.ax - (one.art.left + one.art.right) / 2) * k : (wide - before - after) / 2 + before;
      g.save();
      g.beginPath();
      g.rect(c * wide, r * high, wide, high);
      g.clip();
      g.translate(c * wide, r * high);
      g.fillStyle = back;
      g.fillRect(0, 0, wide, high);
      if (s.paint === true) g.drawImage(one.art.texture.source.resource as HTMLCanvasElement, x - one.ax * k, y - one.ay * k, one.art.width * k, one.art.height * k);
      else {
        const was = stands(s.was ?? s.pose);
        for (const p of [was, one]) if ((await loadBody(p.file, { x: p.ax, y: p.ay })) === null) throw new Error(`${p.file} has no body: bake it first`);
        const f = new Standing();
        scene.add(f.root);
        const shown = { tint: null, toward: 0, drain: 0, value: 1, alpha: 1, rim: 0, rimColor: new THREE.Color(0), clip: null, lamp: 0, act: 1, side: id === "augie" ? 1 : -1, sway: 0, now: s.now ?? 0, turn: s.turn ?? 0 } as const;
        const stance = (p: typeof one) => ({ id, ...p, x, y, ground: y, sx: k, sy: k, lean: s.lean ?? 0, turn: 0, body: null, from: s.left === undefined ? null : { left: s.left }, stride: s.stride === undefined ? null : { at: s.stride, of: 4 }, winds: s.winds ?? null });
        const show = (p: typeof one, time: number, does = "") => f.show({ ...stance(p), does }, { ...shown, time }, 1, 5 / high, wide / 2, high / 2);
        show(was, 0, s.did);
        show(one, 100, s.does);
        show(one, 100 + s.since, s.does);
        renderer.render(scene, camera);
        g.drawImage(gl, 0, 0, wide, high);
        f.destroy();
      }
      g.restore();
    }
  renderer.dispose();
  return sheet.toDataURL("image/png");
}

(globalThis as unknown as { draw: typeof draw }).draw = draw;
document.title = "ready";
