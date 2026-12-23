// A page at rest paints nothing: what moves on it moves by its own layer (skin/alive.ts), so the page's thread and the chip have
// nothing to draw anew. Every page stands at rest in a real browser, and what each of its layers was painted anew is counted
// over 20 of the page's own frames. It counts frames and area and never time, so a slow machine is judged as a fast one.
// A page fails when it paints a quarter of the window or more at every frame. A card carried over the water may not ask the
// chip for its pixels at every step either (client/board/skin-cloud.ts once did, and each step waited for it).
// On a page served by `pnpm yard play --game pelagic --live --port 5301` or on a built one, from yard/:
//   node games/pelagic/client/test/still.browser.ts [--url http://127.0.0.1:5301/] [--only shop]

import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { cloneState, legalActions, step } from "../../../../packages/core/src/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { sel } from "../../../../packages/shell/src/page.ts";
import { FIGHTS, STOP } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fresh } from "../../test/helpers/run.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Shape } from "../shape.tsx";
import { wonAt } from "./won.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, only: { type: "string", multiple: true } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks; __readBack: number };
const W = 1728;
const H = 934;
const FRAMES = 20;
/** Of the window, at every frame. */
const MOST = 0.25;

/** A run at the first stop of this act, which is of this kind. */
function stood(act: 1 | 2 | 3, kind: string): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const first = map.stops[0]!;
  Object.assign(s.run, { act, gold: 300, hp: s.run.maxHp - 20 });
  s.run.map = { ...map, act, at: first.id, taken: [first.id], stops: map.stops.map((x) => (x.id === first.id ? { ...x, kind, ...(kind === STOP.unknown ? { case: null } : {}) } : x)) };
  return Object.assign(s, { screen: { screen: "board" } });
}
/** A run come to its map's first stop of this kind by its own way there. */
function come(kind: string): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const to = map.stops.filter((x) => x.kind === kind).sort((a, b) => a.row - b.row)[0]!;
  const from = map.stops.find((x) => x.to.includes(to.id))!;
  Object.assign(map, { at: from.id, taken: [from.id] });
  Object.assign(s, { screen: { screen: "board" } });
  Object.assign(s.run, { day: from.row + 2, gold: 900, hp: s.run.maxHp - 20 });
  const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id)!;
  const r = step(game, s, go.action);
  if (!r.ok) throw new Error(`the way to ${kind} was refused`);
  return r.state;
}
/** The first is ink, whose shape over the water is cut from Maren's own drawing. */
const HAND = ["source-drift", "nip", "scraps", "wreckfish"];
const PAGES: Readonly<Record<string, () => GameState | null>> = {
  title: () => null,
  slope1: () => stood(1, STOP.fight),
  slope2: () => stood(2, STOP.fight),
  slope3: () => stood(3, STOP.fight),
  hunt: () => new Water({ hunt: "a1-first-stragglers", floor: ["nautilus", "rockfish", "glass-shrimp"], hand: HAND, food: 2 }).state,
  boss: () => new Water({ hunt: FIGHTS.find((f) => f.tier === "boss" && f.act === 1)!.key, floor: ["rockfish"], hand: HAND }).state,
  reward: () => wonAt(FIGHTS.find((f) => f.tier === "normal" && f.act === 1)!.key),
  shop: () => come(STOP.shop),
  den: () => come(STOP.rest),
  treasure: () => come(STOP.treasure),
  unknown1: () => stood(1, STOP.unknown),
  unknown2: () => stood(2, STOP.unknown),
  unknown3: () => stood(3, STOP.unknown),
};

// Chrome's own way through the graphics chip, with a chip made of software behind it: the page is cut into layers as a player's is, and the fight is in 3D.
const browser = await launch(["--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]);
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
await page.addInitScript(() => {
  const w = window as unknown as Win;
  w.__readBack = 0;
  for (const [of, name] of [[CanvasRenderingContext2D, "getImageData"], [WebGLRenderingContext, "readPixels"], [WebGL2RenderingContext, "readPixels"]] as const) {
    const p = of.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
    const was = p[name]!;
    p[name] = function (...a) {
      w.__readBack++;
      return was.apply(this, a);
    };
  }
});
await page.goto(`${o.url}?hooks=1&motion=light`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());

const cdp = await page.context().newCDPSession(page);
type Layer = { readonly layerId: string; readonly backendNodeId?: number; readonly width: number; readonly height: number; readonly paintCount: number; readonly drawsContent: boolean };
let tree: readonly Layer[] = [];
cdp.on("LayerTree.layerTreeDidChange", (e) => void (e.layers !== undefined && (tree = e.layers)));
const frames = (n: number): Promise<void> =>
  page.evaluate((n) => new Promise<void>((done) => {
    let i = 0;
    const next = (): void => void (++i > n ? done() : requestAnimationFrame(next));
    next();
  }), n);
await cdp.send("DOM.enable");
await cdp.send("DOM.getDocument");
await cdp.send("LayerTree.enable");
/** The page's layers now. The browser tells them only when one has changed, and on a page at rest none does: a dot of one pixel is made to. */
const layers = async (): Promise<readonly Layer[]> => {
  tree = [];
  for (let i = 0; i < 300 && tree.length === 0; i++) {
    await page.evaluate(() => {
      const dot = document.querySelector<HTMLElement>("#still-dot") ?? document.documentElement.appendChild(Object.assign(document.createElement("div"), { id: "still-dot" }));
      dot.style.cssText = `position:fixed;left:0;top:0;height:1px;will-change:transform;background:#123;width:${dot.offsetWidth === 1 ? 2 : 1}px`;
    });
    await frames(1);
  }
  if (tree.length === 0) throw new Error("the browser tells no layers");
  return tree;
};
/** What was painted anew a frame, in windows, and the layer that was most of it. A canvas is drawn by the chip and paints nothing. */
async function painted(): Promise<{ readonly windows: number; readonly most: string }> {
  const before = new Map((await layers()).map((l) => [l.layerId, l.paintCount]));
  await frames(FRAMES);
  let all = 0;
  let most = { area: 0, id: 0 };
  for (const l of await layers()) {
    const area = l.drawsContent ? Math.max(0, l.paintCount - (before.get(l.layerId) ?? 0)) * Math.min(l.width, W) * Math.min(l.height, H) : 0;
    if (area === 0) continue;
    const name = l.backendNodeId === undefined ? "" : await cdp.send("DOM.describeNode", { backendNodeId: l.backendNodeId }).then((x) => x.node.nodeName, () => "");
    if (name === "CANVAS") continue;
    all += area;
    if (area > most.area) most = { area, id: l.backendNodeId ?? 0 };
  }
  const el = most.id === 0 ? "" : await cdp.send("DOM.describeNode", { backendNodeId: most.id }).then((x) => `${x.node.nodeName} ${(x.node.attributes ?? []).join(" ").slice(0, 120)}`, () => "");
  return { windows: all / (W * H * FRAMES), most: el };
}
/** The page's least of several looks: one whose animals still swim to their places, or whose pictures still come, comes to rest, and one that paints at every frame never does. */
async function atRest(): Promise<{ readonly windows: number; readonly most: string }> {
  const since = performance.now();
  let least = await painted();
  for (let i = 0; least.windows >= MOST && (i < 8 || performance.now() - since < 12_000); i++) {
    const now = await painted();
    if (now.windows < least.windows) least = now;
  }
  return least;
}

for (const [name, make] of Object.entries(PAGES)) {
  if (o.only !== undefined && !o.only.includes(name)) continue;
  const s = make();
  await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), (s === null ? null : engine.pack!.enter!(s)) as unknown);
  await still(page, 120_000);
  await page.mouse.move(6, 500);
  await page.waitForTimeout(1500);
  const { windows, most } = await atRest();
  if (windows >= MOST) fault(name, `at rest paints ${windows.toFixed(2)} windows at every frame, most of it`, most);
  else console.log("ok", name, `${windows.toFixed(3)} windows a frame`);
  if (name !== "hunt") continue;
  const held = await page.evaluate(() => ((window as unknown as Win).__yard.observation() as { readonly screen: { readonly mech: { readonly fall: { readonly hand: readonly { readonly card: number }[] } } } }).screen.mech.fall.hand[0]!.card);
  const at = (await page.locator(sel.card(held)).first().boundingBox())!;
  const was = await page.evaluate(() => (window as unknown as Win).__readBack);
  await page.mouse.move(at.x + 60, at.y + 40);
  await page.mouse.down();
  for (let i = 1; i <= 40; i++) {
    await page.mouse.move(at.x + 60 + 6 * i, at.y + 40 - 8 * i);
    await frames(1);
  }
  const asked = (await page.evaluate(() => (window as unknown as Win).__readBack)) - was;
  await page.keyboard.press("Escape");
  await page.mouse.up();
  if (asked > 4) fault("a card carried asks the chip for its pixels", asked, "times in 40 steps");
  else console.log("ok", "a card carried,", asked, "readbacks");
}

// The count itself: a page made to paint its whole window at every frame is seen to.
await page.evaluate(() => {
  const el = document.body.appendChild(document.createElement("div"));
  el.style.cssText = "position:fixed;inset:0;z-index:9;opacity:.5;will-change:transform";
  let i = 0;
  const next = (): void => {
    el.style.background = `linear-gradient(${++i}deg, #123, #456)`;
    requestAnimationFrame(next);
  };
  next();
});
const bad = await painted();
if (bad.windows < 0.9) fault("a page that paints its whole window at every frame is counted as", bad.windows.toFixed(2));
else console.log("ok", "one made to paint", `${bad.windows.toFixed(2)} windows a frame`);

await browser.close();
console.log(faults === 0 ? "every page rests" : `${faults} faults`);
process.exit(faults === 0 ? 0 : 1);
