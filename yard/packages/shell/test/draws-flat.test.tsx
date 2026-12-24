// Who draws the fight where there is no WebGL2 (stage/Stage.tsx): the shell's 2D stage in place of a game's own, unless
// that stage says it draws flat too (`StageTable.drawsFlat`).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ArtTable, StageProps, StageScene, StageTable } from "../src/game.ts";
import { stageGaveUp, useOwnStage } from "../src/cinema/available.ts";
import { Stage } from "../src/stage/Stage.tsx";
import { tinySkin } from "./fixture/game.tsx";

const scene: StageScene = { rect: { x: 0, y: 0, w: 800, h: 400 }, backdrop: "ground", figures: [{ id: "hero", art: "hero", faces: "right", feet: { x: 200, y: 300 }, height: 200, weight: "medium", kind: "fighter", dark: false }], acting: null, bandTop: null };
const art: ArtTable = { picture: () => null, figure: () => "hero.png", standIn: () => () => "<svg/>" };
const table: StageTable = { renderer: () => createElement("i", { "data-own-stage": "" }), poses: () => ["idle"], looks: () => ({ hit: "flash", defeat: "fade" }), backdrop: () => ({ drawn: () => "<svg/>" }), pool: null };

const ownDraws = (t: StageTable): boolean => {
  const replay = { progress: () => null, setReach: () => undefined, setGoing: () => undefined, setPlaced: () => undefined, subscribe: () => () => undefined };
  const props = { scene, table: t, art, tokens: tinySkin.tokens.stage, scale: 1, form: "desk", motion: () => "full", clock: { now: () => 0, loop: () => undefined, frozen: () => true }, replay, onApi: () => undefined, onPresent: () => undefined } as unknown as StageProps;
  return renderToStaticMarkup(createElement(Stage, props)).includes("data-own-stage");
};

afterEach(() => vi.unstubAllGlobals());

describe("a game's own stage with no WebGL2, or on a page opened with ?nowebgl", () => {
  it("gives way to the 2D stage, and draws where it says it draws flat", () => {
    // Regression (2026-12-22): a game whose places to drag a figure to are its stage's, which draws flat, showed the 2D
    // stage there: small figures, and nothing to drag one to.
    for (const [search, webgl2] of [["?nowebgl", true], ["", false]] as const) {
      vi.stubGlobal("location", { search });
      vi.stubGlobal("WebGL2RenderingContext", webgl2 ? class {} : undefined);
      expect(ownDraws(table), `${search} ${webgl2}`).toBe(false);
      expect(ownDraws({ ...table, drawsFlat: true }), `${search} ${webgl2}, flat`).toBe(true);
    }
    vi.stubGlobal("location", { search: "" });
    vi.stubGlobal("WebGL2RenderingContext", class {});
    expect(ownDraws(table)).toBe(true);
  });

  it("is told to the page once it gave up, so the page draws what it had left to that stage", () => {
    vi.stubGlobal("location", { search: "" });
    vi.stubGlobal("WebGL2RenderingContext", class {});
    const Page = () => createElement("i", null, String(useOwnStage()));
    expect(renderToStaticMarkup(createElement(Page))).toBe("<i>true</i>");
    stageGaveUp();
    expect(renderToStaticMarkup(createElement(Page))).toBe("<i>false</i>");
  });
});
