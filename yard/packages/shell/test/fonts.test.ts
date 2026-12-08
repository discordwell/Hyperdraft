// Regression (the late notes, 2026-12-07; the picture diff's unsteady frames): a chip stood 2 to 4 px off from one page
// load to the next. A face loads when text first uses it, so the page's start waited on `document.fonts.ready` alone,
// which resolved before any face was asked for, and a row of chips was measured on a fallback face. A skin loads every
// face it draws with before the first layout (game.ts `FontSet.load`, ui/fonts.ts `loadFaces`).

import { describe, expect, it } from "vitest";
import { loadFaces } from "../src/ui/fonts.ts";

describe("the page's faces", () => {
  it("are each asked for before the start waits on the set, and one that fails leaves the fallback", async () => {
    const faces = ['400 20px "Some Display"', '400 20px "Some Body"', '400 20px "Some Mono"'];
    const asked: string[] = [];
    let readyAfter = -1;
    const fonts = {
      load: (f: string) => {
        asked.push(f);
        return f.includes("Mono") ? Promise.reject(new Error("offline")) : Promise.resolve([]);
      },
      get ready() {
        readyAfter = asked.length;
        return Promise.resolve(fonts);
      },
    } as unknown as FontFaceSet;
    await loadFaces(fonts, faces);
    expect(asked).toEqual(faces);
    expect(readyAfter).toBe(faces.length);
  });
});
