// New pictures as the fight draws them, to be looked at before they are trusted (art/take-in.ts puts them in the game):
//
//   node gallery.ts <out folder> <name ...> [--url http://localhost:4391/] [--chrome <path>]
//
//   cars:meltdown,crankshaft     these carriages behind one that was always there, at rest and then at work
//   foe:auditor@aboard           a foe where it stands (ahead, alongside, aboard) beside the train: at rest, striking, struck
//   foe:fence,sawyer@ahead       these foes there, in this order
//
// --page 1024x768: the page of that size, the whole of it kept; one under 500 high is a phone's.
// One page takes them all, one after another, so a hundred cost little more than ten. shots.ts takes the moments that must
// come out the same twice.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { load, serve } from "./serve.ts";

const args = process.argv.slice(2);
const flag = (name: string): string | null => {
  const i = args.indexOf(name);
  return i < 0 ? null : (args.splice(i, 2)[1] ?? null);
};
const url = flag("--url");
const chrome = flag("--chrome") ?? process.env["CHROME"];
const [W = 1728, H = 934] = flag("--page")?.split("x").map(Number) ?? [];
const sized = W !== 1728 || H !== 934;
const out = resolve(args.shift() ?? "look");
mkdirSync(out, { recursive: true });

type Clip = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
/** `poses`: what each of `who` is held in, one picture each, after the one at rest. */
type Look = { readonly name: string; readonly spec: object; readonly who: readonly string[]; readonly poses: readonly string[]; readonly clip: Clip; readonly cols: number };

const OLD = "steam_hammer";
const CLIPS: Readonly<Record<string, Clip>> = {
  ahead: { x: 0, y: 60, width: 760, height: 660 },
  alongside: { x: 700, y: 220, width: 900, height: 480 },
  aboard: { x: 560, y: 0, width: 760, height: 460 },
};

function lookOf(name: string, uid: number): Look {
  const [what, of = ""] = name.split(":");
  const file = name.replaceAll(/[^a-z0-9_]+/g, "-");
  if (what === "cars") {
    const cars = [OLD, ...of.split(",")];
    return { name: file, spec: { cars, foes: [] }, who: cars.map((_, i) => `car:${i + 1}`), poses: ["attack"], clip: { x: 0, y: 90, width: 1728, height: 330 }, cols: 1 };
  }
  const [kinds = "", at] = of.split("@");
  const clip = sized ? { x: 0, y: 0, width: W, height: H } : CLIPS[at ?? ""];
  if (what !== "foe" || clip === undefined) throw new Error(`${name}: not cars:<card>,... or foe:<foe>,...@ahead|alongside|aboard`);
  const foes = kinds.split(",").map((kind, i) => ({ uid: 100 * uid + i, kind, place: at === "aboard" ? { at, flatcar: 2 } : { at } }));
  const wide = foes.length > 1 && at !== "aboard" && !sized ? { ...clip, x: 0, width: at === "ahead" ? 1100 : 1728 } : clip;
  return { name: file, spec: { cars: [OLD, "dining_car", "flywheel"], foes }, who: foes.map((f) => `e${f.uid}`), poses: ["attack", "hit"], clip: wide, cols: 3 };
}

const looks = args.map((name, i) => lookOf(name, i + 1));
const own = url === null ? await serve() : null;
const { chromium } = await load("@playwright/test").then((m) => m.default ?? m);
// With no Chromium of Playwright's own, the machine's Chrome.
const browser = await chromium.launch({ ...(chrome !== undefined ? { executablePath: chrome } : existsSync(chromium.executablePath()) ? {} : { channel: "chrome" }), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
page.setDefaultTimeout(180_000);
page.on("pageerror", (e: Error) => console.log(e.stack ?? e.message));
page.on("console", (m: any) => {
  if (m.type() === "error" || m.type() === "warning") console.log(m.text().slice(0, 600));
});
await page.goto(`${url ?? own!.url}look.html`);
await page.waitForFunction(() => (window as any).__look?.ready != null);

/** The clock runs on `ms`, in the longest steps the stage takes. */
const step = (ms: number) => page.evaluate(async (ms: number) => {
  const l = (window as any).__look;
  for (let t = 0; t < ms; t += 90) {
    l.clock.advance(Math.min(90, ms - t));
    document.querySelector("canvas")!.getContext("webgl2")!.finish();
    await new Promise((r) => setTimeout(r, 0));
  }
}, ms);

let first = true;
for (const s of looks) {
  await page.evaluate(async ([spec, freeze, form]: any[]) => {
    const l = (window as any).__look;
    l.set({ act: 1, form, ...spec });
    await l.ready();
    // Until its pictures at work are in too: a busy machine showed six carriages at rest in both rows after 900 ms.
    await new Promise((r) => setTimeout(r, 5000));
    if (freeze) l.clock.freeze();
  }, [s.spec, first, H < 500 ? "phone" : "desk"]);
  first = false;
  await step(1350);
  const frames: string[] = [(await page.screenshot({ clip: s.clip })).toString("base64")];
  for (const pose of s.poses) {
    await page.evaluate(([who, pose]: any[]) => (window as any).__look.play([{ beats: who.map((w: string) => ({ beat: "pose", who: w, pose, ms: 1000 })) }]), [s.who, pose]);
    await step(540);
    frames.push((await page.screenshot({ clip: s.clip })).toString("base64"));
    await step(1080);
  }
  const png = await page.evaluate(async ([frames, cols]: any[]) => {
    const imgs = await Promise.all(frames.map((f: string) => { const i = new Image(); i.src = `data:image/png;base64,${f}`; return i.decode().then(() => i); }));
    const { width: w, height: h } = imgs[0];
    const c = document.createElement("canvas");
    c.width = (w + 4) * cols - 4;
    c.height = Math.ceil(imgs.length / cols) * (h + 4) - 4;
    imgs.forEach((im: HTMLImageElement, i: number) => c.getContext("2d")!.drawImage(im, (i % cols) * (w + 4), Math.floor(i / cols) * (h + 4)));
    return c.toDataURL("image/png").slice(22);
  }, [frames, s.cols]);
  writeFileSync(join(out, `${s.name}.png`), Buffer.from(png, "base64"));
  console.log(join(out, `${s.name}.png`));
}
await browser.close();
await own?.close();
process.exit(0);
