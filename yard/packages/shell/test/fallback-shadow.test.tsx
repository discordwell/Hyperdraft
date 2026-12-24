// The stage drawn without WebGL (stage/fallback.tsx): the shadow under each figure's feet is an oval, as before, unless
// the game's stage table asks for a square one (`StageTable.shadow`; asked by the trunk's block-world builder, whose
// cubes stood on ovals).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ArtTable, StageScene, StageTable } from "../src/game.ts";
import { StageFallback, stillBox } from "../src/stage/fallback.tsx";
import { tinySkin } from "./fixture/game.tsx";

const scene: StageScene = { rect: { x: 0, y: 0, w: 800, h: 400 }, backdrop: "ground", figures: [{ id: "hero", art: "hero", faces: "right", feet: { x: 200, y: 300 }, height: 200, weight: "medium", kind: "fighter", dark: false }], acting: null, bandTop: null };
const art: ArtTable = { picture: () => null, figure: () => "hero.png", standIn: () => () => "<svg/>" };
const base: StageTable = { poses: () => ["idle"], looks: () => ({ hit: "flash", defeat: "fade" }), backdrop: () => ({ drawn: () => "<svg/>" }), pool: null };

/** The shadow's box: the floor box drawn in the shade's ink at the contact shadow's alpha. */
const shadowOf = (table: StageTable): string => {
  const m = renderToStaticMarkup(createElement(StageFallback, { scene, table, art, tokens: tinySkin.tokens.stage }));
  const tags = [...m.matchAll(/<div style="[^"]*opacity:0\.55[^"]*"/g)].map((x) => x[0]);
  expect(tags).toHaveLength(1);
  return tags[0]!;
};

describe("a figure's shadow on the stage drawn without WebGL", () => {
  it("is an oval by default and when asked", () => {
    expect(shadowOf(base)).toContain("border-radius:50%");
    expect(shadowOf({ ...base, shadow: "oval" })).toContain("border-radius:50%");
  });

  it("is square where the stage table asks for it, as wide and as tall", () => {
    const square = shadowOf({ ...base, shadow: "square" });
    expect(square).toContain("border-radius:0");
    const size = (t: string) => /width:[\d.]+px;height:[\d.]+px/.exec(t.replace(/;border-radius:[^;"]+/, ""))?.[0];
    expect(size(square)).toBe(size(shadowOf(base)));
  });
});

describe("one that lies on the stage drawn without WebGL", () => {
  // Regression (the look at the won fight, 2026-12-24): what struck it was left out with all of the drawing above a line.
  it("is drawn without the outline of what struck it, on the side it is painted on", () => {
    const hole = (drawnFacing: "left" | "right", faces: "left" | "right"): string => {
      const fallen: StageScene = { ...scene, figures: [{ ...scene.figures[0]!, faces, kind: "down", lies: { turn: 0, foot: 0.5, from: -0.5, to: 0.5, cut: [0.1, 0, 0.4, 0, 0.4, 0.3] } }] };
      const m = renderToStaticMarkup(createElement(StageFallback, { scene: fallen, table: base, art: { ...art, drawnFacing: () => drawnFacing }, tokens: tinySkin.tokens.stage }));
      return /clip-path:polygon\(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, (\S+ \S+),/.exec(m)?.[1] ?? m;
    };
    expect([hole("left", "left"), hole("left", "right")]).toEqual(["10.00% 0.00%", "10.00% 0.00%"]);
    expect([hole("right", "left"), hole("right", "right")]).toEqual(["90.00% 0.00%", "90.00% 0.00%"]);
  });
});

describe("a figure's size on the stage drawn without WebGL", () => {
  const f = { feet: { x: 500, y: 300 }, height: 40 };

  // Regression (2026-12-22): the canvas was drawn at the height the scene asks for the figure in it, so a body lying in a
  // box made for one who stands was a tenth of its length.
  it("is its ink's, at the scene's height, whatever room its canvas leaves round it", () => {
    const lying = { top: 860, bottom: 960, feetX: 240, width: 480, height: 960 };
    const at = stillBox(f, { w: 240, h: 480 }, lying, lying);
    const k = at.height / lying.height;
    expect((lying.bottom - lying.top) * k).toBeCloseTo(40, 5);
    expect(at.top + lying.bottom * k).toBeCloseTo(300, 5);
    expect(at.left + lying.feetX * k).toBeCloseTo(500, 5);
  });

  it("keeps its idle's scale in another pose", () => {
    const idle = { top: 100, bottom: 500, feetX: 200, width: 400, height: 500 };
    const down = { top: 400, bottom: 500, feetX: 150, width: 400, height: 500 };
    expect(stillBox(f, null, idle, down).height).toBeCloseTo(stillBox(f, null, idle, idle).height, 5);
  });

  // Regression (2026-12-24): a wagon whose picture has its rider on it stood here as high with him as it is without, so it was as small as the men beside it.
  it("is as much higher as its pictures show more than itself, on the same feet", () => {
    const idle = { top: 0, bottom: 500, feetX: 200, width: 400, height: 500 };
    for (const [canvas, ink] of [[null, idle], [{ w: 240, h: 480 }, null]] as const) {
      const alone = stillBox(f, canvas, ink, ink), ridden = stillBox({ ...f, drawn: 1.7 }, canvas, ink, ink);
      expect(ridden.height).toBeCloseTo(alone.height * 1.7, 5);
      expect(ridden.top + ridden.height).toBeCloseTo(alone.top + alone.height, 5);
    }
  });
});

describe("a backdrop raised on the stage drawn without WebGL", () => {
  // Regression (Last Train's shop, looked at 2026-12-23): the page's shade lay as a flat band under the picture's foot.
  it("has its ground go on to the stage's foot", () => {
    const drawn = (raised?: number) => renderToStaticMarkup(createElement(StageFallback, { scene: { ...scene, figures: [], ...(raised === undefined ? {} : { raised }) }, table: { ...base, backdrop: () => ({ picture: "land" }) }, art: { ...art, picture: () => "land.png" }, tokens: tinySkin.tokens.stage })).match(/<img[^>]*>/g) ?? [];
    const topOf = (img: string): number => Number(/top:(-?[\d.]+)(?:px)?[;"]/.exec(img)![1]);
    expect(drawn().map(topOf)).toEqual([0]);
    const [under, land] = drawn(70);
    expect(topOf(land!)).toBe(-70);
    expect(topOf(under!)).toBe(scene.rect.h - 70);
    expect(under).toContain("scaleY(-1)");
  });
});
