// A picture on its way shows the drawing that stands in for it (ui/Art.tsx, the stage's own drawing in the page), so a
// frame is never empty. Regression (2026-12-22): on the owner's line, 60 to 90 KB a second, a scene and a hand of cards
// stood as empty boxes for 14 seconds.

import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { asking, forgetComing, hasLanded, keep, keepStills } from "../src/art/coming.ts";
import { useEarlyPainting } from "../src/art/use-coming.ts";
import type { ArtTable, GameShape, StageTable } from "../src/game.ts";
import { StageFallback, StageUnder } from "../src/stage/fallback.tsx";
import { Art } from "../src/ui/Art.tsx";
import { fixtureTable, scene } from "./stage/fixture.ts";

const art: ArtTable = {
  picture: (key) => (key === "card/none" ? null : `${key}.webp`),
  middle: (key) => (key === "card/leap" ? [0.75, 0.5] : null),
  figure: (a, pose) => (a === "duelist" ? `${a}.${pose}.webp` : null),
  standIn: (key) => (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"><title>${key}</title></svg>`,
};
const TOKENS = { keyline: null, flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" };

const shown = (key: string, given: Partial<ComponentProps<typeof Art>> = {}) =>
  renderToStaticMarkup(
    <StoreContext.Provider value={{ game: { art } } as unknown as Store<GameShape>}>
      <Art artKey={key} w={100} h={50} {...given} />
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

  // Regression (filmed, 2026-12-23): the first hand of a new run stood a frame with five empty pictures, all of them loaded.
  it("is decoded within the frame that first draws it once it is here, and in its own time while it comes", () => {
    expect(shown("card/ram")).not.toContain("decoding=");
    hasLanded("card/ram.webp");
    expect(shown("card/ram")).toContain('decoding="sync"');
  });

  // Regression (filmed, 2026-12-23): half a minute after a hand was last seen the browser had let its pictures go.
  it("is kept once it was drawn, until many others were drawn after it", () => {
    const got: string[] = [];
    vi.stubGlobal("Image", class { set src(url: string) { got.push(url); } });
    for (const url of ["ram.webp", "ewe.webp", "ram.webp", "data:image/png;base64,AA=="]) keep(url);
    expect(got).toEqual(["ram.webp", "ewe.webp"]);
    for (let i = 0; i < 100; i++) keep(`${i}.webp`);
    keep("99.webp");
    keep("ram.webp");
    expect(got.slice(102)).toEqual(["ram.webp"]);
  });

  it("keeps the picture's own middle in a frame that cuts it, on its way and once it is here", () => {
    keepStills({ "card/leap.webp": "data:image/webp;base64,AA==" });
    expect(shown("card/leap")).toContain("background-position:75% 50%");
    hasLanded("card/leap.webp");
    expect(shown("card/leap")).toContain("object-position:75% 50%");
    expect(shown("card/leap", { style: { objectPosition: "50% 0%" } })).toContain("object-position:50% 0%");
  });

  // Regression (2026-12-22): on that line a title's hero stood as a rough drawing for nine seconds.
  it("stands in its own small copy where the page was opened with one, as the picture will lie in its frame", () => {
    keepStills({ "card/ram.webp": "data:image/webp;base64,AA==" });
    const m = shown("card/ram", { fit: "contain", style: { objectPosition: "50% 100%" } });
    expect(m).toContain("object-position:-200vw 0;background-image:url(&quot;data:image/webp;base64,AA==&quot;);background-size:contain;background-position:50% 100%;background-repeat:no-repeat");
    expect(m).not.toContain(drawingOf("card/ram"));
    expect(shown("card/ram")).toContain("background-size:cover;background-position:50% 50%");
    expect(shown("card/ewe")).toContain(drawingOf("card/ewe"));
    hasLanded("card/ram.webp");
    expect(shown("card/ram")).not.toContain("background-image");
  });

  it("leaves a drawing with no picture as it was", () => {
    const m = shown("card/none");
    expect(m).toContain('data-art-status="drawn"');
    expect(m).not.toContain("data-art-coming");
  });
});

describe("a scene painted in code", () => {
  const paint = (shape: number) => ({ w: Math.round(10 * shape), h: 10, rgb: new Uint8Array(3) });
  const Scene = () => <canvas style={useEarlyPainting("gate", paint, { x: 0.75, y: 1 })} />;

  it("wears its small copy where the page has one, and nothing where its canvas is painted", () => {
    const names: string[] = [];
    const bare = asking({ picture: () => {}, painting: (name, p) => names.push(`${name} ${p().w}x${p().h}`) }, () => renderToStaticMarkup(<Scene />));
    expect(bare).toBe("<canvas></canvas>");
    expect(names).toEqual(["gate 22x10"]);
    keepStills({ gate: "data:image/webp;base64,AA==" });
    expect(renderToStaticMarkup(<Scene />)).toContain("background-image:url(&quot;data:image/webp;base64,AA==&quot;);background-size:cover;background-position:75% 100%");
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
