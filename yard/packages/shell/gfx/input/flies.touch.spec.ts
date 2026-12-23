// What flies when a card does (src/stage/fx/fx.ts `domCapture`): in both browsers, on a small page of its own. The copy is
// drawn as the card was seen, whatever scales its place, with what its page draws beside it, and is found by no reader.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";

const ENTRY = join(import.meta.dirname, "../../src/stage/fx/fx.ts");

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: ENTRY, formats: ["iife"], name: "Fx" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});

type Win = { Fx: typeof import("../../src/stage/fx/fx.ts") };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** A page half its size on the window; in its hand card 7 as the page's own rule scales it, with a face drawn beside it. */
const html = (flies: string): string => `<!doctype html><style>
  body { margin: 0 } #app { position: absolute; left: 30px; top: 20px; width: 1000px; height: 900px; transform: scale(.5); transform-origin: 0 0 }
  .slot { position: absolute; left: 200px; top: 500px; width: 160px; height: 200px; transform: scale(.75); transform-origin: 50% 100% }
  .card { width: 160px; height: 200px } .card[data-card-kind="blow"] { background: rgb(200, 0, 0) }
  .face { position: absolute; left: 10px; top: -20px; width: 100px; height: 60px; background: rgb(0, 0, 200) }
</style><div id="app" data-region="app"><div class="slot" ${flies}>
  <button tabindex="0"><div class="card" id="own" role="img" aria-label="Blow" data-card="Blow" data-card-uid="7" data-card-zone="hand" data-card-kind="blow" data-tip="card" data-selected="true" style="position: relative; visibility: hidden"><i style="visibility: hidden">spare</i></div></button>
  <span class="face" data-mark="hit" style="visibility: hidden"></span>
</div></div>`;

const AT = '[data-card-uid="7"][data-card-zone="hand"]';

/** Draws the copy where the card stands, as the effects layer does, and reads where its card and its face are seen. */
const flown = async (page: Page, flies: string) => {
  await page.setContent(html(flies));
  await page.addScriptTag({ content: `${code}\nwindow.Fx = Fx;` });
  return page.evaluate((at) => {
    const { Fx } = window as unknown as Win;
    const boxed = (el: Element | null): Box | null => {
      if (el === null) return null;
      const r = el.getBoundingClientRect();
      const round = (n: number) => Math.round(n * 10) / 10;
      return { x: round(r.left), y: round(r.top), w: round(r.width), h: round(r.height) };
    };
    const place = Fx.domLocate(at)!;
    const box = document.createElement("div");
    Object.assign(box.style, { position: "absolute", left: `${place.x}px`, top: `${place.y}px`, width: `${place.w}px`, height: `${place.h}px` });
    box.append(Fx.domCapture(at)!);
    document.getElementById("app")!.append(box);
    const card = box.querySelector<HTMLElement>(".card");
    const face = box.querySelector<HTMLElement>(".face");
    return {
      was: { card: boxed(document.querySelector(at)), face: boxed(document.querySelector(".slot .face")) },
      card: boxed(card),
      face: boxed(face),
      seen: [card, face].map((el) => (el === null ? null : getComputedStyle(el).visibility)),
      spare: getComputedStyle(box.querySelector("i")!).visibility,
      ground: getComputedStyle(card!).backgroundColor,
      found: box.querySelectorAll("[data-card-uid], [data-card], [data-tip], [data-selected], [data-flies], [id], [role], [aria-label], [tabindex]").length,
      mark: face?.dataset["mark"] ?? null,
    };
  }, AT);
};

test("a card flies as large as it is seen, in its own colours, and no reader finds the copy", async ({ page }) => {
  const got = await flown(page, "");
  expect(got.card).toEqual(got.was.card);
  expect(got.seen).toEqual(["visible", null]);
  // What the card itself keeps hidden stays so.
  expect(got.spare).toBe("hidden");
  expect(got.ground).toBe("rgb(200, 0, 0)");
  expect(got.found).toBe(0);
});

// Regression (a game's phone hand, 2026-12-23): its picture, name and numbers stand beside the card, and it flew as a blank face.
test("what its page marks to fly with it does, seen whole and in its place", async ({ page }) => {
  const got = await flown(page, 'data-flies=""');
  expect(got.card).toEqual(got.was.card);
  expect(got.face).toEqual(got.was.face);
  expect(got.seen).toEqual(["visible", "visible"]);
  expect(got.spare).toBe("hidden");
  expect(got.found).toBe(0);
  expect(got.mark).toBe("hit");
});
