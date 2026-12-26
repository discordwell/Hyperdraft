// The wiki's pictures (src/pictures.ts): an art run's finals, or a game's own drawings where no final is. Four games'
// pages stood full of empty frames, each for another reason.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it, onTestFinished } from "vitest";
import { encodePng } from "../../shell/node/icons.ts";
import { sizeOf } from "../../shell/node/pictures.ts";
import { testDir } from "../../tmp/src/test.ts";
import { keptBy } from "../bin/kept.ts";
import { drawOf, smallOf } from "../bin/which-game.ts";
import { checkLinks } from "../src/checks.ts";
import type { Draw } from "../src/pictures.ts";
import { WIKI_DIR, carried, fillPictures, finalsIn } from "../src/pictures.ts";
import { rolls } from "../src/plan/odds.ts";

const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBPVP8 ")]);
const folder = (files: Readonly<Record<string, string | Uint8Array>>): string => {
  const dir = testDir("yard-finals-");
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, WIKI_DIR));
  for (const [name, bytes] of Object.entries(files)) writeFileSync(join(dir, name), bytes);
  return dir;
};
/** A page with a frame for each picture, in a thumb where its key ends with "!"; and what each shows once they are filled. */
const page = (...keys: string[]) => new Map([["cards/x.html", keys.map((k) => `<span class="pic ${k.endsWith("!") ? "pic-thumb" : "pic-hero"}"><img data-art="${k.replace("!", "")}" alt=""></span>`).join("")]]);
const shown = (files: ReadonlyMap<string, string>) => [...files.get("cards/x.html")!.matchAll(/<img (?:src="\.\.\/art\/([^"]*)" )?/g)].map((m) => m[1] ?? null);

// Delve!, 2026-12-21: it draws every picture in code. The Doorman, 2026-12-22: the style never painted him.
it("shows the final, else the game's drawing of it, and leaves the frame of one that is neither", () => {
  const draw: Draw = (_, { w, h }) => `<svg width="${w}" height="${h}" viewBox="0 0 52 26"/>`, finals = finalsIn(folder({ "card.prize.webp": WEBP, "card.pointer.webp": "version https://git-lfs.github.com/spec/v1\n" }));
  const files = page("card/prize", "card/drawn", "card/pointer"), art = fillPictures(files, finals, draw);
  expect(shown(files)).toEqual(["card.prize.webp", "card.drawn.svg", "card.pointer.svg"]);
  expect(files.get("art/card.drawn.svg")).toContain('width="480" height="240"');
  expect(checkLinks(files, new Set(art.keys())).ok).toBe(true);
  const one = page("card/prize", "card/drawn", "card/none");
  fillPictures(one, finals, undefined, { "card/drawn": "<svg/>" });
  expect(shown(one)).toEqual(["card.prize.webp", "card.drawn.svg", null]);
});

// Four Dollars, 2026-12-23: its front page showed 24 paintings of 60 to 195 KB, each 70 pixels wide.
it("shows a small copy in a thumb's frame, the one drawn for the wiki where there is one", async () => {
  const seed = rolls(7), dir = folder({ [`${WIKI_DIR}/place.hill.webp`]: WEBP, [`${WIKI_DIR}/place.hill.small.webp`]: WEBP, "card.push.png": encodePng(600, 450, Uint8Array.from({ length: 600 * 450 * 3 }, () => Math.floor(seed() * 256))) });
  const files = page("card/push!", "card/push", "place/hill!", "place/hill"), art = fillPictures(files, finalsIn(dir));
  expect(shown(files)).toEqual(["card.push.small.webp", "card.push.png", "place.hill.small.webp", "place.hill.webp"]);
  const push = join(dir, "card.push.png"), made = await carried("art/card.push.small.webp", art.get("art/card.push.small.webp")!, join(dir, "cache"));
  // Where there is no ffmpeg it is the painting.
  if (made !== push) expect(sizeOf(made)).toEqual({ w: 240, h: 180 });
});

// Santa Claude, 2026-12-25: its list of cards fetched 97 paintings whole for frames an inch wide.
it("shows a copy as wide as the game says on a page that lists all of a kind, and the painting anywhere else", async () => {
  const seed = rolls(7), dir = folder({ "card.push.png": encodePng(600, 450, Uint8Array.from({ length: 600 * 450 * 3 }, () => Math.floor(seed() * 256))) });
  const one = page("card/push").get("cards/x.html")!, files = new Map([["cards/index.html", one], ["cards/x.html", one]]);
  const art = fillPictures(files, finalsIn(dir), undefined, {}, undefined, { "pic-hero": 320 });
  expect([...art.keys()]).toEqual(["art/card.push.320.webp", "art/card.push.png"]);
  expect(shown(files)).toEqual(["card.push.png"]);
  const made = await carried("art/card.push.320.webp", art.get("art/card.push.320.webp")!, join(dir, "cache"));
  // Where there is no ffmpeg it is the painting.
  if (made !== join(dir, "card.push.png")) expect(sizeOf(made)).toEqual({ w: 320, h: 240 });
});

// Mothlight, 2026-12-23: its client hands out each drawing as an SVG's address, and 183 frames stood empty. Delve!, the same
// day: its 120 cards stood under the 37 signs of their faces, while the game showed a picture on each.
it("takes what a game's client draws: an address of an SVG, a card's own picture in cells, else its face's sign", () => {
  const own = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><path d="M0 0H4"/></svg>', size = { w: 4, h: 3 };
  const from = (is: string | null): Draw => drawOf({ id: "a-game" }, "a test", { art: { picture: () => is, standIn: () => () => "<svg/>" } }, {});
  expect([from(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(own)}`)("card/x", size), from(null)("card/x", size)]).toEqual([own, "<svg/>"]);
  expect(() => from("/assets/x.webp")("card/x", size)).toThrow(/shows a picture for card\/x/);
  const wiki = { cardFace: () => ({ art: null, glyph: "pick" }), cardPicture: (id: string, w: number, h: number) => (id === "drawn" ? { w, h, pixels: new Array<string>(w * h).fill("#aa3311") } : null) };
  const client = { art: { picture: () => null, standIn: () => () => "<svg/>" }, wiki }, files = page("card/drawn", "card/new");
  fillPictures(files, new Map(), drawOf({ id: "a-game" }, "a test", client, { pick: { svg: "<path/>", title: "Hits" } }), {}, smallOf(client));
  expect(files.get("art/card.drawn.svg")).toContain("data:image/png;base64,");
  expect(files.get("art/card.new.svg")).toContain("<path/>");
});

// The Beast, 2026-12-23: its 127 took a minute of every build, though nothing about them had changed.
it("makes a picture once, and again when a file it is made from has changed", () => {
  const dir = folder({ a: "1", b: "1" }), its = [join(dir, "a"), join(dir, "b")];
  let made = 0;
  const build = () => ((keep) => ["card.x", "card.y"].map((name) => keep(name, () => ++made)))(keptBy<number>(its, join(dir, "kept")));
  const twice = [build(), build()];
  writeFileSync(its[1]!, "2");
  expect([...twice, build()]).toEqual([[1, 2], [1, 2], [3, 4]]);
});
