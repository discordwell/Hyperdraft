// What a phone's home screen takes of a game (node/icons.ts, node/home-screen.ts; the YARD kit, DESIGN 1.1):
// a web manifest whose every URL is relative (the build serves from any path), full screen held landscape, and icons
// drawn in code from the skin's colours and the title's initial, encoded as PNG that a decoder reads back.

import { inflateSync } from "node:zlib";
import { createServer } from "vite";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { homeScreen } from "../node/home-screen.ts";
import { ICON_SIZES, MANIFEST_FILE, drawIcon, encodeCells, encodePng, homeScreenFiles, homeScreenTags, iconFile, initialOf, rgbOf, shortNameOf, webManifest } from "../node/icons.ts";

/** A PNG read back: its size and its RGB pixels (8-bit RGB, filter 0 rows, as encodePng writes them). */
function decode(png: Uint8Array): { readonly w: number; readonly h: number; at(x: number, y: number): readonly [number, number, number] } {
  expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const v = new DataView(png.buffer, png.byteOffset, png.byteLength);
  let at = 8;
  let w = 0;
  let h = 0;
  const idat: Uint8Array[] = [];
  while (at < png.length) {
    const len = v.getUint32(at);
    const type = String.fromCharCode(...png.subarray(at + 4, at + 8));
    const data = png.subarray(at + 8, at + 8 + len);
    if (type === "IHDR") {
      w = new DataView(data.buffer, data.byteOffset).getUint32(0);
      h = new DataView(data.buffer, data.byteOffset).getUint32(4);
      expect([...data.subarray(8, 13)]).toEqual([8, 2, 0, 0, 0]);
    }
    if (type === "IDAT") idat.push(data);
    at += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  expect(raw.length).toBe(h * (w * 3 + 1));
  return { w, h, at: (x, y) => [raw[y * (w * 3 + 1) + 1 + x * 3]!, raw[y * (w * 3 + 1) + 2 + x * 3]!, raw[y * (w * 3 + 1) + 3 + x * 3]!] };
}

const INKS = { ground: "#262a33", paper: "#f2eee4", onPaper: "#14161c", hot: "#b3332e" } as const;

describe("the home screen's files", () => {
  it("encodes a picture a PNG decoder reads back", () => {
    const rgb = new Uint8Array(2 * 3 * 3).map((_, i) => i * 10);
    const p = decode(encodePng(2, 3, rgb));
    expect([p.w, p.h]).toEqual([2, 3]);
    expect(p.at(1, 2)).toEqual([150, 160, 170]);
  });

  it("encodes a picture in cells with a list of its inks, and as RGB past the 256 it holds", () => {
    const cells = Array.from({ length: 300 }, (_, i) => `#${(i * 257).toString(16).padStart(6, "0")}`), few = cells.map((_, i) => cells[i % 7]!);
    const all = decode(encodeCells(20, 15, cells)), some = Buffer.from(encodeCells(20, 15, few)), inks = some.indexOf("PLTE") + 4, bytes = some.indexOf("IDAT") + 4;
    expect(all.at(7, 14)).toEqual(rgbOf(cells[14 * 20 + 7]!, [0, 0, 0]));
    const raw = inflateSync(some.subarray(bytes, bytes + some.readUInt32BE(bytes - 8))), ink = inks + 3 * raw[14 * 21 + 1 + 7]!;
    expect([...some.subarray(ink, ink + 3)]).toEqual([...rgbOf(few[14 * 20 + 7]!, [0, 0, 0])]);
  });

  it("draws each icon full-bleed in the skin's ground, a paper disc ringed in its hot ink, the initial in its ink", () => {
    for (const size of ICON_SIZES) {
      const p = decode(drawIcon(size, "The King Below", INKS));
      expect([p.w, p.h]).toEqual([size, size]);
      expect(p.at(0, 0)).toEqual(rgbOf(INKS.ground, [0, 0, 0]));
      expect(p.at(size - 1, size - 1)).toEqual(rgbOf(INKS.ground, [0, 0, 0]));
      // The ring, on the disc's edge, right of the middle.
      expect(p.at(Math.round(size / 2 + size * 0.325), Math.round(size / 2))).toEqual(rgbOf(INKS.hot, [0, 0, 0]));
      // K's stem, the leftmost column of the letter, halfway down; the paper beside the letter.
      const cell = (size * 0.3) / 7;
      expect(p.at(Math.floor(size / 2 - 2.5 * cell + cell / 2), Math.floor(size / 2))).toEqual(rgbOf(INKS.onPaper, [0, 0, 0]));
      expect(p.at(Math.floor(size / 2 - 3.5 * cell), Math.floor(size / 2))).toEqual(rgbOf(INKS.paper, [0, 0, 0]));
    }
  });

  // Her Mark's third touch player (2026-12-20) read the ring's edge at about r81 of 96, past the maskable safe circle
  // (r76.8 of 96, 80%). Drawn, its edge stands at r65.8 of 96 at every size: r81 is the same icon as a launcher shows
  // it, its safe circle scaled up to its mask (65.8 x 96 / 76.8 is about 82). Held here by its pixels.
  it("draws everything but the ground inside the maskable safe circle, 80% of the icon's half", () => {
    for (const size of ICON_SIZES) {
      const p = decode(drawIcon(size, "Her Mark", INKS));
      const ground = rgbOf(INKS.ground, [0, 0, 0]);
      const c = size / 2;
      let far = 0;
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const k = p.at(x, y);
          if (k[0] !== ground[0] || k[1] !== ground[1] || k[2] !== ground[2]) far = Math.max(far, Math.hypot(x + 0.5 - c, y + 0.5 - c));
        }
      expect(far / c, `${size}`).toBeLessThanOrEqual(0.8);
      expect(far / c, `${size}: the ring is drawn`).toBeGreaterThan(0.6);
    }
  });

  it("is the same bytes for the same game, so two builds of one source write one page", () => {
    expect(drawIcon(192, "Bench", INKS)).toEqual(drawIcon(192, "Bench", INKS));
  });

  it("writes a manifest of relative URLs: the game's name, full screen, landscape, its icons beside it", () => {
    const m = JSON.parse(webManifest("The King Below", INKS.ground)) as Record<string, unknown>;
    expect(m).toMatchObject({ name: "The King Below", short_name: "King Below", start_url: "./", scope: "./", display: "fullscreen", orientation: "landscape", background_color: INKS.ground, theme_color: INKS.ground });
    expect(m["display_override"]).toEqual(["fullscreen", "standalone"]);
    expect(m["icons"]).toEqual([
      { src: "./icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "./icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ]);
    const names = homeScreenFiles("Bench", INKS).map((f) => f.name);
    expect(names).toEqual([MANIFEST_FILE, ...ICON_SIZES.map(iconFile)]);
    // Every file a tag names is one the build writes.
    for (const t of homeScreenTags("Bench", INKS.ground)) if (t.tag === "link") expect(names).toContain(t.attrs["href"]!.replace("./", ""));
  });

  it("takes a title's initial past its article, and a short name a home screen shows whole", () => {
    expect(initialOf("The King Below")).toBe("K");
    expect(initialOf("Everybody Back In")).toBe("E");
    expect(initialOf("1999")).toBeNull();
    expect(shortNameOf("Bench")).toBe("Bench");
    expect(shortNameOf("Everybody Back In")).toBe("Everybody");
    expect(shortNameOf("Only Skating")).toBe("Only Skating");
  });

  // `yard play --live` stood on "Internal Server Error" until it was started again (a lead's first hour with the ground
  // starter, 2026-12-23): the page was first asked for while a file of the game threw, and that failure was kept.
  it("lets the dev server's page come once a game that threw is mended", async () => {
    let throws = true;
    const inksOf = async () => {
      if (throws) throw new Error("no such card");
      return INKS;
    };
    const server = await createServer({ root: testDir("home-screen-"), configFile: false, logLevel: "silent", server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, plugins: [homeScreen("Bench", inksOf)] });
    try {
      const page = () => server.transformIndexHtml("/", '<!doctype html><title></title><div id="root"></div>');
      await expect(page()).rejects.toThrow("no such card");
      throws = false;
      expect(await page()).toContain(`./${iconFile(180)}`);
    } finally {
      await server.close();
    }
  });
});
