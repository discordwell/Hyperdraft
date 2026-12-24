// Every painting's own very small copy (art/small.ts, node/small.ts) stands in its place until it is here. Regression (a
// stranger's first look at Last Train, 2026-12-23): two men made of rectangles stood beside a painted cow, and a card's
// picture was a blue box, and he thought something had failed to load. Those were the drawings made in code, which stood in for
// every painting on its way.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { packed, smallSheets } from "../node/small.ts";
import { sizeOf } from "../node/pictures.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { AGAIN_MS } from "../src/art/again.ts";
import { LOOK_MS, QUIET_LOOKS, forgetComing, hasLanded } from "../src/art/coming.ts";
import { forgetSmall, keepSmall, sizeOf as sizeOfPainting, smallComes } from "../src/art/small.ts";
import type { ArtTable, GameShape } from "../src/game.ts";
import { StageFallback } from "../src/stage/fallback.tsx";
import { Art } from "../src/ui/Art.tsx";
import { fixtureTable, scene } from "./stage/fixture.ts";

const art: ArtTable = {
  picture: (key) => (key === "card/none" ? null : `${key}.webp`),
  figure: (a, pose) => `${a}.${pose}.webp`,
  standIn: (key) => () => `<svg xmlns="http://www.w3.org/2000/svg"><title>drawn ${key}</title></svg>`,
};
const TOKENS = { keyline: null, flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" };
const small = {
  sheets: [
    { url: "one.webp", of: "card/ram 0 0 28 20 1400 1000;duelist.idle 28 0 24 32 600 800" },
    { url: "two.webp", of: "card/ewe 0 0 28 20 1400 1000;gone 28 0 8 8 80 80" },
  ],
  address: (name: string) => (name === "gone" ? null : `${name}.webp`),
};

const shown = (key: string) =>
  renderToStaticMarkup(
    <StoreContext.Provider value={{ game: { art } } as unknown as Store<GameShape>}>
      <Art artKey={key} w={100} h={50} />
    </StoreContext.Provider>,
  );
const drawing = (key: string) => encodeURIComponent(`drawn ${key}`);
const COPY = /background-image:url\(&quot;data:cut ([^&]+)&quot;\)/;

/** What was asked for, and each one's coming or not. */
let line: { readonly src: string; onload: () => void; onerror: () => void }[] = [];
const asked = () => line.map((i) => i.src);
const last = (url: string) => line.findLast((i) => i.src === url)!;

beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
  forgetSmall();
  line = [];
  vi.stubGlobal(
    "Image",
    class {
      onload = () => {};
      onerror = () => {};
      #src = "";
      get src() {
        return this.#src;
      }
      set src(to: string) {
        this.#src = to;
        line.push(this);
      }
    },
  );
  // A canvas that says what was cut for it.
  vi.stubGlobal("document", {
    images: [],
    createElement: () => {
      let from = "";
      return { width: 0, height: 0, getContext: () => ({ drawImage: (img: { src: string }, ...at: number[]) => (from = `${img.src} ${at.slice(0, 4).join(" ")}`) }), toDataURL: () => `data:cut ${from}` };
    },
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const settles = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

describe("a painting on its way", () => {
  it("stands in its own small copy, with nothing in its place before that is here: never in the drawing made in code", async () => {
    keepSmall(small);
    await settles();
    expect(shown("card/ram")).not.toContain("background-image");
    expect(shown("card/ram")).toContain("object-position:-200vw 0");
    last("one.webp").onload();
    expect(shown("card/ram")).toMatch(COPY);
    expect(shown("card/ram")).toContain("data:cut one.webp 0 0 28 20");
    expect(shown("card/ram")).toContain("background-size:cover");
    expect(shown("card/ewe"), "its sheet is still on its way").not.toContain("background-image");
    // What has no painting has its drawing, and so has a painting with no copy.
    expect(shown("card/none")).toContain(drawing("card/none"));
    expect(shown("card/new")).toContain(drawing("card/new"));
    hasLanded("card/ram.webp");
    expect(shown("card/ram")).not.toContain("background-image");
  });

  it("asks for the sheet a run needs first with the page, and for the rest once the page waits for nothing", async () => {
    keepSmall(small);
    await settles();
    expect(asked()).toEqual(["one.webp"]);
    await settles(LOOK_MS * QUIET_LOOKS * 4);
    expect(asked(), "the page waits for the first").toEqual(["one.webp"]);
    last("one.webp").onload();
    await settles(LOOK_MS * (QUIET_LOOKS + 1));
    expect(asked()).toEqual(["one.webp", "two.webp"]);
    last("two.webp").onload();
    expect(shown("card/ewe")).toContain("data:cut two.webp 0 0 28 20");
  });

  it("has its sheet asked for at once, and only once, where somebody waits for its copy, and says how large it is itself before anything is here", async () => {
    keepSmall(small);
    await settles();
    expect(sizeOfPainting("card/ewe.webp")).toEqual({ w: 1400, h: 1000 });
    expect(sizeOfPainting("card/none.webp")).toBeNull();
    const waits = smallComes("card/ewe.webp");
    expect(asked()).toEqual(["one.webp", "two.webp"]);
    last("two.webp").onload();
    expect(await waits).not.toBeNull();
    last("one.webp").onload();
    await settles(LOOK_MS * (QUIET_LOOKS + 1));
    expect(asked()).toEqual(["one.webp", "two.webp"]);
  });

  it("has its drawing only while the sheet itself did not come, and its copy once it has", async () => {
    keepSmall(small);
    await settles();
    const waits = smallComes("card/ram.webp");
    last("one.webp").onerror();
    expect(await waits).toBeNull();
    expect(shown("card/ram")).toContain(drawing("card/ram"));
    await settles(AGAIN_MS[0]);
    last("one.webp").onload();
    await settles();
    last("one.webp").onload();
    expect(shown("card/ram")).toMatch(COPY);
    expect(await smallComes("card/ram.webp")).not.toBeNull();
  });

  it("is so for a figure on the stage drawn in the page", async () => {
    const parts = { scene: scene([{ id: "foe" }]), table: fixtureTable(), art, tokens: TOKENS };
    const drawn = (m: string) => m.includes("drawn%20duelist") || m.includes("drawn duelist");
    expect(drawn(renderToStaticMarkup(<StageFallback {...parts} />)), "a game with no small copies").toBe(true);
    keepSmall(small);
    await settles();
    const bare = renderToStaticMarkup(<StageFallback {...parts} />);
    expect(drawn(bare)).toBe(false);
    last("one.webp").onload();
    const soft = renderToStaticMarkup(<StageFallback {...parts} />);
    expect(drawn(soft)).toBe(false);
    expect(soft).toContain("data:cut one.webp 28 0 24 32");
  });
});

describe("the sheets a build makes", () => {
  it("lay every copy whole on the sheet, none over another", () => {
    const of = Array.from({ length: 90 }, (_, i) => ({ name: `n${i}`, w: 8 + 2 * (i % 17), h: 16 + 2 * (i % 9) }));
    const { h, at } = packed(of);
    expect(at.map((c) => c.name).sort()).toEqual(of.map((c) => c.name).sort());
    const taken = new Set<number>();
    for (const c of at)
      for (let y = c.y; y < c.y + c.h; y++)
        for (let x = c.x; x < c.x + c.w; x++) {
          expect(x < 512 && y < h && !taken.has(y * 512 + x)).toBe(true);
          taken.add(y * 512 + x);
        }
  });

  const able = (() => {
    try {
      return execFileSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).includes("libwebp");
    } catch {
      return false;
    }
  })();
  let dir = "";
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "yard-small-"));
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it.skipIf(!able)("hold every card, place and panel and each figure's idle, what a run shows first apart, at a few hundred bytes each", async () => {
    vi.useRealTimers();
    const from = join(dir, "final");
    for (const d of [from, join(from, "page")]) mkdirSync(d);
    for (const name of ["card.ram", "card.ewe", "bg.road", "char.bull.idle", "char.bull.attack", "page/shed", "page/other"])
      execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=s=640x400:r=1:d=1", "-frames:v", "1", join(from, `${name}.webp`)]);
    const list = join(dir, "small.ts");
    writeFileSync(list, `export default { from: "./final", also: ["page/shed.webp"], first: /^(?:card\\.ram|char\\.bull\\.idle)$/ };`);
    const sheets = await smallSheets(list, join(dir, "kept"));
    expect(sheets.map((s) => s.of.split(";").map((one) => one.split(" ")[0]).sort())).toEqual([["card.ram", "char.bull.idle"], ["bg.road", "card.ewe", "page/shed"]]);
    for (const s of sheets) {
      expect(sizeOf(s.file)!.w).toBe(512);
      expect(statSync(s.file).size).toBeLessThan(700 * s.of.split(";").length);
    }
    const made = statSync(sheets[0]!.file).mtimeMs;
    expect(statSync((await smallSheets(list, join(dir, "kept")))[0]!.file).mtimeMs, "kept for the next build").toBe(made);
    // A game that says it for each itself: which sheet, how tall, how many times wider; and each says how large its painting is.
    const own = join(dir, "own.ts");
    writeFileSync(own, `export default { from: "./final", copy: (name) => name === "card.ram" ? [0, 40, 2] : name.startsWith("card.") ? [2, 20, 1] : null };`);
    expect((await smallSheets(own, join(dir, "kept"))).map((s) => s.of)).toEqual(["card.ram 0 0 64 40 640 400", "card.ewe 0 0 20 12 640 400"]);
  });
});
