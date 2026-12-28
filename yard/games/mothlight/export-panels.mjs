// Draws the pictures a run opens on (client/skin/stills.ts) to client/pictures/ and the cover to cover.webp, with Pip alone
// for the pages, what the wiki shows (the acts' seas, the places in the dark water) and what stands in for a cove and a shop until they are built (`cove-1`, `cove-1-wide`, `shop-1`); and everyone who stands in a painting of the road (client/skin/figures.ts) to client/pictures/cast/, with
// what each is made of in cast.json. Every lantern and find goes to client/pictures/find/ (client/skin/portraits.ts). Names draw no more than those: `finds`
// is all of these and `find/coat` one of them, `cast` is all of the road's, `cast/names` one picture's.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "../../packages/shell/node_modules/@playwright/test/index.mjs";
import { build } from "../../packages/shell/node_modules/vite/dist/node/index.js";

const here = import.meta.dirname, asked = process.argv.slice(2), wanted = (id) => asked.length === 0 || asked.includes(id);
const [{ output }] = [await build({
  configFile: false, logLevel: "error", root: join(here, "../../packages/shell"),
  resolve: { dedupe: ["react", "react-dom", "three"] }, define: { "process.env.NODE_ENV": '"production"' },
  build: { write: false, minify: false, lib: { entry: join(here, "client/skin/stills.ts"), formats: ["iife"], name: "Stills" } },
})].flat();
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const save = (file, url) => writeFile(file, Buffer.from(url.split(",")[1], "base64"));
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on("pageerror", (error) => { throw error; });
  await page.addScriptTag({ content: output.find((o) => o.type === "chunk").code });
  for (const id of (await page.evaluate(() => Stills.stills)).filter(wanted)) {
    const url = await page.evaluate((key) => {
      const canvas = document.body.appendChild(document.createElement("canvas"));
      const [w, h] = Stills.sizeOf(key) ?? [{ cover: 1440, pip: 1080, sea: 2000 }[key] ?? 1600, 900];
      canvas.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px`;
      const drawn = Stills.drawStill(key, canvas);
      canvas.remove();
      return drawn;
    }, id);
    await save(join(here, id === "cover" ? "cover.webp" : `client/pictures/${id}.webp`), url);
  }
  const finds = join(here, "client/pictures/find");
  await mkdir(finds, { recursive: true });
  for (const name of (await page.evaluate(() => Stills.portraits)).filter((n) => wanted("finds") || asked.includes(`find/${n}`))) await save(join(finds, `${name}.webp`), await page.evaluate((n) => Stills.drawPortrait(n), name));
  const folder = join(here, "client/pictures/cast"), list = join(here, "client/pictures/cast.json");
  const pictures = (await page.evaluate(() => Stills.paintings)).filter(([id]) => wanted("cast") || asked.includes(`cast/${id}`));
  // The parts of a foe that are met only inside it stand in no painting: the wiki alone shows them, in the light the whole foe has on the last page.
  if (wanted("cast")) for (const { file, url } of await page.evaluate(() => Object.entries(Stills.WHOLE).map(([foe, whole]) => {
    const cast = Stills.castIn(Stills.picture(`lost:${whole}`, 3)), stands = cast.figures.find((f) => f.who === whole);
    return { file: `foe-${foe}`, ...Stills.drawFigure(cast, { ...stands, who: foe }) };
  }))) await save(join(folder, `${file}.webp`), url);
  if (pictures.length > 0) {
    await mkdir(folder, { recursive: true });
    const sprites = JSON.parse(await readFile(list, "utf8").catch(() => "{}"));
    for (const [id, act] of pictures) for (const { file, url, sprite } of await page.evaluate(([id, act]) => {
      const cast = Stills.castIn(Stills.picture(id, act));
      return (cast?.figures ?? []).map((figure, i) => ({ file: Stills.fileOf(`${id}-${act}`, figure, i), ...Stills.drawFigure(cast, figure) }));
    }, [id, act])) {
      await save(join(folder, `${file}.webp`), url);
      sprites[file] = sprite;
    }
    await writeFile(list, `{\n${Object.keys(sprites).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(sprites[k])}`).join(",\n")}\n}\n`);
  }
} finally {
  await browser.close();
}
