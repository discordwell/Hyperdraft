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
import { FINAL_NAMES } from "../art.tsx";
import client from "../index.tsx";
import { INTRO } from "../intro.ts";
import { kerbH } from "../kerb.tsx";
import { underCorner } from "../margins.ts";
import type { Shape } from "../shape.tsx";
import { bibleScene } from "../slice.tsx";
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
function drawn(box: DesignBox, p: (typeof pages)[number]): { readonly picture: Edges; readonly said: Edges } {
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

  it("fills a desk's page over its kerb", () => {
    const box = boxOf(1728, 934, "desk");
    for (const p of pages) expect(drawn(box, p).picture).toEqual({ x: 0, y: 0, to: box.size.w, foot: box.size.h - kerbH(box) });
  });
});
