// Draws Wheels for the pages she stands on, out of her two files (../wheels.ts): each picture in its page's own light, from
// where it comes from there, with her shadow and her cart's on the ground they stand on; and close, for the run's map and
// the wiki. No browser: rays (rays.ts), some seconds a picture.
//
//   node games/only-skating/client/skin/render/wheels.ts <all | key,key,...> [--draft]      from yard/
//
// It writes art-runs/yard-only-skating/final/vigil/<key>.webp (`person.mentor` into wiki/) and lays them all on the pages'
// dark in /tmp/wheels/sheet.png; --draft writes small quick ones to /tmp/wheels alone. WHEELS_FILES names another folder for
// her files (her maker's own, before they were made light).

import { spawnSync } from "node:child_process";
import { mkdirSync, realpathSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { WheelsPose } from "../wheels.ts";
import type { Light, View } from "./rays.ts";

const HERE = dirname(fileURLToPath(import.meta.url)), FILES = process.env["WHEELS_FILES"] ?? join(HERE, "../people"), FINAL = join(resolve(HERE, "../../../../../.."), "art-runs/yard-only-skating/final/vigil"), SHEETS = "/tmp/wheels";

// The client's own files find three by the build; here it is the shell's.
const three = realpathSync(join(HERE, "../../../../../packages/shell/node_modules/three"));
registerHooks({ resolve: (name, from, next) => name === "three" || name.startsWith("three/") ? { url: pathToFileURL(join(three, name === "three" ? "build/three.module.js" : name.slice(6))).href, shortCircuit: true } : next(name, from) });
const { openFile, standWheels } = await import("../wheels.ts"), { openSurfaces, trace } = await import("./rays.ts");

/** What of the ground round her a picture holds, m: all of it, and what is under her soles for her shadow; how far right of her soles its middle is. The lens stands far off and looks a little down on her: her wheels are seen to stand on a floor. */
const FRAME = { wide: 2.6, high: 2.2, foot: .2, middle: .42, far: 11, down: 6 } as const;

const LIGHTS = {
  // Under the oldest rail: the burning sky and the searchlight are behind her, a lamp over the tray before her.
  home: {
    key: { color: 0xffe8c8, power: 5, from: [-2.6, 4.2, 4.6], broad: .1 },
    edges: [{ color: 0xff4f90, power: 11, from: [-4, 2.6, -2], broad: .16 }, { color: 0xdfe8ff, power: 8, from: [4, 3.6, -2.4], broad: .1 }],
    sky: { above: 0xa3b6dc, below: 0x54404a, power: 1.9 },
    windows: [{ color: 0xe6eeff, power: 1.8, from: [-6, 5, 8], wide: 7, high: 5 }, { color: 0xff5a96, power: 2, from: [9, 3, -4], wide: 3, high: 8 }],
    exposure: 1.2, shade: .74,
  },
  // By the shelves: the page's pool of light lies to the left of her, over what she sells; behind her it is dark.
  shop: {
    key: { color: 0xffebd0, power: 5.4, from: [-4.4, 4.2, 4], broad: .1 },
    edges: [{ color: 0xb9d2ff, power: 9, from: [4, 3.2, -2], broad: .12 }, { color: 0x9cc0ff, power: 4, from: [-4, 2.4, -2.4], broad: .16 }],
    sky: { above: 0xa9bfe8, below: 0x554a50, power: 1.9 },
    windows: [{ color: 0xffe2bd, power: 1.8, from: [-8, 4, 6], wide: 6, high: 6 }, { color: 0xaecaff, power: 2.2, from: [9, 3, -3], wide: 3, high: 8 }],
    exposure: 1.2, shade: .8,
  },
} as const satisfies Readonly<Record<string, Light>>;

type Shot = { readonly pose: WheelsPose; readonly light: keyof typeof LIGHTS; /** She goes to the right, her cart behind her. */ readonly right?: true; /** How high the picture is, px. */ readonly high: number; /** What it may weigh, bytes. */ readonly most: number; /** Cut to what is seen, with no shadow, its longer side `high`. */ readonly close?: true };
const SHOTS: Readonly<Record<string, Shot>> = {
  "person.wheels.home": { pose: "stands", light: "home", high: 920, most: 88_000 },
  "person.wheels.home-glad": { pose: "glad", light: "home", high: 920, most: 88_000 },
  "person.wheels.shop": { pose: "stands", light: "shop", high: 820, most: 88_000 },
  "person.wheels.shop-glad": { pose: "glad", light: "shop", high: 820, most: 88_000 },
  "person.wheels.shop-worried": { pose: "worried", light: "shop", high: 820, most: 88_000 },
  "person.wheels.won": { pose: "stands", light: "shop", right: true, high: 440, most: 44_000 },
  "person.wheels.won-glad": { pose: "glad", light: "shop", right: true, high: 440, most: 44_000 },
  "person.mentor": { pose: "stands", light: "shop", high: 400, most: 28_000, close: true },
};

const draft = process.argv.includes("--draft"), asked = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "all", ids = asked === "all" ? Object.keys(SHOTS) : asked.split(",");
const her = openSurfaces(join(FILES, "wheels.glb")), cart = openSurfaces(join(FILES, "wheels-cart.glb")), surfaces = new Map([...her.surfaces, ...cart.surfaces]);
const run = (what: string, args: readonly string[], input?: Buffer): void => { const r = spawnSync(what, args, { input, maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`${what}: ${String(r.stderr)}`); };
mkdirSync(SHEETS, { recursive: true });
const cells: string[] = [];
for (const id of ids) {
  const shot = SHOTS[id], began = Date.now();
  if (shot === undefined) throw new Error(`no such picture of her: ${id}`);
  const light: Light = LIGHTS[shot.light], wheels = standWheels(await openFile(her.bare), await openFile(cart.bare), shot.right);
  wheels.pose(shot.pose);
  // Close, she fills a little under the half of a picture's height more than she does with the ground round her.
  const high = Math.round((draft ? .5 : 1) * shot.high * (shot.close ? 1.3 : 1)), size = [Math.round(high * FRAME.wide / FRAME.high), high] as const;
  const view: View = { ...FRAME, middle: [(shot.right ? -1 : 1) * FRAME.middle, FRAME.high / 2 - FRAME.foot, 0] };
  const px = await trace(wheels.root, surfaces, view, shot.close ? { ...light, shade: 0 } : light, size, draft ? 9 : 49);
  const png = join(SHEETS, `${id}.png`), webp = draft ? join(SHEETS, `${id}.webp`) : join(FINAL, shot.close ? "wiki" : "", `${id}.webp`);
  run("convert", ["-size", size.join("x"), "-depth", "8", "rgba:-", ...(shot.close ? ["-trim", "+repage", "-filter", "Lanczos", "-resize", `${shot.high}x${shot.high}`, "-channel", "A", "-level", "3%,97%", "+channel"] : []), png], px);
  let quality = 94, bytes = 0;
  do { quality -= 2; run("ffmpeg", ["-v", "error", "-y", "-i", png, "-c:v", "libwebp", "-quality", String(quality), "-compression_level", "6", webp]); bytes = statSync(webp).size; } while (bytes > shot.most && quality > 50);
  console.log(`${id}: ${(bytes / 1000).toFixed(1)} KB, ${size.join(" x ")}, quality ${quality}, ${((Date.now() - began) / 1000).toFixed(0)} s`);
  cells.push(webp);
}
run("convert", [...cells.flatMap((f) => ["(", f, "-background", "#1c2129", "-flatten", ")"]), "-append", join(SHEETS, "sheet.png")]);
