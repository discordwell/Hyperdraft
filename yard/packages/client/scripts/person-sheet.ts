// A person's sheets, to judge his body by:
//
//   node packages/client/scripts/person-sheet.ts <out folder> big_sal [ragman ...]
//
//   <id>.png       his paintings at rest, striking and hurt, and under them his body in the same three moments, the same size,
//                  in the fight's own light
//   film-<id>.png  every change of pose, frame by frame: into each blow, home from it, into a blow he takes and home again,
//                  and a stride of his walk where his legs are cut (film-<id>-2.png and on, eight rows to a sheet)
//   turn-<id>.png  him as far round as the fight ever turns him
//
// Someone who only stands by (`person.<id>`) has one sheet: the painting, his body at two moments, and turned.
//
// ONLY=film- draws only the sheets whose names begin so. The client must have been built once, for the art in public/art.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer } from "vite";
import type { Cells, Shot } from "./person-sheet-page.ts";
import { madeBodies } from "./made-bodies.ts";
import { artManifest, initAssets } from "../src/shared/assets/resolve.ts";

const client = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [out = "sheets", ...ids] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const paintings = resolve(client, "../../..", (JSON.parse(readFileSync(join(client, "art/paintings.json"), "utf8")) as { folder: string }).folder);
const page0 = `<!doctype html><title>wait</title><script>globalThis.__BODIES__=${JSON.stringify(madeBodies())};globalThis.__PAINTINGS__=${JSON.stringify(paintings)}</script><script type="module" src="/scripts/person-sheet-page.ts"></script>`;
const server = await createServer({
  configFile: false,
  root: client,
  logLevel: "error",
  server: { port: Number(process.env["YARD_SHEET_PORT"] ?? 9727), host: "127.0.0.1", hmr: false, watch: null, fs: { strict: false } },
  plugins: [{ name: "sheet", configureServer: (s) => void s.middlewares.use("/sheet", (_q, r) => r.setHeader("content-type", "text/html").end(page0)) }],
});
await server.listen();
const url = server.resolvedUrls!.local[0]!;
await initAssets((await import("@yard/content-noir")).noir.content, async () => null, async () => (await fetch(`${url}art/B/manifest.json`)).json());
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("page:", e.message));
page.on("console", (m) => m.type() === "error" && console.log("console:", m.text().slice(0, 1500)));
await page.goto(`${url}sheet`);
await page.waitForFunction(() => document.title === "ready", null, { timeout: 120_000 });
for (const id of ids) {
  const still = id.startsWith("person.");
  // A painting nobody baked (one that looks the wrong way) is no pose of his: he does that by his joints.
  const poses = (artManifest()?.characters[id]?.poses ?? ["idle", "attack", "hit"]).filter((p) => p === "idle" || existsSync(join(client, "public/bodies", `char.${id}.${p}.bin`)));
  const attack = poses.find((p) => /^(attack1?|boot)$/.test(p)) ?? "idle";
  const hurt = poses.find((p) => /^(hit|hurt)$/.test(p)) ?? "idle";
  const three = ["idle", attack, hurt].filter((p, i) => i === 0 || p !== "idle");
  // A change into a pose, at 30 frames a second and then held; and the way home, by how much of it is left.
  const into = (pose: string): Shot[] => [{ pose: "idle", since: 9, was: pose, left: 0, lean: /^(attack|contact|boot|force)/.test(pose) ? (id === "augie" ? -0.12 : 0.12) : 0 }, ...[0, 0.033, 0.067, 0.1, 0.2, 0.6].map((since) => ({ pose, since, was: "idle" }))];
  const home = (pose: string): Shot[] => [{ pose, since: 9, was: "idle" }, ...[1, 0.8, 0.6, 0.4, 0.2, 0].map((left) => ({ pose: "idle", since: 0.2, was: pose, left }))];
  const walk: Shot[] = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75].map((stride) => ({ pose: "idle", since: 9, stride: stride + 1 }));
  // What has no painting he does by the joints of his rest: the wind-up, the blow and home again, a flinch, a fall.
  const cast = still ? {} : (JSON.parse(readFileSync(join(client, "src/stage/cast", `${id}.json`), "utf8")) as { idle: { acts?: object } }).idle.acts ?? {};
  const painted = (pose: string) => poses.some((p) => p.startsWith(pose));
  const jointed = still ? [] : [...new Set([...Object.keys(cast), "hit", "defeat"])].filter((p) => !painted(p.replace(/\d$/, "")));
  const drawn = (does: string): Shot[] => [0.15, 0.4, 0.7, 1].map((at) => ({ pose: "idle", since: 9, winds: { pose: does, at } }));
  const act = (does: string): Shot[][] => {
    if (does === "move") return [[0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map((since) => ({ pose: "idle", since, does }))];
    if (does === "defeat") return [[0, 0.1, 0.2, 0.27, 0.34, 0.4, 0.7].map((since) => ({ pose: "idle", since, does }))];
    const goes: Shot[] = [0, 0.033, 0.067, 0.1, 0.2, 0.6].map((since) => ({ pose: "idle", since, does }));
    const back: Shot[] = [0.8, 0.6, 0.4, 0.2].map((left) => ({ pose: "idle", since: 0.2, did: does, left }));
    return does === "hit" ? [[...goes.slice(0, 3), ...back]] : [[...drawn(does), ...goes.slice(0, 3)], [...goes.slice(3), ...back]];
  };
  const film = [walk, ...jointed.flatMap(act), ...poses.filter((p) => p !== "idle").flatMap((pose) => (pose === "defeat" ? [into(pose)] : [...(/^attack1?$/.test(pose) ? [drawn("attack")] : []), into(pose), home(pose)]))];
  const films = Array.from({ length: Math.ceil(film.length / 8) }, (_, i) => film.slice(i * 8, i * 8 + 8));
  const sheets: Record<string, readonly [Shot[][], Cells]> = still ? { [id]: [[[{ pose: "idle", since: 0, paint: true }, { pose: "idle", since: 9 }, { pose: "idle", since: 9, now: 1.9 }, { pose: "idle", since: 9, turn: -0.3 }, { pose: "idle", since: 9, turn: 0.3 }]], { high: 900, wide: 420 }] } : {
    [id]: [[three.map((pose) => ({ pose, since: 0, paint: true })), [{ pose: "idle", since: 9, now: 1.9 }, ...(attack === "idle" ? [] : [{ pose: attack, since: 0.45 }]), ...(hurt === "idle" ? [] : [{ pose: hurt, since: 0.5 }])]], { high: 700, wide: 560 }],
    ...Object.fromEntries(films.map((rows, i) => [`film-${id}${i === 0 ? "" : `-${i + 1}`}`, [rows, { high: 440, wide: 300 }]] as const)),
    [`turn-${id}`]: [three.map((pose) => [-0.32, -0.16, 0, 0.16, 0.32].map((turn) => ({ pose, since: 9, turn }))), { high: 560, wide: 380 }],
  };
  for (const [name, [rows, cells]] of Object.entries(sheets)) {
    if (process.env["ONLY"] !== undefined && !name.startsWith(process.env["ONLY"])) continue;
    const png = await page.evaluate(([a, b, c]) => (globalThis as unknown as { draw: (a: string, b: unknown, c: unknown) => Promise<string> }).draw(a, b, c), [id, rows, cells] as const);
    writeFileSync(join(out, `${name}.png`), Buffer.from(png.slice(png.indexOf(",") + 1), "base64"));
    console.log(join(out, `${name}.png`));
  }
}
await browser.close();
await server.close();
