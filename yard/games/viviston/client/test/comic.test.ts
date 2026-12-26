// The comic over a slow line. Regressions (reported 2026-12-26): the first page of the intro stood there as the rough drawing its painting was made after, and the painting never came in; and after Skip the title stood there again for up to ten seconds.
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts comic

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { INTRO } from "../../story/comic/intro.ts";
import { drawn, nameOf } from "../comic/draw.ts";
import { stand } from "../comic/stand/pictures.ts";

/** The pictures on their way: each comes when it is told to. */
const line = new Map<string, () => void>();
vi.mock("../comic/small.ts?sheets", () => ({ default: [{ url: "copies.webp", of: "1.1 0 0 72 96 1200 1600;1.1.a 0 0 72 96 1200 1600" }] }));
beforeAll(() => { vi.stubGlobal("Image", class { src = ""; naturalWidth = 1200; naturalHeight = 1600; decode(): Promise<void> { return new Promise((done) => line.set(this.src, done)); } }); });
afterAll(() => vi.unstubAllGlobals());

const { artOf, onComing, ready } = await import("../comic/art.ts"), { album, closeAlbum, gone, openAlbum } = await import("../comic/album.ts");
const names = INTRO.flatMap((page) => page.panels.flatMap(({ picture: { of, lays = [] } }) => [of, ...lays.map(nameOf)]));

describe("a page of the comic whose paintings are on their way", () => {
  it("shows nothing of the roughs they were painted after", () => {
    for (const name of new Set(names)) { const it = artOf(name), rough = stand(name)?.svg; if (it !== null && "svg" in it && rough !== undefined) expect(it.svg, name).not.toContain(rough); }
  });
  it("keeps the place of each, tells as it comes, and has it then", async () => {
    const page = INTRO[0]!, [of] = [page.panels[0]!.picture.of], told = vi.fn(), stop = onComing(told), here = ready(page);
    expect(drawn(page, { art: artOf })).toContain(`data-comes="${of}"`);
    for (const lands of line.values()) lands();
    await here; stop();
    expect(told).toHaveBeenCalled();
    expect(artOf(of)).toHaveProperty("url");
  });
});

describe("the last page that was read", () => {
  it("stays over the title until what comes after it stands there", () => {
    const then = vi.fn(); openAlbum({ pages: INTRO, why: "tells", on: "Begin", stays: true, then });
    closeAlbum(); closeAlbum();
    expect(then).toHaveBeenCalledTimes(1);
    expect(album()).not.toBeNull();
    gone();
    expect(album()).toBeNull();
  });
  it("goes at once where nothing comes after it", () => { openAlbum({ pages: INTRO, why: "again", on: "Close" }); closeAlbum(); expect(album()).toBeNull(); });
});
