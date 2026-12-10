// A quick look at one figure in every pose, side by side, in the treatment's look: for modelling, not a final.
//   node preview.ts <built folder> <figure id> <out.png> [px] [left]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const T = join(import.meta.dirname, "../../../../../yard/tools/art/built");
const { readLook } = await import(join(T, "look.ts"));
const { loadModel, posesOf } = await import(join(T, "model.ts"));
const { render } = await import(join(T, "render.ts"));
const { figureScene, figureFrame } = await import(join(T, "build.ts"));
const { blank, encodePng } = await import(join(T, "png.ts"));
const [dir, id, out, pxArg, side] = process.argv.slice(2) as [string, string, string, string?, string?];
const look = readLook(dir);
const pal = readFileSync(join(dir, "palette.vox"), "utf8");
const m = loadModel(join(dir, "figures", `${id}.vox`), () => pal);
const poses = posesOf(m);
const px = Number(pxArg ?? 12);
const facing = side === "left" ? "left" : "right";
const scenes = poses.map((p: string) => figureScene(m, p, look, px, facing));
const frame = figureFrame(scenes);
const imgs = scenes.map((s: unknown) => render(s, frame));
const W = frame.w * imgs.length;
const sheet = blank(W, frame.h, [128, 132, 150, 255]);
imgs.forEach((im: { w: number; h: number; px: Uint8ClampedArray }, i: number) => {
  for (let y = 0; y < im.h; y++)
    for (let x = 0; x < im.w; x++) {
      const s = (y * im.w + x) * 4;
      const a = im.px[s + 3]! / 255;
      const d = (y * W + x + i * frame.w) * 4;
      for (let c = 0; c < 3; c++) sheet.px[d + c] = im.px[s + c]! * a + sheet.px[d + c]! * (1 - a);
    }
});
writeFileSync(out, encodePng(sheet));
console.log(poses.join(" "), frame.w, frame.h);
