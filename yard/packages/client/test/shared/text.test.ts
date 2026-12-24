// How large the words stand, as he has it (Settings' TEXT; the owner, 2026-12-24): the shell's three sizes, kept with the
// other settings and live at once. A sign and its number keep their size.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Settings } from "../../src/run/Settings.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import { skinCss, skinVars } from "../../src/shared/theme/css.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import type { TextSize } from "../../src/shared/theme/text.ts";
import { TEXT_CSS, asText, asTextOf, setText, textPx, textSizeOf, useTextFactor } from "../../src/shared/theme/text.ts";
import { frameAt, phoneFrame } from "../encounter/helpers.ts";
import { testStore } from "./store-runs.ts";

const SIZES: readonly TextSize[] = ["normal", "large", "largest"];
afterEach(() => setText("normal"));

describe("how large he has the words", () => {
  it("is one of the shell's three, and what was kept as anything else is the normal one", () => {
    expect(SIZES.map((t) => textPx(16, t))).toEqual([16, 18.4, 20.8]);
    expect(SIZES.map(textSizeOf)).toEqual(SIZES);
    expect([undefined, null, "huge", 2, "toString"].map(textSizeOf)).toEqual(["normal", "normal", "normal", "normal", "normal"]);
  });

  it("is the setting's as soon as it is picked, and said to the page's sheets by the root", () => {
    const Told = () => createElement("i", null, useTextFactor());
    const { store } = testStore();
    for (const [text, factor] of [["large", 1.15], ["largest", 1.3], ["normal", 1]] as const) {
      store.setSettings({ text });
      expect(store.getSnapshot().settings.text).toBe(text);
      expect(renderToStaticMarkup(createElement(Told))).toBe(`<i>${factor}</i>`);
    }
    expect(TEXT_CSS).toBe(':root[data-text="large"] { --text-more: 0.15; }\n:root[data-text="largest"] { --text-more: 0.3; }');
    expect(asTextOf(20)).toBe("(20 + 16 * var(--text-more, 0))");
  });

  it.each([["desk", frameAt(1728, 934)], ["phone", phoneFrame()]] as const)("is a row of three in Settings, the one he has pressed in, on a %s", (_, frame) => {
    const { store } = testStore();
    store.setSettings({ text: "large" });
    const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frame }, createElement(Settings))));
    const row = [...page.matchAll(/<button[^>]*data-setting="text-(\w+)"[^>]*>([^<]*)</g)].map(([all, v, says]) => [v, says, /aria-checked="true"/.test(all)]);
    expect(row).toEqual([["normal", "NORMAL", false], ["large", "LARGE", true], ["largest", "LARGEST", false]]);
  });

  it("moves every size the page's words are set in by name, and neither a number's nor a title's", () => {
    const vars = skinVars(skin), sizes = Object.entries(vars).filter(([k]) => k.startsWith("--fs-"));
    expect(sizes.length).toBeGreaterThan(5);
    expect(sizes.filter(([, size]) => !size.includes("--text-more")).map(([k]) => k).sort()).toEqual(["--fs-num", "--fs-title"]);
    expect(vars["--fs-md"]).toBe(asText(skin.fontSize.md));
    expect(skinCss(skin)).toContain(TEXT_CSS);
  });
});
