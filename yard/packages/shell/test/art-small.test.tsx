// Every painting's own very small copy stands in its place until it is here (art/small.ts, node/small.ts). Ruling 5.144, and
// a bug (a stranger's first look at Last Train, 2026-12-23): two men made of rectangles stood beside a painted cow, and he
// thought something had failed to load.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { build } from "vite";
import { withStart } from "../node/early.ts";
import { packed, yardSmall } from "../node/small.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { AGAIN_MS } from "../src/art/again.ts";
import { forgetComing, hasLanded, keepStills } from "../src/art/coming.ts";
import { SMALL_LIST, forgetSmall, keepSmall, keyOf } from "../src/art/small.ts";
import type { ArtTable, GameShape } from "../src/game.ts";
import { StageFallback } from "../src/stage/fallback.tsx";
import { Art } from "../src/ui/Art.tsx";
import { mounted } from "./mounted.ts";
import { fixtureTable, scene } from "./stage/fixture.ts";

const RAM = "card-ram-Ab_3-xY9.webp";
const art: ArtTable = {
  picture: (key) => (key === "card/none" ? null : key === "card/ram" ? RAM : `${key}.webp`),
  figure: (a, pose) => `${a}.${pose}.webp`,
  standIn: (key) => () => `<svg xmlns="http://www.w3.org/2000/svg"><title>drawn ${key}</title></svg>`,
};
const card = (key: string) => (
  <StoreContext.Provider value={{ game: { art } } as unknown as Store<GameShape>}>
    <Art artKey={key} w={100} h={50} />
  </StoreContext.Provider>
);
/** What a card's picture shows of itself now. */
const shows = (key: string): "its copy" | "the drawing" | "nothing yet" => {
  const m = renderToStaticMarkup(card(key));
  return m.includes("data:cut") ? "its copy" : m.includes(encodeURIComponent(`drawn ${key}`)) ? "the drawing" : "nothing yet";
};

/** What was asked for, and each one's coming or not. */
let line: { readonly src: string; onload: () => void; onerror: () => void }[] = [];
const last = (url: string) => line.findLast((i) => i.src.endsWith(url))!;
/** The build's own list, where the page names one. */
let list: string | null = null;
const settles = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

describe("a painting on its way", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    forgetComing();
    forgetSmall();
    line = [];
    list = null;
    vi.stubGlobal("Image", class {
      onload = () => {};
      onerror = () => {};
      #src = "";
      get src() { return this.#src; }
      set src(to: string) { this.#src = to; line.push(this); }
    });
    // A canvas that says what was cut for it.
    vi.stubGlobal("document", {
      images: [],
      querySelector: () => (list === null ? null : { content: list }),
      createElement: () => ({ width: 0, height: 0, getContext: () => ({ drawImage() {} }), toDataURL: () => "data:cut" }),
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const chosen = { sheets: [{ url: "one.webp", of: "card/ram 0 0 28 20 1400 1000;duelist.idle 28 0 24 32 600 800" }], address: (name: string) => (name === "card/ram" ? RAM : `${name}.webp`) };

  it("stands in its own small copy, never in the drawing made in code, and is itself once it is here", async () => {
    keepSmall(chosen);
    await settles();
    expect(shows("card/ram")).toBe("nothing yet");
    last("one.webp").onload();
    expect(shows("card/ram")).toBe("its copy");
    expect(shows("card/none"), "it has no painting").toBe("the drawing");
    hasLanded(RAM);
    expect(shows("card/ram")).toBe("nothing yet");
  });

  it("has the drawing only while the copies did not come either", async () => {
    keepSmall(chosen);
    await settles();
    last("one.webp").onerror();
    await settles();
    expect(shows("card/ram")).toBe("the drawing");
    await settles(AGAIN_MS[0]);
    last("one.webp").onload();
    await settles();
    last("one.webp").onload();
    expect(shows("card/ram")).toBe("its copy");
  });

  it("is so for a figure of the stage that is drawn in the page", async () => {
    const drawn = () => renderToStaticMarkup(<StageFallback scene={scene([{ id: "foe" }])} table={fixtureTable()} art={art} tokens={{ keyline: null, flash: "#fff", pool: "#fff", dark: "#000", rim: "#fff", shade: "#000" }} />);
    keepSmall(chosen);
    await settles();
    expect(drawn()).not.toMatch(/drawn(?:%20| )duelist/);
    last("one.webp").onload();
    expect(drawn()).toContain("data:cut");
  });

  it("stands in the copy the build made where the game chose none, and in the drawing where that list does not come", async () => {
    list = "small-11111111.json";
    vi.stubGlobal("fetch", async () => new Response("", { status: 404 }));
    keepSmall();
    await settles(1000);
    expect(shows("card/ram")).toBe("the drawing");
    vi.stubGlobal("fetch", async () => Response.json([{ url: "small-22222222.webp", of: "Ab_3-xY9 0 0 28 20 1400 1000" }]));
    keepSmall();
    await settles();
    last("small-22222222.webp").onload();
    expect(shows("card/ram")).toBe("its copy");
  });
});

// 2026-12-24: one game's sheet lays a ground behind its pictures by `background: ... !important`, and each was a box of one colour.
it("a copy is seen on whatever ground a game's sheet lays behind its pictures", async () => {
  forgetComing();
  vi.stubGlobal("Image", class {});
  keepStills({ "card/ewe.webp": "data:image/webp;base64,AA==" });
  const page = await mounted(card("card/ewe"));
  expect(page.of("img")[0]!["style background-image"]).toBe('url("data:image/webp;base64,AA==") !important');
});

describe("the sheets a build makes", () => {
  it("lay every copy whole on the sheet, none over another", () => {
    const { h, at } = packed(Array.from({ length: 90 }, (_, i) => ({ name: `n${i}`, w: 8 + 2 * (i % 17), h: 16 + 2 * (i % 9) })));
    expect(at).toHaveLength(90);
    for (const a of at) {
      expect(a.x + a.w <= 512 && a.y + a.h <= h).toBe(true);
      for (const b of at) if (a !== b) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
    }
  });

  const able = (() => {
    try {
      return execFileSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).includes("libwebp");
    } catch {
      return false;
    }
  })();

  it.skipIf(!able)("come with the page of a game that says nothing of them, and name each picture as its built file is named", async () => {
    const from = mkdtempSync(join(tmpdir(), "yard-small-"));
    try {
      const file = join(from, "card.webp");
      execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "nullsrc=s=300x200,geq=random(1)*255:128:128", "-frames:v", "1", file]);
      writeFileSync(join(from, "index.html"), `<!doctype html><head></head><body><script type="module" src="./game.js"></script></body>`);
      writeFileSync(join(from, "game.js"), `import card from "./card.webp";\ndocument.title = card;`);
      const made = await build({ root: from, configFile: false, logLevel: "error", base: "./", build: { write: false, assetsInlineLimit: 0 }, plugins: [yardSmall(join(from, "kept"), async () => ({ order: [file], poses: new Set<string>() }))] });
      const files = new Map((made as Extract<typeof made, { output: unknown }>).output.map((f) => [f.fileName, "source" in f ? String(f.source) : f.code] as const));
      const at = new RegExp(`<meta name="${SMALL_LIST}" content="([^"/]+)">`).exec(files.get("index.html")!)![1]!;
      const [sheet] = JSON.parse(files.get(`assets/${at}`)!) as { url: string; of: string }[];
      expect(files.has(`assets/${sheet!.url}`)).toBe(true);
      expect(sheet!.of.split(" ")[0]).toBe(keyOf([...files.keys()].find((f) => f.includes("card"))!));
      // Regression (one game's lead on a slow line, 2026-12-25): the script asked for them, and they came two answers after it.
      const later = /<template [^>]*>(.*)<\/template>/.exec(withStart(files.get("index.html")!, ""))![1]!;
      expect(later.split("<link ").slice(2).map((link) => [/ as="(\w+)"/.exec(link)![1], / href="([^"]+)"/.exec(link)![1]])).toEqual([["fetch", `./assets/${at}`], ["image", `./assets/${sheet!.url}`]]);
    } finally {
      rmSync(from, { recursive: true, force: true });
    }
  });
});
