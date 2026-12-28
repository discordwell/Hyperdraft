// The opening's first two scenes as they were until 2026-12-27; its pictures come from art/opening/make.py since. Kept, for
// the scenes can still be rendered: change a word in bbq.ts or losertown.ts, run this from yard/, look at the picture. They are built in three and drawn in a browser nobody sees, which closes itself.
//
//   node games/last-train/art/scenes/render.ts [bbq|losertown] [--out <folder>] [--moves]
//
// Without a name it renders both; without a folder they go to art-runs/yard-last-train/scenes. `--moves` renders the
// small stills of what moves in a picture as well (bbq.ts `MOVES`: Daisy chews). They need the game's paintings on disk
// (Daisy and the Devil are cut from them): `git lfs pull` brings them.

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
type Moves = { readonly name: string; readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly frames: readonly number[] };

const { values, positionals } = parseArgs({ allowPositionals: true, options: { out: { type: "string" }, moves: { type: "boolean", default: false } } });
const wanted = positionals.length === 0 ? SCENES : SCENES.filter((s) => positionals.includes(s));
if (wanted.length < positionals.length || wanted.length === 0) throw new Error(`no such scene: ${positionals.join(" ")}; there are ${SCENES.join(" and ")}`);
const out = resolve(values.out ?? join(YARD, "../art-runs/yard-last-train/scenes"));

const THREE = join(YARD, "packages/shell/node_modules/three");
const PAGE = `<!doctype html><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/examples/":"/three/examples/"}}</script>`;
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
    const drawn = await page.evaluate(
      async ([name, faces, moving]) => {
        for (const face of faces) document.fonts.add(await new FontFace(face, `url(/face/${face})`, { weight: "100 900" }).load());
        const made = (await import(`/scenes/${name}.ts`)) as Record<string, unknown>;
        const draw = made[name] as (move?: number) => Promise<HTMLCanvasElement>;
        const pictures: { readonly name: string; readonly url: string }[] = [{ name, url: (await draw()).toDataURL("image/png") }];
        const moves = made["MOVES"] as Moves | undefined;
        if (!moving || moves === undefined) return pictures;
        for (const [i, frame] of moves.frames.entries()) {
          const whole = await draw(frame);
          const part = document.createElement("canvas");
          const [x, y] = [Math.round(moves.at.x * whole.width), Math.round(moves.at.y * whole.height)];
          [part.width, part.height] = [Math.round(moves.at.w * whole.width), Math.round(moves.at.h * whole.height)];
          part.getContext("2d")!.drawImage(whole, -x, -y);
          pictures.push({ name: `${name}-${moves.name}-${i + 1}`, url: part.toDataURL("image/png") });
        }
        return pictures;
      },
      [scene, Object.keys(FACES), values.moves] as const,
    );
    for (const p of drawn) {
      writeFileSync(join(out, `${p.name}.png`), Buffer.from(p.url.slice(p.url.indexOf(",") + 1), "base64"));
      console.log(join(out, `${p.name}.png`));
    }
    console.log(`${scene}: ${((performance.now() - began) / 1000).toFixed(1)} s`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
