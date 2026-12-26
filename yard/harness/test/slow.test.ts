// How long a player on a slow line waits for the first page (run/slow.ts): when it counts as whole. The leads work to this
// number.

import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { crc32, deflateSync } from "node:zlib";
import { expect, it } from "vitest";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { serveAsSite } from "../run/site-serve.ts";
import { type Asked, type Got, type Seen, readVisit } from "../run/slow-read.ts";
import { visits, windowOf } from "../run/slow.ts";

const seen = (at: number, over: Partial<Seen> = {}): Seen => ({ at, title: false, early: false, kind: "fight", over: null, waits: false, loading: false, canvas: false, covers: false, half: [], ...over });
const got = (name: string, from: number, to: number, type = "Image"): Got => ({ url: `https://x/play/assets/${name}`, type, from, to, bytes: 100_000 });
const under = { over: "intro", covers: true };

// Two faults, 2026-12-24: a script that looked at the page's images alone called a page whole three seconds too early; and
// "nothing was seen half" was said of pictures that a game draws itself, too.
it.each<[string, number, readonly Seen[], Got | null, Partial<Asked>]>([
  ["once the last of its pictures is there", 4400, [seen(3000, { half: ["https://x/play/assets/city.webp"] }), seen(5400)], null, {}],
  ["once it no longer says that it is loading", 3000, [seen(3000, { loading: true }), seen(4000)], null, {}],
  ["once the page before it is gone", 3000, [seen(3000, { waits: true }), seen(4000)], null, {}],
  ["with a picture that its code fetches for a canvas in sight", 5000, [seen(3000, { canvas: true })], got("sky.webp", 2900, 6000), { now: 2900 }],
  ["without one for a canvas under a story", 2000, [seen(3000, { canvas: true, ...under })], got("sky.webp", 2900, 6000), { now: 2900 }],
  ["without what a game fetches ahead", 2000, [seen(3000, { canvas: true })], got("next.webp", 2900, 9000), { low: "image" }],
  ["with a fight's models, which are asked for ahead of it", 6000, [seen(3000, { canvas: true })], got("boar.glb", 2000, 7000, "Fetch"), { low: "file" }],
  ["with the paper that a story's words stand on", 4000, [seen(3000, under)], got("paper.webp", 3000, 5000), { worn: true }],
])("a page is whole %s", (_when, whole, stood, file, asked) => {
  const title = seen(800, { kind: "title", title: true, early: true });
  const r = readVisit({ origin: 0, pressed: [1000], seen: [title, ...stood], asked: file === null ? {} : { [file.url]: { page: false, now: null, low: null, worn: null, ...asked } }, heard: [] }, file === null ? [] : [file], 12_000);
  expect([r.title, r.whole]).toEqual([800, whole]);
});

it("names a picture that came late where it cannot tell whether it was in sight", () => {
  const mark = got("mark.webp", 2900, 9000);
  expect(readVisit({ origin: 0, pressed: [1000], seen: [seen(800, { kind: "title", title: true }), seen(3000)], asked: { [mark.url]: { page: false, now: 2900, low: null, worn: null } }, heard: [] }, [mark], 12_000)).toMatchObject({ whole: 2000, half: null, unplaced: ["mark.webp"] });
});

/** A picture of noise, which nothing packs: about `kb` KB. */
function noise(kb: number): Buffer {
  const w = 100, h = Math.round((1000 * kb) / (3 * w)), rows = Buffer.concat(Array.from({ length: h }, () => Buffer.concat([Buffer.of(0), randomBytes(3 * w)])));
  const part = (name: string, body: Buffer): Buffer => {
    const named = Buffer.concat([Buffer.from(name), body]), [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(body.length);
    sum.writeUInt32BE(crc32(named));
    return Buffer.concat([size, named, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), part("IHDR", head), part("IDAT", deflateSync(rows)), part("IEND", Buffer.alloc(0))]);
}

  // A title with one button. The press leads to a story over a fight: the story's picture weighs 100 KB and is kept clear until
  // it is here, its words stand on a paper of 60, and under it the fight's own picture of 150 goes on.
  const PAGE = `<!doctype html><title>t</title><style>body{margin:0}#story{position:absolute;inset:0;background:#123}#story img[data-art-coming]{opacity:0}#story p{background-image:url(assets/paper.png)}#story img,#under img{width:300px;height:300px}</style>
<body data-page-kind="title"><button data-control="new-regular">REGULAR</button><script>
document.querySelector("button").onclick = () => {
  document.body.innerHTML = '<div id="under" inert><img src="assets/under.png"></div><div id="story"><img data-art-coming src="assets/story.png"><p>Once</p></div>';
  Object.assign(document.body.dataset, { pageKind: "fight", pageOver: "intro" });
  const story = document.querySelector("#story img");
  story.onload = () => story.removeAttribute("data-art-coming");
};
</script>`;


it("a browser on that line sees a story whole once its picture and its paper are here, whatever loads under it, and has them the next time", { timeout: 600_000 }, async () => {
  const dir = testDir("yard-slow-");
  mkdirSync(join(dir, "assets"));
  for (const [name, body] of Object.entries({ "index.html": PAGE, "assets/story.png": noise(100), "assets/paper.png": noise(60), "assets/under.png": noise(150) })) writeFileSync(join(dir, name), body);
  const server = await serveAsSite(0, dir), browser = await launch([server.trust]);
  try {
    const [cold, warm] = await visits(browser, server.url, { line: { kb: 130, ms: 350 }, window: windowOf("800x600")!, after: 0, warm: true, music: false, out: null });
    const r = cold!.read, on = (name: string) => cold!.files.find((f) => f.url.endsWith(name))!.to! - cold!.watched.pressed[0]!;
    expect(r.half!.of).toEqual(expect.arrayContaining(["story.png", "paper.png"]));
    expect(r.half!.of).not.toContain("under.png");
    expect(Math.abs(r.whole! - Math.max(on("story.png"), on("paper.png")))).toBeLessThan(300);
    // 310 KB come between them at 130 a second.
    expect(r.whole!).toBeGreaterThan(1200);
    expect(warm!.read.whole!).toBeLessThan(1000);
  } finally {
    await browser.close();
    server.close();
  }
});
