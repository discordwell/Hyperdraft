// The wiki's pictures where a game draws them in code (src/pictures.ts `drawnSvg`, `fillPictures` with a drawing): a
// key no final fills takes the game's drawing as an SVG file of its own, at its own shape or a place's.

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { keptBy } from "../bin/kept.ts";
import { drawOf, smallOf } from "../bin/which-game.ts";
import { checkLinks } from "../src/checks.ts";
import type { Draw } from "../src/pictures.ts";
import { WIKI_DIR, carried, cellsPicture, fillPictures, finalsIn, inCells } from "../src/pictures.ts";
import { rolls } from "../src/plan/odds.ts";
import { encodePng } from "../../shell/node/icons.ts";
import { sizeOf } from "../../shell/node/pictures.ts";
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

  // 2026-12-23: Four Dollars' front page showed 24 paintings of 60 to 195 KB each, 70 pixels wide.
  it("are a small copy of a painting in a thumb's frame and the plan's, and the painting anywhere else", async () => {
    const dir = testDir("yard-finals-");
    try {
      const [push, hill] = [join(dir, "card.push.png"), join(dir, "place.hill.webp")];
      const seed = rolls(7);
      writeFileSync(push, encodePng(600, 450, Uint8Array.from({ length: 600 * 450 * 3 }, () => Math.floor(seed() * 256))));
      for (const f of [hill, join(dir, "place.hill.small.webp")]) writeFileSync(f, WEBP);
      const frame = (cls: string, key: string): string => `<span class="pic ${cls}"><img data-art="${key}" alt=""></span>`;
      const files = new Map([["index.html", ["pic-thumb", "pic-tile", "pic-plan", "pic-hero"].map((cls) => frame(cls, "card/push")).join("") + frame("pic-thumb pic-place", "place/hill")]]);
      const art = fillPictures(files, finalsIn(dir));
      expect([...files.get("index.html")!.matchAll(/src="([^"]*)"/g)].map((m) => m[1])).toEqual(["art/card.push.small.webp", "art/card.push.png", "art/card.push.small.webp", "art/card.push.png", "art/place.hill.small.webp"]);
      expect([...art]).toEqual([["art/card.push.small.webp", push], ["art/card.push.png", push], ["art/place.hill.small.webp", join(dir, "place.hill.small.webp")]]);
      const cache = join(dir, "cache"), made = await Promise.all([...art].map(([path, from]) => carried(path, from, cache)));
      expect(made.slice(1)).toEqual([...art.values()].slice(1));
      // Where there is no ffmpeg it is the painting.
      if (made[0] !== push) expect(sizeOf(made[0]!)).toEqual({ w: 240, h: 180 });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // 2026-12-23, over a slow line: two places on Delve!'s front page were 37 KB each, shown 70 pixels wide.
  it("go as one picture of their cells where they fill their grid with runs of them, in the frame they had", () => {
    const head = '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 4 2" preserveAspectRatio="none">';
    const runs = (last: string): string => `${head}<path fill="#112233" d="M0 0h3v1H0ZM1 1h1v1H1Z"/><path fill="#aabbcc" d="M3 0h1v1H3ZM0 1h1v1H0Z${last}"/></svg>`;
    const whole = runs("M2 1h2v1H2Z"), [a, b] = ["#112233", "#aabbcc"];
    const files = new Map([["cases/y.html", '<img data-art="bg/meadow/night" alt="">']]);
    fillPictures(files, new Map(), () => whole);
    const cells = /<image .*$/.exec(cellsPicture({ w: 4, h: 2, pixels: [a, a, a, b, b, a, b, b] }, { w: 1, h: 1 }))![0];
    expect(files.get("art/bg.meadow.night.svg")).toBe(`${head}${cells}`);
    // One with a cell left open, or with anything else in it, stays the drawing it is.
    for (const other of [runs(""), runs("M2 1h3v1H2Z"), whole.replace("</svg>", '<circle r="1"/></svg>'), "<svg/>"]) expect(inCells(other)).toBe(other);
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

  // 2026-12-23: the wiki showed Delve!'s 120 cards by their faces' 37 signs, while the game showed a picture on each.
  it("are the cards' own pictures where a client draws them in cells, and the sign of a card's face where it has none", () => {
    const wiki = { cardFace: () => ({ art: null, glyph: "pick" }), cardPicture: (id: string, w: number, h: number) => (id === "drawn" ? { w, h, pixels: new Array<string>(w * h).fill("#aa3311") } : null) };
    const client = { art: { picture: () => null, standIn: () => () => "<svg/>" }, wiki }, own = drawOf({ id: "a-game" }, "a test", client, { pick: { svg: "<path/>", title: "Hits" } });
    const files = new Map([["cards/x.html", '<img data-art="card/drawn" alt=""><img data-art="card/new" alt="">'], ["plan.html", '<span class="pic pic-plan"><img data-art="card/drawn" alt=""></span><span class="pic pic-plan"><img data-art="card/new" alt=""></span>']]);
    fillPictures(files, new Map(), own, {}, smallOf(client));
    expect(files.get("art/card.drawn.svg")).toMatch(/^<svg [^>]*width="480" height="288" viewBox="0 0 105 63"><image [^>]*href="data:image\/png;base64,/);
    expect(files.get("art/card.new.svg")).toContain("<path/>");
    // A list shows the small ones: the page a run is planned from has every card on it.
    expect([...files.get("plan.html")!.matchAll(/src="([^"]*)"/g)].map((m) => m[1])).toEqual(["art/card.drawn.small.svg", "art/card.new.svg"]);
    expect(files.get("art/card.drawn.small.svg")).toContain('viewBox="0 0 64 48"');
  });
});

describe("pictures kept from one build to the next", () => {
  // 2026-12-23: the Beast's 127 took a minute of every build, though nothing about them had changed.
  it("are made once, and again when a file they are made from has changed", () => {
    const dir = testDir("yard-kept-");
    try {
      const [a, b, kept] = [join(dir, "a.ts"), join(dir, "b.ts"), join(dir, "kept")];
      for (const f of [a, b]) writeFileSync(f, "1");
      let made = 0;
      const build = (files: readonly string[]): readonly (number | null)[] => ((keep) => ["card.x", "card.y", "card.none"].map((name) => keep(name, () => (name === "card.none" ? null : ++made))))(keptBy<number>(files, kept));
      expect([build([a, b]), build([b, a])]).toEqual([[1, 2, null], [1, 2, null]]);
      writeFileSync(b, "2");
      expect([build([a, b]), build([a, b])]).toEqual([[3, 4, null], [3, 4, null]]);
      expect(readdirSync(kept).sort()).toEqual(["card.x.json", "card.y.json"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
