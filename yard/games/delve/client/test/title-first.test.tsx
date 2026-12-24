// The title's first picture (2026-12-23): the build writes it into the page, and it is the one the script then draws. The
// shell's test/early.test.ts holds the two pages' markup to each other; these hold what that markup shows.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import type { Stamp } from "../skin/batch.ts";
import { STEP } from "../skin/lives.ts";
import { NAME, lantern, name } from "../skin/name.ts";
import { cellsOf } from "../skin/paint.ts";
import { TitleLife, titleStill } from "../skin/title.ts";
import { entrance, titleHero } from "../skin/world.ts";

function title(motion: "full" | "reduced"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ motion });
  store.toTitle();
  store.settleNow();
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

describe("the title's first picture", () => {
  afterEach(() => vi.unstubAllGlobals());

  // Regression: the lamps and the ground were laid by the window's own shape, so the build's one copy was right in one shape
  // of window, and in a desk's the lamps jumped by 14 cells, some 80 px, as the script drew its own.
  it("is one picture in every window, which only cuts its sides", () => {
    const wide = entrance(500, 168), her = Math.round(500 * titleHero.x);
    for (const w of [224, 269, 311, 364]) {
      const cut = entrance(w, 168), from = her - Math.round(w * titleHero.x);
      const off = cut.pixels.filter((ink, i) => ink !== wide.pixels[Math.floor(i / w) * wide.w + (i % w) + from]).length;
      expect(off, `${w} cells across`).toBe(0);
    }
  });

  // Regression: the copy had her as the fights' idle picture, and the title draws her with her pick at rest: she moved a hand and a foot as the script came.
  it("has every cell as the script's own first drawing has it", () => {
    const [w, h] = [500, 168], scene = entrance(w, h), shown = scene.pixels.flatMap((ink) => [1, 3, 5].map((k) => parseInt(ink.slice(k, k + 2), 16)));
    type Sheet = { width: number; height: number; data: Uint8ClampedArray };
    vi.stubGlobal("document", { createElement: () => {
      const sheet = { width: 0, height: 0, data: new Uint8ClampedArray() };
      return Object.assign(sheet, { getContext: () => ({ createImageData: (a: number, b: number) => ({ data: new Uint8ClampedArray(4 * a * b) }), putImageData: (image: { readonly data: Uint8ClampedArray<ArrayBuffer> }) => void (sheet.data = image.data) }) });
    } });
    const stamp: Stamp = (image, x, y, wide, high, alpha = 1) => {
      const sheet = image as unknown as Sheet;
      expect([wide, high]).toEqual([sheet.width, sheet.height]);
      for (let i = 0; i < wide * high; i++) for (let k = 0; k < 3; k++) {
        const at = 3 * ((y + Math.floor(i / wide)) * w + x + (i % wide)) + k;
        shown[at] = Math.round(shown[at]! + ((sheet.data[4 * i + k]! - shown[at]!) * alpha * sheet.data[4 * i + 3]!) / 255);
      }
    };
    new TitleLife(w, h, scene).draw(stamp, () => {}, 0, true);
    const still = titleStill(w, h).rgb;
    expect(shown.filter((v, i) => v !== still[i])).toHaveLength(0);
    expect(shown).not.toEqual(entrance(w, h).pixels.flatMap((ink) => [1, 3, 5].map((k) => parseInt(ink.slice(k, k + 2), 16))));
  });

  it("has the name's cells as they are, and none where the name is not", () => {
    const r = name(), { w, h, rgb, clear } = cellsOf(r);
    expect([w, h, clear]).toEqual([NAME.w, NAME.h, true]);
    const hex = (i: number) => (rgb[4 * i + 3] === 0 ? "" : `#${[0, 1, 2].map((k) => rgb[4 * i + k]!.toString(16).padStart(2, "0")).join("")}`);
    expect(r.pixels.every((ink, i) => ink.toLowerCase() === hex(i))).toBe(true);
  });

  it("has the lantern by the name flicker within its first second, over the cells round its flame alone", () => {
    const { looks, many, seen } = lantern();
    expect(seen[0]).toBe(0);
    expect(new Set(seen.slice(0, Math.floor(1000 / STEP))).size).toBeGreaterThan(1);
    expect(new Set(seen).size).toBe(many);
    const at = looks.pixels.flatMap((ink, i) => (ink === "" ? [] : [[(i % looks.w) % NAME.w, Math.floor(i / looks.w), Math.floor((i % looks.w) / NAME.w)] as const]));
    expect(new Set(at.map(([, , look]) => look))).toEqual(new Set(Array.from({ length: many - 1 }, (_, n) => n + 1)));
    // After the "!" and over the ledge, clear of what the page writes under the name.
    expect(Math.min(...at.map(([x]) => x))).toBeGreaterThan(120);
    expect(Math.max(...at.map(([, y]) => y))).toBeLessThan(NAME.line + 8);
  });

  it("stands still with motion off", () => {
    expect(title("full")).toContain('data-lively=""');
    expect(title("reduced")).not.toContain("data-lively");
    const { sheet } = client.skin.skins[0];
    expect(sheet).toMatch(/@media \(prefers-reduced-motion:no-preference\)\{\.mine-title\[data-lively\] [^{]*\{animation:delve-lantern/);
    expect(sheet).toMatch(/\[data-early-still\] [^{]*\{animation:none!important\}/);
  });
});
