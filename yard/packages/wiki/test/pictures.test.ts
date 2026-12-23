// The wiki's pictures where a game draws them in code (src/pictures.ts `drawnSvg`, `fillPictures` with a drawing): a
// key no final fills takes the game's drawing as an SVG file of its own, at its own shape or a place's.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { drawOf } from "../bin/which-game.ts";
import { checkLinks } from "../src/checks.ts";
import type { Draw } from "../src/pictures.ts";
import { WIKI_DIR, fillPictures, finalsIn } from "../src/pictures.ts";
import { testDir } from "../../tmp/src/test.ts";

/** The first bytes of a WebP: a final that is a picture. */
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBPVP8 ")]);

/** A card keeps its shape at any size; a place's ground follows the size it is drawn at. */
const draw: Draw = (key, { w, h }) => (key.startsWith("bg/") ? `<svg width="${w}" height="${h}" viewBox="0 0 ${w / 4} ${h / 4}"/>` : `<svg width="${w}" height="${h}" viewBox="0 0 52 26"/>`);

const pages = () =>
  new Map([
    ["cards/x.html", '<img data-art="card/the_prize" alt=""><img data-art="card/drawn" alt=""><img data-art="card/drawn" alt="">'],
    ["cases/y.html", '<img data-art="bg/meadow/night" alt="">'],
  ]);

describe("pictures a game draws in code", () => {
  // Regression (the fourth game's W1, 2026-12-21): a game that draws every picture in code and has no final showed an
  // empty frame on every page.
  it("fill each key no final fills, as a file of the site, at its own shape or a place's", () => {
    const dir = testDir("yard-finals-");
    try {
      writeFileSync(join(dir, "card.the_prize.webp"), WEBP);
      const files = pages();
      const art = fillPictures(files, finalsIn(dir), draw);
      expect(files.get("cards/x.html")).toBe('<img src="../art/card.the_prize.webp" data-art="card/the_prize" alt=""><img src="../art/card.drawn.svg" data-art="card/drawn" alt=""><img src="../art/card.drawn.svg" data-art="card/drawn" alt="">');
      expect(files.get("art/card.drawn.svg")).toBe('<svg width="480" height="240" viewBox="0 0 52 26"/>');
      expect(files.get("art/bg.meadow.night.svg")).toBe('<svg width="640" height="360" viewBox="0 0 160 90"/>');
      expect([...art.keys()]).toEqual(["art/card.the_prize.webp"]);
      expect(checkLinks(files, new Set(art.keys())).ok).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // Regression (2026-12-22): the Doorman's page showed an empty frame. The style never painted him, and only a game that
  // draws every picture in code could give the wiki a drawing.
  it("fill the keys a game with finals draws one by one, and leave its others empty", () => {
    const files = pages();
    fillPictures(files, new Map(), undefined, { "card/drawn": "<svg/>" });
    expect(files.get("cards/x.html")).toBe('<img data-art="card/the_prize" alt=""><img src="../art/card.drawn.svg" data-art="card/drawn" alt=""><img src="../art/card.drawn.svg" data-art="card/drawn" alt="">');
    expect(files.get("art/card.drawn.svg")).toBe("<svg/>");
    expect(files.get("cases/y.html")).toBe(pages().get("cases/y.html"));
  });

  it("are taken from the folder of those drawn for the wiki alone too, a list's from the small one where there is one", () => {
    const dir = testDir("yard-finals-");
    try {
      mkdirSync(join(dir, WIKI_DIR));
      for (const name of ["place.meadow", "place.meadow.small", "place.hill"]) writeFileSync(join(dir, WIKI_DIR, `${name}.webp`), WEBP);
      const files = new Map([["cases/index.html", '<span class="pic pic-place pic-tile"><img data-art="place/meadow" alt=""></span><span class="pic pic-place pic-tile"><img data-art="place/hill" alt=""></span>'], ["cases/meadow.html", '<span class="pic pic-place"><img data-art="place/meadow" alt=""></span>']]);
      fillPictures(files, finalsIn(dir));
      expect([...files.values()].map((html) => [...html.matchAll(/src="([^"]*)"/g)].map((m) => m[1]))).toEqual([["../art/place.meadow.small.webp", "../art/place.hill.webp"], ["../art/place.meadow.webp"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("leave a key no final fills empty where the game draws none", () => {
    const files = pages();
    expect(fillPictures(files, new Map()).size).toBe(0);
    expect(files).toEqual(pages());
  });

  // Regression (Mothlight, 2026-12-23): its client hands the page each drawing as an SVG address, not as "no picture", and
  // all 183 frames of its card page stood empty.
  it("are taken from a client that hands them out as SVG addresses, and never where it shows a file", () => {
    const own = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><path d="M0 0H4"/></svg>', address = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(own)}`;
    const from = (shown: string | null): Draw => drawOf({ id: "a-game" }, "a test", { art: { picture: () => shown, standIn: () => () => "<svg/>" } }, {});
    expect(from(address)("card/x", { w: 4, h: 3 })).toBe(own);
    expect(from(null)("card/x", { w: 4, h: 3 })).toBe("<svg/>");
    expect(() => from("/assets/x.webp")("card/x", { w: 4, h: 3 })).toThrow(/shows a picture for card\/x/);
  });
});
