// The faces a page's words are set in (ui/fonts.ts).

import { expect, it } from "vitest";
import { loadFaces, withPageFaces } from "../src/ui/fonts.ts";

// Bug (2026-12-07): a face loads when a word first uses it, so a row was measured on the browser's own face and stood 2 to
// 4 px off from one load of the page to the next.
it("every face is there before the page is first laid out, and one that does not come holds up nothing", async () => {
  const faces = ["400 20px Display", "400 20px Gone", "400 20px Body"], here: string[] = [];
  const fonts = { load: async (f: string) => (f.includes("Gone") ? Promise.reject(new Error("offline")) : (await new Promise((r) => setTimeout(r, 5)), here.push(f), [])), ready: Promise.resolve() };
  await loadFaces(fonts as unknown as FontFaceSet, faces);
  expect(here).toEqual([faces[0], faces[2]]);
});

// Bug (2026-12-23, filmed): a face the page's own style sheet had was declared a second time by the script; that one had yet
// to come, and the title's words blinked.
it("a face the page has already goes in no second time, however its name and weight are written", () => {
  const face = (family: string, weight: string, status = "loaded"): FontFace => ({ family, weight, style: "normal", unicodeRange: "U+0-10FFFF", status }) as FontFace;
  const held = new Set([face('"A Face"', "400"), face("A Face", "bold"), face("Gone", "400", "error")]);
  const fonts = withPageFaces(Object.assign(held, { load: async () => [], ready: Promise.resolve() }) as unknown as FontFaceSet);
  for (const f of [face("A Face", "normal"), face("A Face", "700"), face("A Face", "900"), face("Gone", "400")]) fonts.add(f);
  expect([...held].slice(3).map((f) => [f.family, f.weight])).toEqual([["A Face", "900"], ["Gone", "400"]]);
});
