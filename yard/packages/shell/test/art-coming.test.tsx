// A picture on its way shows the drawing that stands in for it (ui/Art.tsx, the stage's own drawing in the page), so a
// frame is never empty. Regression (2026-12-22): on the owner's line, 60 to 90 KB a second, a scene and a hand of cards
// stood as empty boxes for 14 seconds.

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { forgetComing, hasLanded } from "../src/art/coming.ts";
import type { ArtTable, GameShape, StageTable } from "../src/game.ts";
import { StageFallback, StageUnder } from "../src/stage/fallback.tsx";
import { Art } from "../src/ui/Art.tsx";
import { fixtureTable, scene } from "./stage/fixture.ts";

const art: ArtTable = {
  picture: (key) => (key === "card/none" ? null : `${key}.webp`),
  figure: (a, pose) => (a === "duelist" ? `${a}.${pose}.webp` : null),
  standIn: (key) => (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"><title>${key}</title></svg>`,
};
const TOKENS = { keyline: null, flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" };

const shown = (key: string) =>
  renderToStaticMarkup(
    <StoreContext.Provider value={{ game: { art } } as unknown as Store<GameShape>}>
      <Art artKey={key} w={100} h={50} />
    </StoreContext.Provider>,
  );
const drawingOf = (key: string) => encodeURIComponent(`<title>${key}</title>`);

beforeEach(() => {
  forgetComing();
  vi.stubGlobal("Image", class {});
});
afterEach(() => vi.unstubAllGlobals());

describe("a picture on its way", () => {
  it("is asked for at once, its drawing in its frame and nothing half come drawn over it", () => {
    const m = shown("card/ram");
    expect(m).toContain('src="card/ram.webp"');
    expect(m).toContain('data-art-status="real"');
    expect(m).toContain("data-art-coming");
    expect(m).toContain(drawingOf("card/ram"));
    expect(m).toContain("object-position:-200vw 0");
  });

  it("is drawn alone from the first frame once it is here", () => {
    hasLanded("card/ram.webp");
    const m = shown("card/ram");
    expect(m).toContain('src="card/ram.webp"');
    expect(m).not.toContain("data-art-coming");
    expect(m).not.toContain("background-image");
    expect(m).not.toContain("object-position");
  });

  it("leaves a drawing with no picture as it was", () => {
    const m = shown("card/none");
    expect(m).toContain('data-art-status="drawn"');
    expect(m).not.toContain("data-art-coming");
  });
});

describe("the stage while its pictures come", () => {
  const table: StageTable = { ...fixtureTable(), backdrop: () => ({ picture: "bg/road" }) };
  const parts = { scene: scene([{ id: "foe" }]), table, art, tokens: TOKENS };

  it.each([
    ["the drawing under the canvas", <StageUnder key="u" {...parts} figures />],
    ["the stage without WebGL", <StageFallback key="f" {...parts} />],
  ])("stands the place's and the figures' drawings in their places: %s", (_, stage) => {
    const m = renderToStaticMarkup(stage);
    expect(m).toContain('src="bg/road.webp"');
    expect(m).toContain(drawingOf("bg/road"));
    // The hero and the foe, each drawn by its stand-in, none by a picture that is not here.
    expect(m.match(/data-figure=/g)).toHaveLength(2);
    expect(m).not.toContain("duelist.idle.webp");
    expect(m.includes(drawingOf("duelist")) || m.includes("<title>duelist</title>")).toBe(true);
  });
});
