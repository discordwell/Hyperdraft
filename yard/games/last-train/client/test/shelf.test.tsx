// The wiki shelf has one painted train vignette per section. It keeps the section addresses in the game's drawn list,
// renders at the desk and phone boxes, and leaves every address it does not own to the shell.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { entries } from "../../wiki/entries.ts";
import { DRESS } from "../skin-wiki.tsx";

const SECTIONS = ["how", "cards", "foes", "relics", "events", "words", "hints", "plan"] as const;
const Pic = DRESS.Pic!;

function drawn(pic: string, w: number, h: number): string {
  return renderToStaticMarkup(createElement(Pic, { pic, w, h, otherwise: createElement("i", { "data-fallback": "true" }, "fallback") }));
}

describe("wiki shelf", () => {
  it("declares and draws all eight section pictures at desk and phone sizes", () => {
    const drawnNames = new Set(entries.drawn ?? []);
    for (const section of SECTIONS) {
      const pic = entries.sections?.[section]?.pic ?? "";
      expect(pic, section).toBe(`section/${section}`);
      expect(drawnNames, section).toContain(pic);
      for (const [w, h] of [[81, 62], [39, 30]] as const) {
        const html = drawn(pic, w, h);
        expect(html, `${section} ${w}x${h}`).toContain(`data-shelf-section="${section}"`);
        if (w < 40) expect(html, `${section} compact`).toContain("lt-shelf-small");
        expect(html, `${section} ${w}x${h}`).toMatch(/<img[^>]+src="[^"]+"/);
        expect(html, `${section} ${w}x${h}`).not.toContain('src=""');
        expect(html, `${section} ${w}x${h}`).toContain('aria-hidden="true"');
        expect(html, `${section} ${w}x${h}`).not.toContain("<style");
      }
    }
  });

  it("hands every other picture back to the shell", () => {
    expect(drawn("card/cowhand", 81, 62)).toContain('data-fallback="true"');
    expect(drawn("glyph:heat", 81, 62)).toContain('data-fallback="true"');
    expect(drawn("section/decks", 81, 62)).toContain('data-fallback="true"');
  });
});
