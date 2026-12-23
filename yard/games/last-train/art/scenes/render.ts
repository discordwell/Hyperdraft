// The stills of the opening's two scenes, rendered again: change a word in bbq.ts or losertown.ts, run this from yard/,
// look at the picture. They are built in three and drawn in a browser nobody sees, which closes itself.
//
//   node games/last-train/art/scenes/render.ts [bbq|losertown] [--out <folder>]
//
// Without a name it renders both; without a folder they go to art-runs/yard-last-train/scenes. They need the game's
// paintings on disk (Daisy and the Devil are cut from them): `git lfs pull` brings them.

import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { FACES } from "./kit/faces.ts";

const YARD = resolve(import.meta.dirname, "../../../..");
const PAINTINGS = resolve(YARD, "../art-runs/yard-last-train/final/night-line");
const SCENES = ["bbq", "losertown"] as const;

const { values, positionals } = parseArgs({ allowPositionals: true, options: { out: { type: "string" } } });
const wanted = positionals.length === 0 ? SCENES : SCENES.filter((s) => positionals.includes(s));
if (wanted.length < positionals.length || wanted.length === 0) throw new Error(`no such scene: ${positionals.join(" ")}; there are ${SCENES.join(" and ")}`);
const out = resolve(values.out ?? join(YARD, "../art-runs/yard-last-train/scenes"));

const THREE = join(YARD, "packages/shell/node_modules/three");
const PAGE = `<!doctype html><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/examples/":"/three/examples/"}}</script>`;
/** What the page asks for: the scenes as they are written, their types taken off, three, the type and the paintings. */
const server = createServer((req, res) => {
  const path = new URL(req.url ?? "/", "http://x").pathname;
  const send = (type: string, body: string | Buffer): void => void res.writeHead(200, { "content-type": type }).end(body);
  try {
    if (path === "/") return send("text/html", PAGE);
    if (path.startsWith("/three/")) return send("text/javascript", readFileSync(join(THREE, path.slice(7))));
    if (path.startsWith("/face/")) return send("font/woff2", readFileSync(join(YARD, FACES[path.slice(6) as keyof typeof FACES])));
    if (path.startsWith("/art/")) return send("image/webp", readFileSync(join(PAINTINGS, path.slice(5))));
    if (path.startsWith("/scenes/") && path.endsWith(".ts")) return send("text/javascript", stripTypeScriptTypes(readFileSync(join(import.meta.dirname, path.slice(8)), "utf8")));
  } catch (e) {
    console.error(`${path}: ${String(e)}`);
  }
  res.writeHead(404).end();
});
await new Promise<void>((on) => server.listen(0, "127.0.0.1", on));
const address = server.address();
const port = typeof address === "object" && address !== null ? address.port : 0;

const browser = await launch(["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader-webgl"]);
try {
  mkdirSync(out, { recursive: true });
  for (const scene of wanted) {
    const began = performance.now();
    const page = await browser.newPage();
    page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && !m.text().includes("ReadPixels") && console.error(m.text()));
    page.on("pageerror", (e) => console.error(e));
    await page.goto(`http://127.0.0.1:${port}/`);
    const picture = await page.evaluate(
      async ([name, faces]) => {
        for (const face of faces) document.fonts.add(await new FontFace(face, `url(/face/${face})`, { weight: "100 900" }).load());
        const made = (await import(`/scenes/${name}.ts`)) as Record<string, () => Promise<HTMLCanvasElement>>;
        return (await made[name]!()).toDataURL("image/png");
      },
      [scene, Object.keys(FACES)] as const,
    );
    writeFileSync(join(out, `${scene}.png`), Buffer.from(picture.slice(picture.indexOf(",") + 1), "base64"));
    console.log(`${join(out, `${scene}.png`)}  ${((performance.now() - began) / 1000).toFixed(1)} s`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
