// Regression (the late notes, 2026-12-07; the picture diff's unsteady frames): a chip stood 2 to 4 px off from one page
// load to the next. A face loads when text first uses it, so the page's start waited on `document.fonts.ready` alone,
// which resolved before any face was asked for, and a row of chips was measured on a fallback face. A skin loads every
// face it draws with before the first layout (game.ts `FontSet.load`, ui/fonts.ts `loadFaces`).

import { afterEach, describe, expect, it, vi } from "vitest";
import { facesOnce, loadFaces, withPageFaces } from "../src/ui/fonts.ts";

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

describe("a face the page has already", () => {
  type Has = Pick<FontFace, "family" | "weight" | "style" | "unicodeRange" | "status">;
  const face = (family: string, weight: string, more: Partial<Has> = {}): FontFace => ({ family, weight, style: "normal", unicodeRange: "U+0-10FFFF", status: "loaded", ...more }) as FontFace;

  // Regression (2026-12-23, filmed): declared a second time by the script, it had yet to come, and the title's words blinked.
  it("goes in no second time, however an engine writes its name and weight, and any other goes in", async () => {
    const held = new Set([face('"A Face"', "400"), face("A Face", "bold"), face("Gone", "400", { status: "error" })]);
    const asked: string[] = [];
    const fonts = withPageFaces(Object.assign(held, { load: (what: string) => (asked.push(what), Promise.resolve([])), ready: Promise.resolve() }) as unknown as FontFaceSet);
    for (const f of [face("A Face", "normal"), face("A Face", "700"), face("A Face", "400", { style: "italic" }), face("A Face", "400", { unicodeRange: "U+30-39" }), face("Gone", "400")]) fonts.add(f);
    expect([...held].slice(3).map((f) => [f.family, f.weight, f.style, f.unicodeRange])).toEqual([
      ["A Face", "400", "italic", "U+0-10FFFF"],
      ["A Face", "400", "normal", "U+30-39"],
      ["Gone", "400", "normal", "U+0-10FFFF"],
    ]);
    await loadFaces(fonts, ["400 16px A Face"]);
    expect(asked).toEqual(["400 16px A Face"]);
  });

  it("goes out of the sheet of a game's that declares it again, and every other rule stays", () => {
    class Face {
      readonly name: string;
      readonly of: Readonly<Record<string, string>>;
      constructor(name: string, of: Readonly<Record<string, string>> = {}) {
        [this.name, this.of] = [name, of];
      }
      readonly style = { getPropertyValue: (what: string) => (what === "font-family" ? this.name : (this.of[what] ?? "")) };
    }
    vi.stubGlobal("CSSFontFaceRule", Face);
    const sheet = (...cssRules: object[]) => ({ cssRules, deleteRule: (i: number) => void cssRules.splice(i, 1) });
    const rule = { selectorText: ".a" };
    const [page, own, theirs] = [
      sheet(new Face('"A Face"'), rule),
      sheet(new Face("A Face"), rule, new Face("A Face", { "unicode-range": "U+30-39" }), new Face("'A Face'"), new Face("B Face"), new Face("B Face")),
      { get cssRules(): never { throw new Error("not the page's"); } },
    ];
    facesOnce([page, theirs, own] as unknown as CSSStyleSheet[]);
    expect(page.cssRules).toHaveLength(2);
    expect(own.cssRules.map((r) => (r instanceof Face ? `${r.name}${r.of["unicode-range"] ?? ""}` : "a rule"))).toEqual(["a rule", "A FaceU+30-39", "B Face", "B Face"]);
  });
});

afterEach(() => vi.unstubAllGlobals());
