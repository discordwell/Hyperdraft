import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "../../packages/shell/node_modules/@playwright/test/index.mjs";
import { game } from "./content/index.ts";
import { poses, sheet } from "./client/sprites.ts";

const destination = process.argv[2];
if (!destination) throw new Error("Supply an output directory for the transparent sheets");
await mkdir(destination, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const manifest = {};
  for (const key of ["hero", ...Object.keys(game.content.enemies).map(id => `enemy/${id}`)]) {
    const columns = poses(key);
    const file = `${key.split("/").at(-1)}.png`;
    const { png, issues } = await page.evaluate(async ({ source, frames }) => {
      async function render(svg) {
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.width * 2;
        canvas.height = image.height * 2;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return context;
      }
      const row = await render(source);
      const size = row.canvas.height;
      const issues = [];
      for (const [index, frame] of frames.entries()) {
        const crop = (await render(frame)).getImageData(0, 0, size, size).data;
        const original = row.getImageData(index * size, 0, size, size).data;
        let edge = 0, visible = 0, different = 0;
        for (let pixel = 0; pixel < size * size; pixel++) {
          const alpha = pixel * 4 + 3;
          if (Math.abs(crop[alpha] - original[alpha]) > 12) different++;
          if (crop[alpha] < 20) continue;
          visible++;
          if (pixel < size || pixel >= size * (size - 1) || pixel % size === 0 || pixel % size === size - 1) edge++;
        }
        if (edge || visible < size * size / 12 || different > size) issues.push({ index, edge, visible, different });
      }
      return { png: row.canvas.toDataURL().split(",")[1], issues };
    }, { source: sheet(key), frames: columns.map(pose => sheet(key, pose)) });
    if (issues.length) {
      console.error(key, issues);
      process.exitCode = 1;
    }
    await writeFile(join(destination, file), Buffer.from(png, "base64"));
    manifest[key] = { file, cell: 512, columns };
  }
  await writeFile(join(destination, "sprites.json"), JSON.stringify(manifest, null, 2) + "\n");
} finally {
  await browser.close();
}
