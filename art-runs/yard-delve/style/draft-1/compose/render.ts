// Renders the treatment's scenes at a composed screen's own size, with the built route's own renderer (look.ts
// renderScene): a fight's ground and the place behind it, the run's layer, the home, the course's blocks. The scenes
// are the built folder's; only the size, the pixels a voxel and where the origin lands change.
//
//   node render.ts JOBS.json      JOBS: [{ "scene", "out", "size": [w, h], "px", "origin": [x, y] }]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
const T = join(import.meta.dirname, "../../../../../yard/tools/art/built");
const { readLook, readScene, renderScene } = await import(join(T, "look.ts"));
const { loadModel } = await import(join(T, "model.ts"));
const { encodePng } = await import(join(T, "png.ts"));

type Job = { scene: string; out: string; size: [number, number]; px: number; origin: [number, number] };
const jobs = JSON.parse(readFileSync(process.argv[2]!, "utf8")) as Job[];
for (const j of jobs) {
  const t0 = Date.now();
  const spec = readScene(j.scene);
  const dir = join(dirname(j.scene), "..");
  const look = readLook(dir);
  const pal = readFileSync(join(dir, "palette.vox"), "utf8");
  const models = new Map();
  const load = (f: string) => {
    if (!models.has(f)) models.set(f, loadModel(f, () => pal));
    return models.get(f);
  };
  const k = j.px / spec.camera.px;
  const s = {
    ...spec,
    size: j.size,
    camera: { ...spec.camera, px: j.px },
    origin: j.origin,
    keyline: { outer: spec.keyline.outer === null ? null : spec.keyline.outer * k, inner: spec.keyline.inner === null ? null : spec.keyline.inner * k, crease: spec.keyline.crease },
  };
  writeFileSync(j.out, encodePng(renderScene(s, look, load)));
  console.log(`${j.out.split("/").pop()} ${j.size.join("x")} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
