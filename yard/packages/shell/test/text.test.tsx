// How large the words stand, as the player has it (theme/text.ts): every size of the shell's grows, a card's own do not,
// and at the normal one the page is as it is without.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { PlateModel, TextSize } from "../src/game.ts";
import { boxFor } from "../src/layout/screens.ts";
import { parseSettings } from "../src/session/save.ts";
import { PLAN_CSS } from "../../wiki/src/plan/look.ts";
import { METRICS, PHONE, skinCss, skinVars } from "../src/theme/css.ts";
import { TEXT_MORE, asText, sheetAsText, showText, textFactor, textPx, textShown } from "../src/theme/text.ts";
import { Plate } from "../src/ui/plate/Plate.tsx";
import { useTextFactor } from "../src/ui/text-px.ts";
import { FRAME_CSS } from "../src/wiki/frame/css.ts";
import { planAsText } from "../src/wiki/plan-text.ts";
import { tinySkin } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const SIZES: readonly TextSize[] = ["normal", "large", "largest"];
/** What a browser makes of `asText`. */
const drawnAt = (css: string, text: TextSize): number => {
  const [, px, more] = /^calc\(([\d.]+)px \+ ([\d.]+)px \* var\(--text-more, 0\)\)$/.exec(css)!;
  return Number(px) + Number(more) * TEXT_MORE[text];
};

/** As much of a page's root as says how large its words are. */
const rootOf = (at: Map<string, string>): HTMLElement => ({ getAttribute: (k: string) => at.get(k) ?? null, setAttribute: (k: string, v: string) => void at.set(k, v), removeAttribute: (k: string) => void at.delete(k) }) as unknown as HTMLElement;

describe("how large the words stand", () => {
  it("is the same size in a sheet and as a number, and grows with each step", () => {
    for (const px of [11, 13, 15.5, 16, 20, 26]) {
      for (const text of SIZES) expect(drawnAt(asText(px), text)).toBeCloseTo(textPx(px, text));
      expect(SIZES.map((text) => textPx(px, text)).toSorted((a, b) => a - b)).toEqual(SIZES.map((text) => textPx(px, text)));
      expect(textPx(px, "normal")).toBe(px);
    }
    expect(textPx(16, "largest") / 16).toBeCloseTo(1.3);
  });

  it("is one factor for a page the shell does not draw, 1 at the normal size, and the words such a page draws by it stand as large as the shell's", () => {
    expect(SIZES.map(textFactor)).toEqual([1, 1.15, 1.3]);
    for (const text of SIZES) for (const px of [11, 16, 26]) expect(px + Math.min(px, 16) * (textFactor(text) - 1)).toBeCloseTo(textPx(px, text));
    const Told = () => createElement("i", null, useTextFactor());
    for (const text of SIZES) {
      const { store } = testStore();
      store.setSettings({ text });
      expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Told)))).toBe(`<i>${textFactor(text)}</i>`);
    }
    expect(renderToStaticMarkup(createElement(Told))).toBe("<i>1</i>");
  });

  it("moves every size of the shell's but a title's, on a desk and on a phone, and none on a card", () => {
    const vars = skinVars(tinySkin), css = skinCss(tinySkin);
    for (const [k, px] of Object.entries(METRICS.fontSize)) expect(vars[`--fs-${k}`]).toBe(k === "title" ? `${px}px` : asText(px));
    for (const [k, px] of Object.entries(METRICS.deskSize)) expect(css).toContain(`--fs-${k}: ${asText(px)}`);
    const onCard = [...css.matchAll(/^:root\[data-text\] .*\.card \{(.*)\}$/gm)].map((m) => m[1]!);
    expect(onCard).toHaveLength(2);
    for (const k of Object.keys(METRICS.fontSize)) expect(onCard[0]).toMatch(new RegExp(`--fs-${k}: [\\d.]+px;`));
    expect(onCard.join()).not.toContain("calc");
  });

  it("moves every size the wiki's sheet writes in px, whichever way it writes it", () => {
    expect(sheetAsText(".a { font-size: 19px; margin: 4px; } .b { font: 600 16px/1 var(--b); } .c { font: var(--w) 17px/1.35 var(--b); padding: 2px; }")).toBe(
      `.a { font-size: ${asText(19)}; margin: 4px; } .b { font: 600 ${asText(16)}/1 var(--b); } .c { font: var(--w) ${asText(17)}/1.35 var(--b); padding: 2px; }`,
    );
    expect(sheetAsText("@media (hover: hover) { .a b { font-size: 12px; } .a { font-size: 12px; } }", /\.a b\b/)).toBe(`@media (hover: hover) { .a b { font-size: 12px; } .a { font-size: ${asText(12)}; } }`);
    expect(sheetAsText(FRAME_CSS)).not.toMatch(/font-size: ?[\d.]+px|font: [^;(]*[\d.]+px|font: var\([\w-]+\) [\d.]+px/);
  });

  it("is said on the page while it is not the normal one, and read there", () => {
    const at = new Map<string, string>(), root = rootOf(at);
    expect([showText("largest", root), textShown(root)]).toEqual([true, "largest"]);
    expect([...at]).toEqual([["data-text", "largest"]]);
    expect(showText("largest", root)).toBe(false);
    showText("normal", root);
    expect([at.size, textShown(root)]).toEqual([0, "normal"]);
  });

  // Regression (a stranger on a phone, 2026-12-24): with the text at Largest the page of plans stayed as it was, a page of its own in a frame.
  it("moves every size on the page of plans, whose sheets come in bare px, and leaves them alone at the normal one", () => {
    const own = ".pl-in .pl-tabs { font: 700 20px/1 var(--pl-head); }", sheets = [PLAN_CSS, own].map((textContent) => ({ textContent })), at = new Map<string, string>(), more = new Map<string, string>();
    const page = { documentElement: Object.assign(rootOf(at), { hasAttribute: (k: string) => at.has(k), style: { setProperty: (k: string, v: string) => void more.set(k, v) } }), querySelectorAll: () => sheets } as unknown as Document;
    planAsText(page, textFactor("normal"));
    expect([sheets[0]!.textContent === PLAN_CSS, sheets[1]!.textContent]).toEqual([true, own]);
    planAsText(page, textFactor("largest"));
    expect(sheets.map((s) => s.textContent).join("\n")).not.toMatch(/font-size: ?[\d.]+px|font: [^;(]*[\d.]+px/);
    expect([sheets[1]!.textContent, Number(more.get("--text-more"))]).toEqual([`.pl-in .pl-tabs { font: 700 ${asText(20)}/1 var(--pl-head); }`, expect.closeTo(TEXT_MORE.largest)]);
    // Another size chosen while it stands is one number, and its sheets are not written twice.
    const was = sheets.map((s) => s.textContent);
    planAsText(page, textFactor("large"));
    expect([sheets.map((s) => s.textContent), Number(more.get("--text-more"))]).toEqual([was, expect.closeTo(TEXT_MORE.large)]);
  });

  it("is kept, and one that is none is the normal one", () => {
    expect(parseSettings({ text: "largest" }).text).toBe("largest");
    for (const text of [undefined, "huge", 2]) expect(parseSettings({ text }).text).toBe("normal");
  });

  it.each(["desk", "phone"] as const)("draws the least words of a plate larger, on a %s", (form) => {
    const fit = boxFor(form === "desk" ? { w: 1440, h: 900 } : { w: 844, h: 390 }, form);
    if (!fit.ok) throw new Error("no box");
    const plate: PlateModel = { figure: "foe", hp: 20, maxHp: 30, block: 0, owner: "enemy", statuses: [{ glyph: "guard", n: 2, tip: "Two." }], intent: null };
    const least = (text: TextSize) => {
      const { store } = testStore();
      store.setSettings({ text });
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: fit.box }, createElement(Plate, { plate, name: "The foe", u: 0.6 }))));
      return Math.min(...[...html.matchAll(/font-size:([\d.]+)px/g)].map((m) => Number(m[1])));
    };
    const normal = form === "desk" ? METRICS.deskSize.xs : PHONE.text;
    for (const text of SIZES) expect(least(text)).toBeGreaterThanOrEqual(textPx(normal, text) - 0.01);
  });
});
