// What stands round a game's page (node/home-screen.ts, node/icons.ts, node/icon-cut.ts, node/link.ts): a web manifest whose
// every URL is relative (the build serves from any path), full screen held landscape; the icons of the tab and the home
// screen, cut out of the game's own picture or, without one, drawn in code from the skin's colours and the title's initial;
// and what a sent link shows.

import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import { createServer } from "vite";
import { describe, expect, it } from "vitest";
import { MANIFEST_LATER, tellOfManifest } from "../src/app/home-screen.ts";
import { LINK_FILE, addressOf, linkTags } from "../node/link.ts";
import { run } from "../node/pictures.ts";
import { testDir } from "../../tmp/src/test.ts";
import { homeScreen, standRound } from "../node/home-screen.ts";
import { SAFE } from "../node/icon-cut.ts";
import { ICON_SIZES, MANIFEST_FILE, TAB, drawIcon, homeScreenFiles, homeScreenTags, iconFile, rgbOf, webManifest } from "../node/icons.ts";

/** An icon drawn in code, read back: its pixel at a place (8-bit RGB rows with no filter, as encodePng writes them). */
function pixelOf(png: Uint8Array, size: number): (x: number, y: number) => readonly number[] {
  const b = Buffer.from(png), at = b.indexOf("IDAT") + 4, raw = inflateSync(b.subarray(at, at + b.readUInt32BE(at - 8)));
  return (x, y) => [...raw.subarray(y * (size * 3 + 1) + 1 + x * 3, y * (size * 3 + 1) + 4 + x * 3)];
}

const INKS = { ground: "#262a33", paper: "#f2eee4", onPaper: "#14161c", hot: "#b3332e" } as const;

describe("the home screen's files", () => {
  // Regression (a touch player, 2026-12-20): the ring's edge stood outside the circle a launcher may cut an icon to.
  it("draws everything but the ground inside the maskable safe circle, 80% of the icon's half", () => {
    const size = ICON_SIZES[0]!, at = pixelOf(drawIcon(size, "Bench", INKS), size), ground = String(rgbOf(INKS.ground, [0, 0, 0]));
    let far = 0;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (String(at(x, y)) !== ground) far = Math.max(far, Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2));
    expect(far).toBeLessThanOrEqual(0.8);
    expect(far, "the ring is drawn").toBeGreaterThan(0.6);
  });

  it("writes a manifest of relative URLs: the game's name, full screen, landscape, its icons beside it", () => {
    const m = JSON.parse(webManifest("The King Below", INKS.ground)) as Record<string, unknown>;
    expect(m).toMatchObject({ name: "The King Below", short_name: "King Below", start_url: "./", scope: "./", display: "fullscreen", orientation: "landscape", background_color: INKS.ground, theme_color: INKS.ground });
    const names = homeScreenFiles("Bench", INKS).map((f) => f.name);
    expect(names).toEqual([MANIFEST_FILE, ...ICON_SIZES.map(iconFile)]);
    // Every file a tag names is one the build writes.
    for (const t of homeScreenTags("Bench", INKS.ground)) if (t.tag === "link") expect(names).toContain(t.attrs["href"]!.replace("./", ""));
  });

  // Regression (measured on the owner's line, 2026-12-24): Chrome fetches the manifest's icon, 65 KB, as soon as it reads of the
  // manifest, and it had half a second of the line beside the first of the script's files.
  it("has the manifest in the page by a name no browser knows, until the page tells of it", () => {
    const named = homeScreenTags("Bench", INKS.ground).filter((t) => t.attrs["href"] === `./${MANIFEST_FILE}`);
    expect(named.map((t) => t.attrs["rel"])).toEqual([MANIFEST_LATER]);
    const link = { rel: MANIFEST_LATER, setAttribute: (name: string, to: string) => void Object.assign(link, { [name]: to }) };
    const page = { querySelector: (q: string) => (q === `link[rel="${link.rel}"]` ? link : null) } as unknown as Document;
    tellOfManifest(page);
    expect(link.rel).toBe("manifest");
  });

  // `yard play --live` stood on "Internal Server Error" until it was started again (a lead's first hour with the ground
  // starter, 2026-12-23): the page was first asked for while a file of the game threw, and that failure was kept.
  it("lets the dev server's page come once a game that threw is mended", async () => {
    let throws = true;
    const inksOf = async () => {
      if (throws) throw new Error("no such card");
      return INKS;
    };
    const server = await createServer({ root: testDir("home-screen-"), configFile: false, logLevel: "silent", server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, plugins: [homeScreen({ title: "Bench", root: "/" }, inksOf)] });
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

const able = (() => {
  try {
    return execFileSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).includes("libwebp");
  } catch {
    return false;
  }
})();

describe.skipIf(!able)("the game's own picture round its page", () => {
  const root = testDir("home-icon-");
  /** A picture 400 by 300, clear but for a red block from 100,50 to 200,150. */
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "color=c=black@0:s=400x300:d=1:r=1,format=rgba,drawbox=x=100:y=50:w=100:h=100:c=red@1:t=fill:replace=1", "-frames:v", "1", join(root, "head.png")]);
  const pixels = async (png: Uint8Array | string): Promise<(x: number, y: number) => readonly number[]> => {
    const raw = await run("ffmpeg", ["-v", "error", "-i", "-", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], png as Uint8Array), w = Math.sqrt(raw.length / 3);
    return (x, y) => [...raw.subarray((y * w + x) * 3, (y * w + x) * 3 + 3)];
  };
  const bytesOf = (files: Awaited<ReturnType<typeof standRound>>["files"], name: string): Uint8Array | string => files.find((f) => f.name === name)!.bytes;
  const [RED, GROUND] = [[255, 0, 0], [16, 32, 48]];
  const near = (a: readonly number[], b: readonly number[]) => a.forEach((n, i) => expect(Math.abs(n - b[i]!)).toBeLessThan(12));

  it("fills the tab's icon with the square it names, and lays that in the middle of a home screen's", async () => {
    const { files, said } = await standRound({ title: "Bench", root, icon: { picture: "head.png", crop: [100, 50, 100], ground: "#102030" } }, INKS);
    expect(said).toBeNull();
    const tab = await pixels(bytesOf(files, iconFile(TAB)));
    for (const at of [1, 16, 30]) near(tab(at, at), RED);
    for (const size of ICON_SIZES) {
      const at = await pixels(bytesOf(files, iconFile(size))), edge = Math.round((size * (1 - SAFE)) / 2);
      for (const n of [edge + 9, size / 2, size - edge - 10]) near(at(n, n), RED);
      for (const n of [0, edge - 9, size - edge + 9]) near(at(n, n), GROUND);
    }
  });

  it("is the letter where the picture is not here, and the build says so", async () => {
    const { files, said, card } = await standRound({ title: "Bench", root, icon: { picture: "gone.webp" } }, INKS);
    expect(bytesOf(files, iconFile(192))).toEqual(drawIcon(192, "Bench", INKS));
    expect(card).toBeNull();
    expect(said).toContain("gone.webp is no picture here");
  });
});

describe("the tags of a sent link", () => {
  const said = (tags: ReturnType<typeof linkTags>) => Object.fromEntries(tags.map((t) => [t.attrs["property"] ?? t.attrs["name"]!, t.attrs["content"]]));

  it("say the game's name, the shelf's line without the marks of its stress, and its picture", () => {
    const address = addressOf("bench", "/roguelike/")!;
    expect(said(linkTags("Bench", "*Somebody* sits.", address, { w: 1200, h: 630 }))).toMatchObject({ "og:title": "Bench", "og:description": "Somebody sits.", description: "Somebody sits.", "og:url": address, "og:image": `${address}${LINK_FILE}`, "og:image:width": "1200", "twitter:card": "summary_large_image" });
  });

  it("name no picture in a build that has no address, and none where there is none", () => {
    for (const tags of [linkTags("Bench", undefined, null, { w: 1200, h: 630 }), linkTags("Bench", undefined, "https://a.example/bench/", null)]) expect(Object.keys(said(tags))).not.toContain("og:image");
  });
});
