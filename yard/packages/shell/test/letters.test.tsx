// How small a desk's page writes. Filmed 2026-12-23: in ten games the words that matter were the smallest on a card, in
// small capitals, and what a note or a plate said beside its first number stood at 12 to 14 px.

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import { BoxContext } from "../src/app/box.ts";
import { boxFor } from "../src/layout/screens.ts";
import type { DesignBox } from "../src/game.ts";
import { METRICS, skinCss } from "../src/theme/css.ts";
import { CARD_CSS } from "../src/ui/card/style.ts";
import { HpNumbers } from "../src/ui/plate/PlateParts.tsx";
import { tinySkin } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

/** The window the films are made in, and a phone held sideways. */
const box = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(b.reason);
  return b.box;
};
const DESK = box(1728, 934, "desk");
const BOXES = { desk: DESK, phone: box(844, 390, "phone") } as const;
const small = (css: string, name: string): number => Number(new RegExp(`${name}: (?:calc\\()?([\\d.]+)px`).exec(css)![1]);

describe("the letters of a desk's page", () => {
  it("are 16 px or more in a window 1728 wide, down to the smallest that is read", () => {
    const desk = /\[data-form="desk"\] \{[^}]*\}/.exec(skinCss(tinySkin))![0];
    for (const name of ["--fs-xs", "--fs-sm"]) expect(small(desk, name) * DESK.scale, name).toBeGreaterThanOrEqual(16);
  });

  // Seen on a phone's wiki, 2026-12-24: the field one asks in had the browser's own letters.
  it("are the page's own in a field one writes in", () => {
    expect(skinCss(tinySkin)).toMatch(/^input, textarea \{ font-family: inherit; \}/m);
  });

  it("write a rule's word as large as the sentence it is in, and bold", () => {
    const word = /^\.kw \{[^}]*\}/m.exec(CARD_CSS)![0];
    expect(word).toMatch(/font-weight: [67]00/);
    expect(word).not.toMatch(/caps|font-size/);
  });

  it("keep a plate's second number readable on a desk, and a phone's or a skin's own as it was", () => {
    const most = (form: "desk" | "phone", least?: number): number => {
      const skin = { ...tinySkin, tokens: { ...tinySkin.tokens, plate: { ...tinySkin.tokens.plate, ...(least === undefined ? {} : { least }) } } };
      const html = renderToStaticMarkup(<StoreContext.Provider value={Object.assign(testStore().store, { skin }) as never}><BoxContext.Provider value={BOXES[form]}><HpNumbers figure="hero" hp={7} max={70} u={0.8} /></BoxContext.Provider></StoreContext.Provider>);
      return Number(/hero\.maxHp"[^>]*font-size:([\d.]+)px/.exec(html)![1]);
    };
    expect(most("desk")).toBe(METRICS.deskSize.xs);
    expect(most("desk", 18)).toBe(18);
    expect(most("phone")).toBe(12);
  });
});
