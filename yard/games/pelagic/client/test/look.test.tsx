import { describe, expect, it } from "vitest";
import { p } from "../../skin/palette.ts";
import { skins } from "../skin.tsx";
const mat = skins.skins[0];

function luminance(hex: string) {
  const linear = (at: number) => {
    const c = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  };
  return .2126 * linear(1) + .7152 * linear(3) + .0722 * linear(5);
}

it("keeps the text on each fill at WCAG AA contrast", () => {
  const t = mat.tokens;
  const owners = Object.values(t.plate.health);
  expect(new Set([...owners, p.leaf, p.heat, p.drift]).size).toBe(owners.length + 3);
  const pairs = [t.button, t.tip, t.chip, t.plate, t.hot, t.card, t.card.back, t.frame!.caption,
    { fill: t.paper, text: t.onPaper }, { fill: t.ground, text: t.paper },
    { fill: t.frame!.page, text: t.paper }, { fill: t.ink, text: t.paper },
    ...Object.values(t.plate.health).map(text => ({ fill: t.plate.fill, text })),
    ...Object.values(t.card.rarity).map(text => ({ fill: t.card.fill, text }))];
  for (const { fill, text } of pairs) {
    const a = luminance(fill), b = luminance(text);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    expect(ratio, text + " on " + fill).toBeGreaterThanOrEqual(4.5);
  }
});

describe("the 3D stage where WebGL2 makes no context (the slice's p1 fixer, 2026-12-20)", () => {
  it("is known before the stage is made, so the animals are drawn flat there and no page goes without them (LN2038, LN2049)", async () => {
    // Regression (T7 r2's looker-rules, finding 1): with WebGL switched off the class still stands on the window, the
    // stage was asked for a context it never got, and the fight showed no figure. test/hands.browser.ts plays such a page.
    const { makesWebgl2, forgetWebgl2 } = await import("../../skin/theatre.ts");
    const was = (globalThis as { document?: unknown }).document;
    const withContext = (gl: unknown) => ({ createElement: () => ({ getContext: () => gl }) });
    try {
      for (const [gl, made] of [[null, false], [{ getExtension: () => null }, true]] as const) {
        (globalThis as { document?: unknown }).document = withContext(gl);
        forgetWebgl2();
        expect(makesWebgl2()).toBe(made);
      }
    } finally {
      (globalThis as { document?: unknown }).document = was;
      forgetWebgl2();
    }
  });
});
