// What the page reads of a picture it has painted itself. Regression (measured after "2.3 seconds in which no picture is
// drawn" at the press on HARD on the owner's Mac, 2026-12-25): each figure's picture was painted on the graphics card and
// read back from it, and the page stood still every time until the card had done all it had to do.

import { afterEach, expect, it, vi } from "vitest";
import { measure, raster } from "../../src/stage/drawing.ts";

afterEach(() => vi.unstubAllGlobals());

it("finds a figure's feet and head without asking the graphics card for its picture", async () => {
  let asked = 0;
  /** A canvas as a browser has it: on the graphics card, but for one that says its pixels are read. */
  class Sheet extends EventTarget {
    width = 1;
    height = 1;
    private onCard = true;
    getContext(_: string, how?: { readonly willReadFrequently?: boolean }) {
      this.onCard = how?.willReadFrequently !== true;
      return {
        setTransform() {},
        drawImage: (from: object) => void (asked += from instanceof Sheet && from.onCard && !this.onCard ? 1 : 0),
        getImageData: (_x: number, _y: number, w: number, h: number) => ((asked += this.onCard ? 1 : 0), { data: new Uint8ClampedArray(w * h * 4).fill(255) }),
      };
    }
  }
  vi.stubGlobal("document", { createElement: () => new Sheet() });
  vi.stubGlobal(
    "Image",
    class {
      readonly naturalWidth = 100;
      readonly naturalHeight = 200;
      onload = () => {};
      set src(_: string) {
        queueMicrotask(() => this.onload());
      }
    },
  );
  expect(measure(await raster("figure.webp"))).toMatchObject({ top: 0, bottom: 200 });
  expect(asked).toBe(0);
});
