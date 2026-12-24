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
import { audio } from "../audio.ts";
import { farWords, swingWords } from "../dig.tsx";
import { COMES, feltAt, fliesOut, swungOf } from "../dig-times.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { keepsake } from "../skin/keepsakes.ts";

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

describe("a swing", () => {
  /** Swings one after another at a few of each site's runs, the page before each and the one after it. */
  const swings = SITES.flatMap(([key, act]) =>
    atDigs(key, act, 3).flatMap((first) => {
      let s = first;
      return [0, 1, 2, 3, 4].flatMap((i) => {
        const before = s, near = digPage(before)!.blocks.filter((b) => b.swing !== null);
        if (near.length === 0) return [];
        s = digStep(before, near[(i * 2) % near.length]!.swing!.payload).state;
        return [[before, s] as const];
      });
    }),
  );
  const heardOf = ([before, after]: readonly [GameState, GameState], speed: "normal" | "instant") => {
    const page = (inner: GameState, swung: Model["swung"]) => ({ obs: engine.observe({ inner, row: [] } as unknown as DelveState), shown: null, swung, shell: { back: false, settings: { speed, motion: "lively" } } }) as unknown as Model;
    const swung = swungOf(digPage(before)!, digPage(after)!)!;
    return { swung, heard: audio.model!(page(before, null), page(after, swung)) as readonly { readonly sound: string; readonly after?: number }[] };
  };

  // Regression (2026-12-24, a walk through the game): its gold was counted and heard before the pick came down, and nobody heard the coins, which flew last.
  it("is heard as it is seen: the pick, its blow, and only then what comes of it, each coin as it lands", () => {
    const came = new Set<string>();
    for (const pair of swings) {
      const { swung, heard } = heardOf(pair, "normal"), out = fliesOut(swung), lands = heard.filter((x) => x.sound.endsWith(".lands"));
      expect(heard.slice(0, 2).map((x) => x.sound)).toEqual(["swing.pick", "course.dug"]);
      expect([heard[1]!.after, heard[0]!.after! < swung.hit]).toEqual([swung.hit, true]);
      for (const x of heard.slice(2)) expect(x.after!, x.sound).toBeGreaterThan(swung.hit);
      expect(lands.map((x) => x.sound)).toEqual(Array(Math.min(6, out?.n ?? 0)).fill(`${out?.k}.lands`));
      expect(pair[1].run.gold - pair[0].run.gold).toBe(out?.k === "gold" ? out.n : 0);
      // As long as before at the most: its last coin was with her 605 ms after the blow.
      for (const x of lands) expect(x.after! - swung.hit).toBeLessThanOrEqual(5 * COMES.apart + COMES.ms);
      came.add(swung.gets?.k ?? "nothing");
      const at = heardOf(pair, "instant").heard;
      expect([at[0]!.sound, at.some((x) => x.after !== undefined)]).toEqual(["course.dug", false]);
    }
    expect([...came].sort()).toEqual(expect.arrayContaining(["gold", "keepsake", "nothing", "ore"]));
  });

  // Regression (2026-12-24, a swing filmed): the chest itself flew to her, or the covered dish with a square of ground round it, and never what was in it.
  it("brings a keepsake out of its chest as the keepsake it is", () => {
    const got = swings.flatMap(([before, after]) => (digPage(before)!.got === digPage(after)!.got ? [] : [digPage(after)!.got!]));
    expect(got.length).toBeGreaterThan(0);
    for (const id of got) expect(keepsake(id), id).not.toBeNull();
  });

  it("takes what its stones took, the last of it as the last one strikes", () => {
    const hurt = swings.map((pair) => ({ pair, swung: swungOf(digPage(pair[0])!, digPage(pair[1])!)! })).filter((x) => x.swung.hurts.length > 0);
    expect(hurt.length).toBeGreaterThan(0);
    for (const { pair: [before, after], swung } of hurt) {
      const mends = swung.gets?.k === "hp" ? swung.gets.n : 0;
      expect(swung.hurts.reduce((n, x) => n + x.hp, 0)).toBe(before.run.hp - after.run.hp + mends);
      expect(feltAt(swung)).toBe(swung.hurts.at(-1)!.at);
    }
  });
});
