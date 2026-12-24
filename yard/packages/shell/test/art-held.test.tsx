// A drawing made in code may stand the game's own pictures in its scene, each named by its file: the shell reads the
// files and writes them into the drawing, which a browser shows as a picture that can load nothing. Regression
// (2026-12-22): held in the game's script instead, four of them were 195 KB of a first page that the owner's line
// brings at 60 to 90 KB a second, so the title came two and a half seconds later.

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { plainOrder } from "../src/art/ahead.ts";
import { awaited, forgetComing } from "../src/art/coming.ts";
import { forgetHeld, holding, readFiles } from "../src/art/held.ts";
import { filesOf, standInWaits } from "../src/art/resolve.ts";
import type { ArtTable, GameClient, GameShape } from "../src/game.ts";
import { Art } from "../src/ui/Art.tsx";

const scene = (w: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}"><rect width="${w}"/><image href="assets/road.webp" x="0"/><g><image data-who="clerk" href="assets/clerk.webp" x="5"/></g></svg>`;
const art: ArtTable = {
  picture: (key) => (key === "panel/road" ? "assets/road.webp" : null),
  figure: () => null,
  standIn: (key) => (size) => (key === "panel/desk" ? scene(size.w) : `<svg><title>${key}</title></svg>`),
};
/** The drawing a key is shown by, read out of its address. */
const shown = (key: string): string => {
  const markup = renderToStaticMarkup(
    <StoreContext.Provider value={{ game: { art } } as unknown as Store<GameShape>}>
      <Art artKey={key} w={100} h={50} />
    </StoreContext.Provider>,
  );
  return decodeURIComponent(/src="data:image\/svg\+xml;charset=utf-8,([^"]*)"/.exec(markup)![1]!);
};

beforeEach(() => {
  forgetComing();
  forgetHeld();
  vi.stubGlobal("Image", class {});
  vi.stubGlobal(
    "FileReader",
    class {
      result = "";
      onload: (() => void) | null = null;
      readAsDataURL(file: { readonly name: string }) {
        this.result = `data:image/webp;base64,${file.name}`;
        queueMicrotask(() => this.onload?.());
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

const serving = (gone: readonly string[] = []) => {
  const asked: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url);
    return gone.includes(url) ? { ok: false, status: 404 } : { ok: true, blob: async () => ({ name: url.split("/").at(-1)! }) };
  });
  return asked;
};

describe("the game's pictures in a drawing made in code", () => {
  it("stand in it once they are read, each read once; the page waits for them as for its own", async () => {
    const asked = serving();
    expect(shown("panel/desk")).toContain("<rect");
    expect(shown("panel/desk")).not.toContain("<image");
    expect(standInWaits(art, "panel/desk", { w: 100, h: 50 })).toEqual(["assets/road.webp", "assets/clerk.webp"]);
    const read = readFiles(["assets/road.webp", "assets/clerk.webp"]);
    expect(awaited()).toEqual(["assets/road.webp", "assets/clerk.webp"]);
    await read;
    await readFiles(["assets/road.webp"]);
    expect(asked).toEqual(["assets/road.webp", "assets/clerk.webp"]);
    expect(awaited()).toEqual([]);
    const whole = shown("panel/desk");
    expect(whole).toContain('<image href="data:image/webp;base64,road.webp" x="0"/>');
    expect(whole).toContain('<image data-who="clerk" href="data:image/webp;base64,clerk.webp" x="5"/>');
    expect(standInWaits(art, "panel/desk", { w: 100, h: 50 })).toEqual([]);
  });

  it("leave the drawing without one that did not come, and read it when it is asked for again", async () => {
    serving(["assets/clerk.webp"]);
    await readFiles(["assets/road.webp", "assets/clerk.webp"]);
    const h = holding(scene(10));
    expect(h.svg).toContain("road.webp");
    expect(h.svg).not.toContain("clerk");
    // Regression (2026-12-23): it was left out for the rest of the visit, and nothing asked for it again.
    expect(h.waits).toEqual(["assets/clerk.webp"]);
    const asked = serving();
    await readFiles(h.waits);
    expect(asked).toEqual(["assets/clerk.webp"]);
    expect(holding(scene(10)).svg).toContain('href="data:image/webp;base64,clerk.webp"');
  });

  it("come ahead with the introduction that shows the drawing", () => {
    expect(filesOf(art, "panel/road")).toEqual(["assets/road.webp"]);
    expect(filesOf(art, "panel/desk")).toEqual(["assets/road.webp", "assets/clerk.webp"]);
    const game = { art, words: { intro: { screens: [{ picture: "panel/road" }, { picture: "panel/desk" }] } }, engine: { profiles: {}, newRun: () => null, observe: () => null } } as unknown as GameClient<GameShape>;
    expect(plainOrder(game, null, [])).toEqual(["assets/road.webp", "assets/road.webp", "assets/clerk.webp"]);
  });
});
