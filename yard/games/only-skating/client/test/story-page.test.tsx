// The story's pages: in a low window each picture is whole, and nothing of it lies under what is said or under a control.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { ScenePicture } from "../../../../packages/shell/src/ui/Frame.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { FINAL_NAMES } from "../art.tsx";
import client from "../index.tsx";
import { INTRO } from "../intro.ts";
import { kerbH } from "../kerb.tsx";
import { underCorner } from "../margins.ts";
import type { Shape } from "../shape.tsx";
import { drawnAs, fallOf, fallPicture } from "../fall.tsx";
import { overPictures } from "../over.tsx";
import { bibleScene, slice } from "../slice.tsx";
import { StoryPage } from "../story-page.tsx";
import { tailH, tailW } from "../way-on.tsx";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }) as unknown as Store<GameShape>;
const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`${w} by ${h} has no box`);
  return b.box;
};

/** Every page of the story: the opening's, over whose tail lie the strips that leave it, and each scene's. */
const pages: readonly { readonly picture: ScenePicture; readonly strips: boolean }[] = [
  ...(INTRO.screens ?? []).map((s) => ({ picture: { picture: s.picture, lines: s.lines.map(introLine) }, strips: true })),
  ...story.scenes.flatMap((s) => bibleScene(s.key)).filter((p) => FINAL_NAMES.includes((p.picture ?? "").replace("/", "."))).map((picture) => ({ picture, strips: false })),
];
/** The ground of the last Rest, which things hang on: no page of the story. */
const NO_PAGE = "scene.a4-rest";

type Edges = { readonly x: number; readonly y: number; readonly to: number; readonly foot: number };
/** Where the page draws its picture and what is said in it. */
function drawn(box: DesignBox, p: { readonly picture: ReturnType<typeof drawnAs>; readonly strips: boolean }): { readonly picture: Edges; readonly said: Edges } {
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(StoryPage, { box, picture: p.picture, n: 0, level: "off", region: "scene-picture", kerb: false, ...(p.strips ? { strips: true as const } : {}), children: null })));
  const edges = (attr: string): Edges => {
    const style = html.match(new RegExp(`${attr}[^>]*style="([^"]*)"`))![1]!, px = (of: string): number => Number(style.match(new RegExp(`(?:^|;)${of}:(-?[0-9.]+)(?:px)?(?:;|$)`))?.[1] ?? NaN);
    return { x: px("left"), y: px("top"), to: px("left") + px("width"), foot: px("top") + px("height") };
  };
  return { picture: edges('data-region="scene-picture"'), said: edges("data-scene-lines") };
}

describe("a picture of the story", () => {
  it("has a page here for every one that was painted", () => {
    const shown = new Set(pages.map((p) => p.picture.picture?.replace("/", ".")));
    expect(FINAL_NAMES.filter((n) => /^(scene|panel)\./.test(n) && n !== NO_PAGE && !shown.has(n))).toEqual([]);
  });

  // Regression (played by thumb at 844 by 390, 2026-12-24): a phone showed the upper 70 % of each and laid the words over
  // the lower part of that. The drawn road, the dome, the hand and DON'T were gone from the third page of the opening, and
  // from the second the hole in the street.
  it("stands whole in a low window, with its words beside it, clear of the signs at the corner and of the way on", () => {
    for (const [w, h] of [[844, 390], [740, 360], [712, 325], [812, 375], [932, 430], [667, 375], [712, 300]] as const) {
      const box = boxOf(w, h, "phone"), W = box.size.w, H = box.size.h - kerbH(box);
      for (const p of pages) {
        const { picture, said } = drawn(box, p), at = `${p.picture.picture} at ${w} by ${h}`, wide = picture.to - picture.x, high = picture.foot - picture.y;
        expect(Math.abs(wide / high - 16 / 9), `${at}: its shape`).toBeLessThan(0.02);
        expect(Math.min(picture.x, picture.y), at).toBeGreaterThanOrEqual(0);
        expect(picture.foot, `${at}: over the kerb`).toBeLessThanOrEqual(H + 1);
        expect(Math.max(wide / W, high / H), `${at}: as large as it can be`).toBeGreaterThan(0.7);
        expect(picture.to, `${at}: under the words`).toBeLessThanOrEqual(said.x);
        expect(picture.to, `${at}: under the way on`).toBeLessThanOrEqual(W - tailW(box) + 1);
        expect(said.to, `${at}: the page's edge`).toBeLessThanOrEqual(W);
        expect(said.foot, `${at}: over the way on`).toBeLessThanOrEqual(box.size.h - tailH(box));
        if (!p.strips) expect(said.y, `${at}: under the signs`).toBeGreaterThanOrEqual(underCorner(W, true));
      }
    }
  });

  // Regression (played by somebody new at 844 by 390, 2026-12-24): the end of the first act was a picture of 60 by 35 points
  // beside "The Town Clock is down", its lower edge under the first card.
  it("is there for every boss who falls, whole and as large as the others, and says he is down", () => {
    const bosses = Object.entries(game.content.enemies).filter(([, e]) => e.role === "boss");
    expect(bosses.length).toBeGreaterThanOrEqual(9);
    for (const [enemy, { name }] of bosses) {
      const fall = fallOf({ enemy, name });
      expect(fall.lines.map((l) => l.text)).toEqual([`${name.charAt(0).toUpperCase()}${name.slice(1)} is down.`]);
      for (const [w, h, form] of [[844, 390, "phone"], [712, 300, "phone"], [1728, 934, "desk"], [1024, 768, "desk"]] as const) {
        const box = boxOf(w, h, form), H = box.size.h - kerbH(box), page = drawnAs(fall, "bg/city/stair", client.art), { picture, said } = drawn(box, { picture: page, strips: false }), at = `${enemy} at ${w} by ${h}`, wide = picture.to - picture.x, high = picture.foot - picture.y;
        expect(high / H, at).toBeGreaterThan(0.7);
        if (page.wide !== undefined) expect(Math.abs(wide / high - page.wide), `${at}: nothing of it is cut`).toBeLessThan(0.02);
        if (form === "phone") expect(picture.to, `${at}: under the words`).toBeLessThanOrEqual(said.x);
        else expect(picture.x, `${at}: in the middle`).toBeCloseTo(box.size.w - picture.to, 0);
      }
    }
  });

  // He has a page of 16 to 9 as soon as its file is there, whatever stood in for it, and it lies as a scene does: cut at its foot and never at its head.
  it("is a boss's own page once that is painted, for the way he fought", () => {
    const painted = (...keys: readonly string[]) => ({ picture: (key: string) => (keys.includes(key) ? `${key}.webp` : null) });
    const was = painted("felled/cook/cut", "felled/giant/print", "felled/lord/cut"), now = painted("felled/cook/cut", "felled/cook", "felled/giant/print", "felled/giant", "felled/lord/cut", "felled/lord_deep");
    expect(["cook", "giant", "lord", "lord_deep"].map((k) => fallPicture(was, k)?.key)).toEqual(["felled/cook/cut", "felled/giant/print", "felled/lord/cut", "felled/lord/cut"]);
    expect(["cook", "giant", "lord", "lord_deep"].map((k) => fallPicture(now, k)?.key)).toEqual(["felled/cook", "felled/giant", "felled/lord/cut", "felled/lord_deep"]);
    const page = drawnAs(fallOf({ enemy: "cook", name: "Suet the Cook" }), "bg/front/trench", now);
    expect(page.picture).toBe("felled/cook");
    for (const [w, h, form] of [[844, 390, "phone"], [1728, 934, "desk"]] as const) {
      const box = boxOf(w, h, form), { picture } = drawn(box, { picture: page, strips: false });
      if (form === "desk") expect([picture.x, picture.to - picture.x]).toEqual([0, box.size.w]);
      else expect((picture.to - picture.x) / (picture.foot - picture.y)).toBeCloseTo(16 / 9, 1);
    }
    expect(client.art.middle!("felled/cook")![1]).toBe(0);
  });

  it("of a boss's fall comes with the blow that felled him, every time, and once", () => {
    const run = { act: 1, map: { stops: [{ id: "x", kind: "last" }], at: "x" } }, reward = { screen: { view: "reward" }, run }, step = { action: { t: "endTurn" }, key: "endTurn", shown: [], before: { screen: { view: "encounter", case: { id: "a1_clock" } }, run }, after: reward } as unknown as Parameters<NonNullable<typeof slice.onStep>>[0];
    const told = new Set(["felled/town_clock|The Town Clock is down."]), over = (local: ReturnType<typeof slice.init>) => overPictures({ obs: reward, shown: null, seam: local.seam ?? null, ending: null, shell: { told } } as unknown as Parameters<typeof overPictures>[0]);
    const fell = slice.onStep!(step, slice.init());
    expect(over(fell).map((p) => p.picture)).toEqual(["felled/town_clock"]);
    const gone = slice.update(fell, { t: "scene", seam: 1 }, reward as never) as typeof fell;
    expect(over(gone)).toEqual([]);
    // Taken back and beaten again, she has seen it.
    expect(over(slice.onStep!(step, gone))).toEqual([]);
  });

  it("fills a desk's page over its kerb", () => {
    const box = boxOf(1728, 934, "desk");
    for (const p of pages) expect(drawn(box, p).picture).toEqual({ x: 0, y: 0, to: box.size.w, foot: box.size.h - kerbH(box) });
  });
});
