// A person of the 3D cast beside their painting: the painting's idle, attack and hit in a row, their body at the same
// three moments below it, the same size, in the fight's own light.
//
//   node packages/client/scripts/cast-sheet.ts big_sal [ragman ...] [--out <dir>]
//   node packages/client/scripts/cast-sheet.ts --serve <dir>     keeps a browser open: `<dir>/<id>.ask` asks for a sheet
//
// It writes <id>.png (the sheet), and beside it:
//   <id>.more.png       the same of any other painting: a blow painted apart, a second attack
//   <id>.shape.png      the outlines laid over each other: red only the painting, blue only the body, drawn without its lining
//   <id>.plain.png      the body without its paintings, in the colours it was modelled in
//   <id>.film.png       the way into each blow and out of it, frame by frame
//   <id>.turn.png       the body from all round (the stage only ever shows its front)
//   <id>.close.<n>.png  a piece of the painting and of the body, large
//   <id>.txt            what went wrong, or how well the outlines match, the triangles and the time to build
// An `.ask` file may name the pieces to see close, one `x,y,w,h` a line in the painting's pixels. The paintings come from
// YARD_ART_OUT, else the finals in art-runs/.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "@playwright/test";
import { build } from "vite";
import type { Moment, Told } from "./cast-sheet-page.ts";

const here = dirname(fileURLToPath(import.meta.url));
const art = process.env["YARD_ART_OUT"] ?? resolve(here, "../../../../art-runs/yard-noir/final/B-frozen-story3");
const cast = resolve(here, "../src/stage/cast");

const args = process.argv.slice(2);
const flag = (name: string): string | null => {
  const i = args.indexOf(name);
  return i < 0 ? null : (args.splice(i, 2)[1] ?? null);
};
const serve = flag("--serve"), out = resolve(serve ?? flag("--out") ?? "cast-sheets");
mkdirSync(out, { recursive: true });

const painting = (id: string, pose: string): string | null => {
  const file = join(art, `char.${id}.${pose}.webp`);
  return existsSync(file) ? `data:image/webp;base64,${readFileSync(file).toString("base64")}` : null;
};

/** The moments of a sheet: idle, the attack as it is raised where the painter painted the blow apart, and the hit. */
function momentsOf(id: string): Moment[] {
  const first = painting(id, "attack") ?? painting(id, "attack1"), blow = painting(id, "contact");
  const all: [string, string | null, number, number][] = [
    ["idle", painting(id, "idle"), 0, 0],
    [painting(id, "attack") === null ? "attack1" : "attack", first, blow === null ? 1 : 0.65, 0],
    ["contact", blow, 1, 0],
    ["attack2", painting(id, "attack2"), 1, 0],
    ["hit", painting(id, "hit"), 0, 1],
  ];
  return all.flatMap(([name, src, attack, hit]) => (src === null ? [] : [{ name, painting: src, attack, hit }]));
}

async function sheet(page: Page, id: string, close: number[][]): Promise<string> {
  const made = await build({
    configFile: false,
    logLevel: "silent",
    root: here,
    plugins: [{ name: "person", resolveId: (n) => (n === "virtual:person" ? join(cast, `${id}.ts`) : null) }],
    build: { write: false, minify: false, lib: { entry: join(here, "cast-sheet-page.ts"), formats: ["iife"], name: "sheet" } },
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const chunk = (Array.isArray(made) ? made : [made]).flatMap((m) => ("output" in m ? m.output : [])).find((o) => o.type === "chunk")!;
  await page.goto("about:blank");
  await page.addScriptTag({ content: chunk.code });
  const moments = momentsOf(id);
  const show = process.env["PAINTING"] !== "no";
  const told = (await page.evaluate(([m, c, s]) => (globalThis as unknown as { tell: (m: unknown, c: unknown, s: unknown) => Promise<Told> }).tell(m, c, s), [moments, close, show] as const)) as Told;
  const write = (name: string, url: string): void => writeFileSync(join(out, name), Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
  write(`${id}.png`, told.sheet);
  if (told.more !== null) write(`${id}.more.png`, told.more);
  write(`${id}.shape.png`, told.shape);
  write(`${id}.plain.png`, told.plain);
  write(`${id}.film.png`, told.film);
  write(`${id}.turn.png`, told.turned);
  told.close.forEach((c, i) => write(`${id}.close.${i + 1}.png`, c));
  return `outlines that match: ${told.match.join(", ")}\ntriangles: ${told.triangles}\nbuilt in ${told.ms} ms\n`;
}

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") errors.push(m.text().slice(0, 1500));
});
async function answer(id: string, close: number[][]): Promise<void> {
  errors.length = 0;
  const said = await sheet(page, id, close).catch((e: unknown) => `FAILED: ${String(e instanceof Error ? e.message : e).slice(0, 2500)}\n`);
  writeFileSync(join(out, `${id}.txt`), said + errors.map((e) => `page: ${e}\n`).join(""));
  console.log(id, said.trim().replaceAll("\n", "; "), errors.length === 0 ? "" : errors[0]);
}
if (serve === null) {
  for (const id of args) await answer(id, []);
  await browser.close();
} else for (;;) {
  for (const f of readdirSync(out).filter((n) => n.endsWith(".ask"))) {
    const close = readFileSync(join(out, f), "utf8").split("\n").map((l) => l.split(",").map(Number)).filter((b) => b.length === 4 && b.every(Number.isFinite));
    rmSync(join(out, f));
    await answer(f.slice(0, -4), close);
  }
  await new Promise((r) => setTimeout(r, 300));
}
