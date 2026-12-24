// The page of an event that is dug (2026-12-22; dig.tsx), on a desk and on a phone: every block she reaches is a button of
// a finger's size that says what its swing gives and wakes, and who woke stands by the next fights on the map.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { DigKey } from "../../content/digs.ts";
import { atDigs, digPage, digStep } from "../../test/helpers/dig-site.ts";
import { farWords, swingWords } from "../dig.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";

const FORMS = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
const SITES = [["seam", 1], ["well", 1], ["chalk", 2], ["table", 3], ["sky", 3]] as const satisfies readonly (readonly [DigKey, 1 | 2 | 3])[];

function page(inner: GameState, form: "desk" | "phone", size: { readonly w: number; readonly h: number }): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner, row: [] } as unknown as DelveState);
  const b = boxFor(size, form);
  if (!b.ok) throw new Error(`no ${form} box`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** The buttons on the blocks: the block, whether it may be pressed, and its size. */
const buttons = (markup: string) =>
  [...markup.matchAll(/<button[^>]*data-dig-block="(\d+)"[^>]*>/g)].map(([m, at]) => ({ at: Number(at), shut: / disabled/.test(m), side: Math.min(Number(/width:(\d+(?:\.\d+)?)px/.exec(m)![1]), Number(/height:(\d+(?:\.\d+)?)px/.exec(m)![1])) }));

describe("the page of an event that is dug", () => {
  it.each(FORMS.flatMap(([form, size]) => SITES.map(([key, act]) => ({ form, size, key, act }))))("$key on a $form: each block in reach is a button, at first and after each swing", ({ form, size, key, act }) => {
    let s = atDigs(key, act, 1)[0]!;
    for (let i = 0; i < 4; i++) {
      const v = digPage(s)!;
      const near = v.blocks.flatMap((b, at) => (b.swing === null ? [] : [at]));
      const markup = page(s, form, size);
      const drawn = buttons(markup);
      expect(drawn.map((b) => b.at)).toEqual(near);
      expect(drawn.filter((b) => b.shut || b.side < 44)).toEqual([]);
      expect([...markup.matchAll(/data-first=/g)].length).toBe(i === 0 ? 1 : 0);
      expect(markup).toContain(`data-dig-noise="${v.noise.heard}"`);
      if (near.length === 0) break;
      s = digStep(s, v.blocks[v.first ?? near[0]!]!.swing!.payload).state;
    }
  });

  it("a swing's words name what it gives, what falls and who wakes", () => {
    const words = (key: DigKey, act: 1 | 2 | 3, pick: (kind: string, falls: number) => boolean) => {
      const v = digPage(atDigs(key, act, 1)[0]!)!;
      return swingWords(v, v.blocks.find((b) => b.swing !== null && pick(b.kind, b.swing.falls.length))!);
    };
    expect(words("sky", 3, (_, falls) => falls === 1)).toEqual({ title: "A star", line: "4 roots-metal ore. A loose stone falls on you: 7 health. The swing makes 1 noise." });
    expect(words("chalk", 2, (kind) => kind === "mark").line).toBe("It may hide a mark that says who drew the arrow. The swing makes 1 noise.");
    expect(words("chalk", 2, (kind) => kind === "arrow").line).toMatch(/^As likely as not it is true, and 6 lake-iron ore lies under it\. If not, it is a den: it bites for 12, and what lives there stands in your next fight from its first turn, with \d+ health\. The swing makes 1 noise\.$/);
    expect(words("table", 3, (kind) => kind === "find").line).toMatch(/The swing makes 1 noise\. The next Stone Hound wakes, and stands in your next fight from its first turn, with \d+ health\.$/);
  });

  // A first player (2026-12-22): from afar the Lampstone said only that she must dig to the block beside it.
  it("a find past her reach is said to be what it is said to be from beside it", () => {
    for (const [key, act] of SITES)
      for (const b of digPage(atDigs(key, act, 1)[0]!)!.blocks.filter((x) => x.words !== null && !x.open)) {
        const v = digPage(atDigs(key, act, 1)[0]!)!, far = farWords(b)!;
        expect(far.line).toMatch(/Dig to the block beside it first\.$/);
        if (b.swing !== null && b.either === null && !b.swing.den) expect(swingWords(v, b)).toMatchObject({ title: far.title, line: expect.stringContaining(far.line.replace(/ ?Dig to the block beside it first\.$/, "")) });
      }
    const lamp = digPage(atDigs("seam", 1, 1)[0]!)!.blocks.find((b) => b.is === "lamp")!;
    expect(farWords(lamp)).toEqual({ title: "A Lampstone", line: "It goes into your deck. Dig to the block beside it first." });
    for (const [form, size] of FORMS) expect(page(atDigs("seam", 1, 1)[0]!, form, size)).toContain('aria-label="A Lampstone. It goes into your deck. Dig to the block beside it first."');
  });

  // Regression (2026-12-24): both stood over her plate, lay under it, and pushed the way out off the page.
  it("on a phone, who she woke and what she found stand in the row under her plate", () => {
    const first = atDigs("table", 3, 1)[0]!, dish = digPage(first)!.blocks.find((b) => b.is === "dish")!;
    const markup = page(digStep(first, dish.swing!.payload).state, ...FORMS[1]), row = markup.indexOf("data-dig-row");
    expect(row).toBeGreaterThan(-1);
    for (const it of ["data-next-wait", "data-dig-got"]) expect(markup.indexOf(it), it).toBeGreaterThan(row);
  });

  it.each(FORMS)("on a %s, who she woke stands by each fight that may be next on the map", (form, size) => {
    let s = atDigs("table", 3, 1)[0]!;
    expect(page(s, form, size)).not.toContain("data-next-wait");
    s = digStep(s, digPage(s)!.blocks.find((b) => b.swing !== null)!.swing!.payload).state;
    expect([...page(s, form, size).matchAll(/data-next-wait/g)].length).toBe(1);
    s = digStep(s, digPage(s)!.out.payload).state;
    const map = page(s, form, size);
    expect(map).toContain('data-region="act-map"');
    expect(map).toContain("data-next-wait");
  });
});
