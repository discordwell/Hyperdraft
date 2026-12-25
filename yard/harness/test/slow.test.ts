// The first minute on a slow line (run/slow.ts): what counts as whole, what is said of it, the server that stands in for the
// site, and one visit by a real browser to a page that brings its picture late.

import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { connect } from "node:http2";
import { join } from "node:path";
import { brotliCompressSync, brotliDecompressSync, constants, crc32, deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { serveAsSite } from "../run/site-serve.ts";
import { type Asked, type Got, type Seen, type Watched, adviceOf, madeOf, nameOf, readVisit } from "../run/slow-read.ts";
import { type VisitOptions, visits, windowOf } from "../run/slow.ts";

const seen = (at: number, over: Partial<Seen> = {}): Seen => ({ at, title: false, early: false, kind: "fight", over: null, waits: false, loading: false, canvas: false, covers: false, half: [], ...over });
const TITLE = seen(800, { kind: "title", title: true, early: true });
const how = (over: Partial<Asked> = {}): Asked => ({ page: false, now: null, low: null, worn: null, ...over });
const at = (name: string): string => `https://x/play/assets/${name}`;
const got = (name: string, from: number, to: number | null, kb = 100, type = "Image"): Got => ({ url: at(name), type, from, to, bytes: 1000 * kb });
/** A visit pressed at 1000 and watched for 12 s. */
const read = (stood: readonly Seen[], files: readonly Got[] = [], asked: Watched["asked"] = {}, heard: Watched["heard"] = []) => readVisit({ origin: 0, pressed: [1000], seen: [TITLE, ...stood], asked, heard }, files, 12_000);

describe("when the first page is whole", () => {
  it("is once none of its pictures is on its way, and the time it stood without them was half", () => {
    const r = read([seen(3000, { over: "intro", covers: true, half: [at("city-BqPAoXuj.webp")] }), seen(5400, { over: "intro", covers: true })]);
    expect(r).toMatchObject({ title: 800, answered: 2000, whole: 4400, page: "intro", half: { from: 2000, to: 4400, of: ["city.webp"] } });
  });

  it("is not while a page says that it is loading, nor while the one before still stands for it", () => {
    expect(read([seen(3000, { loading: true }), seen(4000)])).toMatchObject({ answered: 2000, whole: 3000, half: { of: ["the page that says it is loading"] } });
    expect(read([seen(3000, { waits: true }), seen(4000)])).toMatchObject({ answered: 3000, whole: 3000, half: null });
  });

  // The kit's lead, 2026-12-24: a script that looked at the page's images alone called a page whole three seconds too early.
  it("waits for a picture that code fetches for a canvas in sight, and not for one under a story", () => {
    const files = [got("sky.webp", 2900, 6000)], asked = { [at("sky.webp")]: how({ now: 2900 }) };
    expect(read([seen(3000, { canvas: true })], files, asked)).toMatchObject({ whole: 5000, half: { of: ["sky.webp"] } });
    expect(read([seen(3000, { canvas: true, over: "intro", covers: true })], files, asked)).toMatchObject({ whole: 2000, half: null });
  });

  it("does not wait for what a game fetches ahead: with low priority, long after the page came, or with no canvas to draw it on", () => {
    const ahead = got("next.webp", 2900, 9000), later = got("later.webp", 4000, 9000);
    expect(read([seen(3000, { canvas: true })], [ahead], { [ahead.url]: how({ low: "image" }) }).whole).toBe(2000);
    expect(read([seen(3000, { canvas: true })], [later], { [later.url]: how({ now: 4000 }) }).whole).toBe(2000);
    expect(read([seen(3000)], [ahead], { [ahead.url]: how({ now: 2900 }) }).whole).toBe(2000);
  });

  // Two games' lead, 2026-12-24: "nothing was seen half" was said of pictures a game draws itself, too.
  it("names what the game's own code asked for and says nothing of, where that came after the page was taken for whole", () => {
    const mark = got("mark.webp", 2900, 9000), ahead = got("next.webp", 2900, 9000), early = got("coin.webp", 2900, 2950), asked = { [mark.url]: how({ now: 2900 }), [ahead.url]: how({ low: "image" }), [early.url]: how({ now: 2900 }) };
    const r = read([seen(3000)], [mark, ahead, early], asked);
    expect(r).toMatchObject({ whole: 2000, half: null, unplaced: ["mark.webp"] });
    expect(madeOf(r).slice(-2)).toEqual(["nothing was seen half, as far as can be told", expect.stringMatching(/^the game's own code asked for 1 picture that came after .*: mark\.webp\./)]);
    expect(madeOf(read([seen(3000)])).at(-1)).toBe("nothing was seen half");
  });

  it("waits for a fight's models, which are asked for ahead of it with low priority", () => {
    const model = got("boar.glb", 2000, 7000, 900, "Fetch"), asked = { [model.url]: how({ low: "file" }) };
    expect(read([seen(3000, { canvas: true })], [model], asked).whole).toBe(6000);
    expect(read([seen(3000, { canvas: true, kind: "run" })], [model], asked).whole).toBe(2000);
  });

  it("waits for the ground of what is in sight, even on a story, and not for that of what is under it", () => {
    const paper = got("paper.webp", 3000, 5000), story = [seen(3000, { over: "intro", covers: true })];
    expect(read(story, [paper], { [paper.url]: how({ worn: true }) }).whole).toBe(4000);
    expect(read(story, [paper], { [paper.url]: how({ worn: false }) }).whole).toBe(2000);
  });

  it("says what is still missing where no page was whole", () => {
    expect(read([seen(3000, { half: [at("city.webp")] })])).toMatchObject({ whole: null, until: 11_000, lacks: ["city.webp"] });
    expect(read([seen(3000, { kind: "title", title: true })], [got("page-T0FA7S8m.js", 900, null, 0, "Script")])).toMatchObject({ answered: null, whole: null, lacks: ["page.js"] });
  });
});

it("tells the music apart: what it weighs, when it came, when it was heard", () => {
  const [title, map] = [at("title-abcdefgh.m4a"), at("map-abcdefgh.m4a")];
  const parts: Got[] = [{ url: title, type: "Media", from: 1100, to: 4000, bytes: 333_000 }, { url: map, type: "Media", from: 1200, to: 1700, bytes: 65_000 }, { url: map, type: "Media", from: 1700, to: null, bytes: 200_000 }];
  expect(read([seen(3000)], parts, {}, [{ url: map, at: 9000 }]).music).toEqual([
    { name: "title.m4a", bytes: 333_000, from: 100, to: 3000, heard: null },
    { name: "map.m4a", bytes: 265_000, from: 200, to: null, heard: 8000 },
  ]);
});

it("says the two numbers in one line, and past a goal the three heaviest things that were waited for", () => {
  const line = { kb: 130, ms: 350 }, goals = { title: 3, whole: 5 };
  const files = [got("page-T0FA7S8m.js", 900, 4000, 335, "Script"), got("shell-BY5DorN4.js", 900, 3500, 184, "Script"), got("a.webp", 5000, 6900, 210), got("b.webp", 5000, 6000, 20), got("late.webp", 7200, 9000, 500)];
  const late = read([seen(5000, { half: [at("a.webp")] }), seen(7100)], files);
  expect(adviceOf(late, line, goals)).toEqual([
    "On a slow line (130 KB a second, 350 ms): the title after 0.8 s (goal 3), the first whole page 6.1 s after the press (goal 5). Something was seen half for 2.1 s (goal none): a.webp.",
    "The first whole page waited for page.js 335 KB, a.webp 210 KB, shell.js 184 KB",
  ]);
  expect(adviceOf(read([seen(3000)], files), line, goals)).toEqual(["On a slow line (130 KB a second, 350 ms): the title after 0.8 s (goal 3), the first whole page 2.0 s after the press (goal 5)."]);
});

it("names a file as its source has it", () => {
  expect(["https://x/play/", at("panel.intro_city-BqPAoXuj.webp"), at("plain.webp"), at("last-train.js")].map(nameOf)).toEqual(["the page", "panel.intro_city.webp", "plain.webp", "last-train.js"]);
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

const site = (files: Readonly<Record<string, string | Buffer>>): string => {
  const dir = testDir("yard-slow-");
  mkdirSync(join(dir, "assets"));
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
  return dir;
};

it("serves a build as the site does: HTTP/2, text packed, assets kept, a page asked for anew, music in parts", async () => {
  const script = readFileSync(import.meta.filename, "utf8"), server = await serveAsSite(0, site({ "index.html": "<p>hello", "assets/a.js": script, "assets/b.m4a": Buffer.from("0123456789") }));
  const line = connect(new URL(server.url).origin, { rejectUnauthorized: false });
  const get = (path: string, head: Record<string, string> = {}) =>
    new Promise<{ readonly head: Record<string, unknown>; readonly body: Buffer }>((done, fail) => {
      const parts: Buffer[] = [], r = line.request({ ":path": `${new URL(server.url).pathname}${path}`, ...head });
      let said: Record<string, unknown> = {};
      r.on("response", (h) => (said = h)).on("data", (d: Buffer) => parts.push(d)).on("end", () => done({ head: said, body: Buffer.concat(parts) })).on("error", fail).end();
    });
  try {
    const page = await get("");
    expect(page.head).toMatchObject({ ":status": 200, "cache-control": "no-cache", "content-type": "text/html; charset=utf-8" });
    expect((await get("", { "if-none-match": String(page.head["etag"]) })).head).toMatchObject({ ":status": 304 });
    const a = await get("assets/a.js", { "accept-encoding": "gzip, br" });
    expect(a.head).toMatchObject({ "content-encoding": "br", "cache-control": "public, max-age=31536000, immutable" });
    // As small as the site sends it, whose copies are packed at the hardest.
    expect(a.body.length).toBeLessThan(brotliCompressSync(script, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }).length);
    expect(brotliDecompressSync(a.body).toString()).toBe(script);
    const b = await get("assets/b.m4a", { range: "bytes=4-" });
    expect([b.head[":status"], b.head["content-range"], b.body.toString()]).toEqual([206, "bytes 4-9/10", "456789"]);
    expect((await get("../../etc/passwd")).head).toMatchObject({ ":status": 404 });
  } finally {
    line.close();
    server.close();
  }
});

describe("a visit by a browser", () => {
  const o: VisitOptions = { line: { kb: 130, ms: 350 }, window: windowOf("800x600")!, after: 0, warm: true, music: false, out: null };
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

  it("sees a story whole once its picture and the ground of its words are here, and what is under it for nothing; and the second visit has the files", async () => {
    const server = await serveAsSite(0, site({ "index.html": PAGE, "assets/story.png": noise(100), "assets/paper.png": noise(60), "assets/under.png": noise(150) }));
    const browser = await launch([server.trust]);
    try {
      const [cold, warm] = await visits(browser, server.url, o);
      const r = cold!.read, on = (name: string) => cold!.files.find((f) => f.url.endsWith(name))!.to! - cold!.watched.pressed[0]!;
      expect(cold!.pressed).toBe("new-regular");
      expect(r.half!.of).toEqual(expect.arrayContaining(["story.png", "paper.png"]));
      expect(r.half!.of).not.toContain("under.png");
      expect(Math.abs(r.whole! - Math.max(on("story.png"), on("paper.png")))).toBeLessThan(300);
      expect(on("under.png")).toBeGreaterThan(r.whole!);
      // 310 KB come between them at 130 a second.
      expect(r.whole!).toBeGreaterThan(1200);
      expect(warm!.read.whole!).toBeLessThan(1000);
      expect(warm!.files.filter((f) => f.url.endsWith(".png")).every((f) => f.bytes === 0)).toBe(true);
    } finally {
      await browser.close();
      server.close();
    }
    // The machine has one place for a browser, and another's may take minutes.
  }, 600_000);
});
