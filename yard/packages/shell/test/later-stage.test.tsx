// A game's 3D as a part of the script that comes behind the title (cinema/later.tsx): what stands in its place until then,
// and what does when it will not come (2026-12-22).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { holdUntil, later } from "../src/app/later.ts";
import { askFor } from "../src/art/coming.ts";
import { laterPicture, laterStills, laterTheatre } from "../src/cinema/later.tsx";
import type { StageProps, StageTable } from "../src/game.ts";
import { Stage, stagePart } from "../src/stage/Stage.tsx";
import { fixtureTable, scene } from "./stage/fixture.ts";

const TOKENS = { keyline: null, flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" };
const replay = { progress: () => null, setReach: () => {}, setGoing: () => {}, setPlaced: () => {}, subscribe: () => () => {} };

/** The stage's markup in a browser that can draw 3D. */
const drawn = (table: StageTable): string =>
  renderToStaticMarkup(
    createElement(Stage, {
      scene: scene([{ id: "foe" }]),
      table,
      art: { picture: () => null, figure: () => null, standIn: (key: string) => () => `<svg xmlns="http://www.w3.org/2000/svg"><title>${key}</title></svg>` },
      tokens: TOKENS,
      replay,
      motion: () => "full",
      onApi: () => {},
      onPresent: () => {},
    } as unknown as StageProps),
  );

beforeEach(() => {
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
});
afterEach(() => vi.unstubAllGlobals());

const module = { Theatre: () => createElement("canvas", { "data-3d": "" }), Cover: (p: { readonly still: boolean }) => createElement("canvas", { "data-still": String(p.still) }) };

describe("a game's stage in 3D", () => {
  it("is what its fights wait for, and draws them once it is here", async () => {
    const part = later(() => Promise.resolve(module));
    const table: StageTable = { ...fixtureTable(), renderer: laterTheatre(part, (m) => m.Theatre) };
    expect(stagePart(table)).toBe(part);
    const before = drawn(table);
    expect(before).toContain('data-region="stage"');
    expect(before).toContain('data-stage="under"');
    expect(before).not.toContain("data-3d");
    await part.want();
    expect(drawn(table)).toContain("data-3d");
  });

  it("gives way to the 2D stage where it will not come", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const part = later(() => Promise.reject(new Error("the line dropped")), []);
    const table: StageTable = { ...fixtureTable(), renderer: laterTheatre(part, () => () => createElement("canvas", { "data-3d": "" })) };
    expect(await part.want()).toBe(false);
    const html = drawn(table);
    expect(html).toContain('data-region="stage"');
    expect(html).not.toContain("data-3d");
    vi.restoreAllMocks();
  });
});

describe("a picture in 3D over a page's own", () => {
  it("is nothing until it is here", async () => {
    const part = later(() => Promise.resolve(module));
    const Cover = laterPicture(part, (m) => m.Cover);
    expect(renderToStaticMarkup(createElement(Cover, { still: true }))).toBe("");
    await part.want();
    expect(renderToStaticMarkup(createElement(Cover, { still: true }))).toContain('data-still="true"');
  });
});

describe("the cast's small pictures", () => {
  const cast = () => {
    const drawnOnes = new Set<string>();
    const asks: { readonly key: string; readonly told: () => void }[] = [];
    return {
      asks,
      draw: (key: string) => {
        drawnOnes.add(key);
        for (const a of asks) if (a.key === key) a.told();
      },
      stills: { of: (key: string) => (drawnOnes.has(key) ? { url: key } : ("waiting" as const)), ask: (key: string, told: () => void) => (asks.push({ key, told }), () => {}) },
    };
  };

  it("keep their places until the cast is here, then come one by one to whoever asked", async () => {
    const c = cast();
    const part = later(() => Promise.resolve(c));
    const stills = laterStills(part, (m) => m.stills);
    const told = vi.fn();
    stills.ask("moth", told);
    expect(stills.of("moth")).toBe("waiting");
    await part.want();
    expect(c.asks.map((a) => a.key)).toEqual(["moth"]);
    told.mockClear();
    c.draw("moth");
    expect(told).toHaveBeenCalledOnce();
    expect(stills.of("moth")).toEqual({ url: "moth" });
  });

  // Regression (the owner's line, 2026-12-24): the cards of a first fight, drawn under its story, called for the whole of the
  // fight's stage as the story opened, and the story's first picture came 2.3 s later than it could.
  it("call for the cast in its turn: after the story he is about to see, and after what the page itself is drawn with", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("Image", class {});
    let storyIsHere = () => {};
    holdUntil(new Promise<void>((on) => (storyIsHere = on)));
    const fetched = vi.fn(() => Promise.resolve(cast()));
    const picture = askFor("a-door.webp");
    laterStills(later(fetched), (m) => m.stills).ask("moth", () => {});
    const calls: number[] = [];
    for (const then of [() => {}, storyIsHere, picture]) {
      then();
      await vi.advanceTimersByTimeAsync(2000);
      calls.push(fetched.mock.calls.length);
    }
    expect(calls).toEqual([0, 0, 1]);
    holdUntil(Promise.resolve());
    vi.useRealTimers();
  });

  it("are none where no 3D draws, or the cast will not come", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const lost = later(() => Promise.reject(new Error("the line dropped")), []);
    await lost.want();
    expect(laterStills(lost, () => cast().stills).of("moth")).toBe("none");
    vi.stubGlobal("location", { search: "?nowebgl" });
    expect(laterStills(later(() => Promise.resolve(cast())), (m) => m.stills).of("moth")).toBe("none");
    vi.restoreAllMocks();
  });
});
