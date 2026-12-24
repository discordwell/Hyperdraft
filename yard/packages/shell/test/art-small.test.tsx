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
import { build } from "vite";
import { packed, plainSheets, shownBy, smallSheets, yardSmall } from "../node/small.ts";
import { sizeOf } from "../node/pictures.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { AGAIN_MS } from "../src/art/again.ts";
import { LOOK_MS, QUIET_LOOKS, forgetComing, hasLanded } from "../src/art/coming.ts";
import { SMALL_LIST, forgetSmall, keepSmall, keyOf, sizeOf as sizeOfPainting, smallComes } from "../src/art/small.ts";
import type { ArtTable, GameClient, GameShape } from "../src/game.ts";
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

/** Where the page says the build's own list is. */
let list: string | null = null;
/** What was asked for, and each one's coming or not. */
let line: { readonly src: string; onload: () => void; onerror: () => void }[] = [];
const asked = () => line.map((i) => i.src);
const last = (url: string) => line.findLast((i) => i.src === url)!;

beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
  forgetSmall();
  line = [];
  list = null;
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
    querySelector: (meta: string) => (list === null || meta !== `meta[name="${SMALL_LIST}"]` ? null : { content: list }),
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

describe("a painting on its way in a game that chose no copies", () => {
  const at = new URL("../src/art/", import.meta.url).href;
  const ram = "./assets/card-ram-Ab_3-xY9.webp", ewe = "./assets/card-ewe-Cd4e5F6g.webp";
  const named: ArtTable = { ...art, picture: (key) => ({ "card/ram": ram, "card/ewe": ewe })[key] ?? `${key}.webp` };
  const drawn = (key: string) =>
    renderToStaticMarkup(
      <StoreContext.Provider value={{ game: { art: named } } as unknown as Store<GameShape>}>
        <Art artKey={key} w={100} h={50} />
      </StoreContext.Provider>,
    );
  beforeEach(() => void (list = "small-11111111.json"));

  it("stands in the copy the build made of it, and in the drawing made in code until the sheet is here", async () => {
    const got = vi.fn(async () => Response.json([{ url: "small-22222222.webp", of: "Ab_3-xY9 0 0 28 20 1400 1000" }, { url: "small-33333333.webp", of: "Cd4e5F6g 0 0 28 20 1400 1000" }]));
    vi.stubGlobal("fetch", got);
    keepSmall();
    expect(drawn("card/ram")).toContain(drawing("card/ram"));
    await settles();
    expect(got.mock.calls).toEqual([[`${at}small-11111111.json`]]);
    expect(asked(), "each is beside the list, and that beside the script: a page's files may come from another place than the page").toEqual([`${at}small-22222222.webp`]);
    expect(drawn("card/ram"), "its sheet is on its way").toContain(drawing("card/ram"));
    last(`${at}small-22222222.webp`).onload();
    expect(drawn("card/ram")).toMatch(COPY);
    expect(drawn("card/ram")).not.toContain(drawing("card/ram"));
    expect(drawn("card/ewe"), "on the sheet that is not here").toContain(drawing("card/ewe"));
    expect(drawn("card/new"), "on none").toContain(drawing("card/new"));
  });

  it("has its drawing where the list does not come, and where the build made none", async () => {
    for (const none of [async () => new Response("", { status: 404 }), async () => Promise.reject(new TypeError("no line"))]) {
      vi.stubGlobal("fetch", none);
      keepSmall();
      await settles(1000);
      expect(asked()).toEqual([]);
      expect(drawn("card/ram")).toContain(drawing("card/ram"));
    }
    list = null;
    vi.stubGlobal("fetch", () => expect.unreachable());
    keepSmall();
    await settles();
    expect(drawn("card/ram")).toContain(drawing("card/ram"));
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

  /** A picture of this size and at least `LEAST` heavy, for it is noise; or a plain one, light as a sign. */
  const paint = (file: string, size: string, plain = false): string => {
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", plain ? `color=red:s=${size}` : `nullsrc=s=${size},geq=random(1)*255:128:128`, "-frames:v", "1", file]);
    return file;
  };
  const names = (of: string) => of.split(";").map((one) => one.split(" ")[0]).sort();

  it.skipIf(!able)("hold, for a game that chose none, every picture that is heavier than its copy, those a run shows first on the first sheet, and never weigh more together than half a second of a slow line", async () => {
    vi.useRealTimers();
    const from = mkdtempSync(join(dir, "plain-"));
    const files = ["a", "b", "c"].map((key) => ({ key, file: paint(join(from, `${key}.webp`), "300x200") }));
    const sign = { key: "sign", file: paint(join(from, "sign.webp"), "64x64", true) };
    const sheets = await plainSheets([...files, sign], [], join(from, "kept"));
    expect(sheets.map((s) => names(s.of))).toEqual([["a", "b", "c"]]);
    expect(await plainSheets([sign], [], join(from, "kept"))).toEqual([]);
    // A game of 900 paintings: smaller copies, and none left out.
    const many = Array.from({ length: 900 }, (_, i) => ({ key: `n${i}`, file: files[i % 3]!.file }));
    const all = await plainSheets(many, [sign.file, files[2]!.file], join(from, "kept"));
    expect(all).toHaveLength(2);
    expect(names(all[0]!.of).every((n) => Number(n!.slice(1)) % 3 === 2)).toBe(true);
    expect(all.flatMap((s) => names(s.of))).toHaveLength(900);
    expect(all.reduce((n, s) => n + statSync(s.file).size, 0)).toBeLessThan(60_000);
  }, 120_000);

  it("know what a run shows first by the game's own tables, and a figure's other poses, for its idle stands for them", () => {
    const game = {
      art: { ...art, figure: (a: string, pose: string) => (a === "enemy/crow" ? null : `/@fs/f/${a}.${pose === "guard" ? "idle" : pose}.webp?url`) },
      stage: { poses: (a: string) => (a === "enemy/ram" ? ["idle", "attack", "guard"] : ["idle"]) },
      nextPictures: () => ["/@fs/f/one.webp?url", null, "/@fs/f/two.webp?url"],
    } as unknown as GameClient<GameShape>;
    const { order, poses } = shownBy(game, { enemies: { ram: {}, crow: {} } }, (url) => url.slice("/@fs/f/".length, -"?url".length));
    expect(order).toEqual(["one.webp", "two.webp"]);
    expect([...poses], "one drawn with the idle's own file is no other pose").toEqual(["enemy/ram.attack.webp"]);
  });

  it.skipIf(!able)("come with the page of a game that says nothing of them, each picture named as its built file is", async () => {
    vi.useRealTimers();
    const from = mkdtempSync(join(dir, "page-"));
    paint(join(from, "card.webp"), "300x200");
    paint(join(from, "sign.webp"), "64x64", true);
    writeFileSync(join(from, "index.html"), `<!doctype html><head></head><script type="module" src="./game.js"></script>`);
    writeFileSync(join(from, "game.js"), `import card from "./card.webp";\nimport sign from "./sign.webp";\ndocument.title = card + sign;`);
    const shown = async () => ({ order: [join(from, "card.webp")], poses: new Set<string>() });
    const made = await build({ root: from, configFile: false, logLevel: "error", base: "./", build: { write: false, assetsInlineLimit: 0 }, plugins: [yardSmall(join(from, "kept"), shown)] });
    const files = new Map((made as Extract<typeof made, { output: unknown }>).output.map((f) => [f.fileName, "source" in f ? String(f.source) : f.code] as const));
    const at = new RegExp(`<meta name="${SMALL_LIST}" content="([^"/]+)">`).exec(files.get("index.html")!)![1]!;
    const [sheet] = JSON.parse(files.get(`assets/${at}`)!) as { url: string; of: string }[];
    expect(files.has(`assets/${sheet!.url}`)).toBe(true);
    const card = [...files.keys()].find((f) => f.includes("card"))!;
    expect(sheet!.of).toBe(`${keyOf(card)} 0 0 ${sheet!.of.split(" ").slice(3, 5).join(" ")} 300 200`);
  });
});
