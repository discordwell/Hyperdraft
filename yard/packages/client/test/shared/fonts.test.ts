// Regression (the late notes, 2026-12-07; the picture diff's unsteady frames, greedy hard 1056836 action 51 and careless
// hard 1056192 action 135): a chip stood 2 to 4 px off from one page load to the next. A face loads when text first
// uses it, so the page's start waited on `document.fonts.ready` alone, which resolved before any face was asked for,
// and a row of chips was measured on a fallback face. Every face the skins draw with is now loaded before the first
// layout, and a row of chips measures itself again when a face comes in late.

import { describe, expect, it } from "vitest";
import { FACES, loadFaces } from "../../src/shared/ui/fonts.ts";
import { skin } from "../../src/shared/theme/skin.ts";

describe("the page's faces", () => {
  it("are every face the skin draws with, each asked for before the start waits on the set", async () => {
    const asked: string[] = [];
    let readyAfter = -1;
    const fonts = {
      load: (f: string) => {
        asked.push(f);
        return f.includes("Courier") ? Promise.reject(new Error("offline")) : Promise.resolve([]);
      },
      get ready() {
        readyAfter = asked.length;
        return Promise.resolve(fonts);
      },
    } as unknown as FontFaceSet;
    await loadFaces(fonts);
    expect(asked).toEqual([...FACES]);
    expect(readyAfter).toBe(FACES.length);
    for (const family of [skin.font.display, skin.font.body, skin.font.type].map((s) => s.split(",")[0]!.trim())) expect(FACES.some((f) => f.endsWith(family)), family).toBe(true);
  });
});
