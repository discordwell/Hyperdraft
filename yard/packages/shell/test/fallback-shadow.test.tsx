// The stage drawn without WebGL (stage/fallback.tsx): the shadow under each figure's feet is an oval, as before, unless
// the game's stage table asks for a square one (`StageTable.shadow`; asked by the trunk's block-world builder, whose
// cubes stood on ovals).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ArtTable, StageScene, StageTable } from "../src/game.ts";
import { StageFallback } from "../src/stage/fallback.tsx";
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
