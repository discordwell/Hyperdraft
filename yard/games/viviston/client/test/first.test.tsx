// Before she is there a picture of her stands in the page, and she takes its place without a jump: it lies where she will, and stands until all that is seen of her has come (asked for so, 2026-12-24).
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import baked from "../first/her.json" with { type: "json" };
import { madeOf } from "../first/made-of.ts";
import { belongs, pictured } from "../first/stands.ts";
import { partsOf } from "../her.ts";
import type { Her } from "../ship.ts";
import { STARTER_BODY } from "../start.ts";
import { FLANK } from "../../look/flank.ts";

const { cuts } = baked;
/** The pictures that are here; all others are on their way for as long as the test lasts. */
let here: (name: string) => boolean = () => true;
vi.mock("../../look/art.ts", async (original) => {
  const picture = (name: string): Promise<object> => (here(name) ? Promise.resolve({ width: 60, height: 40, name }) : new Promise(() => undefined));
  return { ...(await original<object>()), picture, pictureFirst: picture, layer: () => { const c = canvas(); return [c, c.getContext()]; } };
});
const host = { append: () => undefined, prepend: () => undefined, style: {}, dataset: {} } as unknown as HTMLElement;
function canvas(): { getContext: () => object } {
  const g = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : () => ({ addColorStop: () => undefined })), set: () => true });
  return { ...{ width: 1, height: 1, dataset: {}, style: {}, remove: () => undefined, append: () => undefined }, getContext: () => g };
}
const page = { style: {}, first: true };
beforeEach(() => {
  page.first = true; here = () => true;
  const under = { get dataset() { return new Proxy({}, { deleteProperty: () => { page.first = false; return true; } }); }, querySelectorAll: () => [] };
  vi.stubGlobal("document", { createElement: canvas, addEventListener: () => undefined, /* the page before the script stands over it still, with a picture of its own */ querySelector: () => under, querySelectorAll: () => [], hidden: false, body: { dataset: {}, querySelector: () => (page.first ? under : null) } });
  vi.stubGlobal("requestAnimationFrame", () => 0); vi.stubGlobal("cancelAnimationFrame", () => undefined); vi.stubGlobal("devicePixelRatio", 1); vi.stubGlobal("addEventListener", () => undefined); vi.stubGlobal("Path2D", function () { return new Proxy({}, { get: () => () => undefined }); });
});
afterEach(() => vi.unstubAllGlobals());

const { makeHer } = await import("../../look/her.ts");
/** She herself, in a window of this size, where the title puts her. */
async function stands(at: { readonly x: number; readonly y: number }, long: number, { w, h }: { readonly w: number; readonly h: number }): Promise<Her> {
  vi.stubGlobal("innerWidth", w); vi.stubGlobal("innerHeight", h); const it = await makeHer(host, { still: true });
  await it.tell({ view: { is: "whole", at, long }, parts: partsOf(STARTER_BODY) }); return it;
}

type Early = typeof import("../../../../packages/shell/src/app/early-draw.tsx");
const early = await loadClientWith<Early, GameClient<GameShape>>(readManifest("viviston"), join(import.meta.dirname, "../../../../packages/shell/src/app/early-draw.tsx"));

describe("her picture", () => {
  it.each([{ w: 1728, h: 934 }, { w: 1280, h: 692 }, { w: 844, h: 390 }])("lies in a window of $w by $h where she will", async (window) => {
    const fit = boxOf(window, early.client.forms ?? [], undefined, early.client.fillsWindow === true); if (!fit.ok) throw new Error(fit.reason);
    const html = early.other.titleOf(early.client, { save: false, runs: 0, streak: false, device: null })(fit.box);
    const { great } = await import("../title.tsx"), { laidIn } = await import("../parts.tsx"), box = laidIn(fit.box), { view } = great(box), she = await stands({ x: view.x * box.scale + box.offset.x, y: view.y * box.scale + box.offset.y }, view.w * box.scale, window);
    for (const of of ["her", "work", "load"] as const) {
      const style = new RegExp(`data-of="${of}"[^>]* style="([^"]*)"`).exec(html)![1]!, side = (name: string): number => Number(new RegExp(`(?:^|;)${name}:(-?[\\d.]+)px`).exec(style)![1]);
      // The same two places of her, on the picture and on her: where a container stands.
      for (const n of [0, 16]) {
        const room = FLANK.bays!.cubicles[n]!, dot = { x: room.x, y: room.y + (room.high - FLANK.bays!.box.high) / 2 }, cut = cuts[of], x = side("left") + ((dot.x - cut.x) / cut.w) * side("width"), y = side("top") + ((dot.y - cut.y) / cut.h) * side("height"), at = she.place(`cubicle:${n}`, true)!;
        expect(Math.hypot(x * box.scale + box.offset.x - at.x, y * box.scale + box.offset.y - at.y), `${of} ${n}`).toBeLessThan(0.5);
      }
    }
  });
  it("is of her as she looks now: else run `node client/first/bake.mjs <built site>` again", () => { expect(baked.made).toBe(madeOf()); });
  // It is cut along her outline, and her painting is as well: her flukes, her brow and her belly lie on the edges of both.
  it("was cut where she lies in her painting", () => {
    const { x, y, w, h } = cuts.her; for (const [is, was] of [[x, 0], [x + w, FLANK.w], [y + h, FLANK.h]] as const) expect(Math.abs(is - was)).toBeLessThan(2);
  });
  it("stands until she and her cranes are there", () => {
    const [she, cranes] = [belongs("her"), belongs("cranes")];
    she(); expect(pictured()).toBe(true); cranes(); expect(pictured()).toBe(false);
  });
  it.each([["her doors", FLANK.doors!.picture, false], ["a container", "box-3", false], ["a wound that she has not got", "wound-large-lit", true], ["the hide of a machine that she has not got", FLANK.postless!, true]])("and she says so: without %s", async (_, name, whole) => {
    here = (n) => n !== name; let is = false; const she = await stands({ x: 800, y: 400 }, 1400, { w: 1728, h: 934 });
    void she.whole!().then(() => { is = true; }); await new Promise((done) => setTimeout(done, 20)); expect(is).toBe(whole);
  });
});

// Regression (2026-12-24): the page before the script stands, with the button that was pressed, until the one it leads to is whole; that one took what lies under every page out of it, and she was gone from the title for as long as it stood there.
describe("the page before the script", () => {
  it("keeps her while another page is made under it", async () => {
    const early = { is: "early" }, all: object[] = [], layers = ["water", "sheet", "hold", "her", "front"], at = { parentElement: early, children: layers, cloneNode: () => ({ parentElement: null, children: layers.map((l) => `${l} of its own`) }) };
    vi.stubGlobal("document", { body: { prepend: (el: object) => all.push(el) }, getElementById: () => at });
    const { under } = await import("../her-layer.tsx"); expect(under().her).toBe("her of its own"); expect(all).toHaveLength(1); expect(all).not.toContain(at);
  });
});

// Regression (2026-12-24): after a run that was won the page opened with Continue, and lost it again as the script came.
describe("the ways to begin before the script", () => {
  it.each([["none", false, false], ["one that goes on", true, true], ["one that was won", "won", false]] as const)("have a run to continue: %s", (_, save, is) => {
    const fit = boxOf({ w: 1728, h: 934 }, early.client.forms ?? [], undefined, true); if (!fit.ok) throw new Error(fit.reason);
    const html = early.other.titleOf(early.client, { save, runs: save === "won" ? 5 : 0, streak: save === "won", device: null })(fit.box);
    expect(/<button[^>]*data-control="continue"/.test(html)).toBe(is);
  });
});
