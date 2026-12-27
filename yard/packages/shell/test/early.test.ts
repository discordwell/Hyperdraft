// The title before the script (src/app/early.ts, node/early.ts): it is the title the script then draws and offers what the
// store would, and what the page asks for comes in the order he gains most by. What a press on it does, in a browser:
// gfx/input/early-ways.ts. Why each of these is kept: KEEP.md.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import type { EarlyTitle } from "../node/early.ts";
import { clientForEarly, dressFor, pagesShown, quietMarkup, scriptOf, sheetFor, titlesOf, withEarlyTitle, withFaces } from "../node/early.ts";
import type { EarlyTitles, Kept } from "../src/app/early.ts";
import { BESIDES, FILES_MS, comingPictures, earlyMarkup, earlyUpright, keptNow, leftBuild, leftStills, standEarly, startScript } from "../src/app/early.ts";
import { Store } from "../src/app/store.ts";
import * as drawing from "../src/app/early-draw.tsx";
import type { GameClient, GameShape } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import { boxOf } from "../src/layout/screens.ts";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, readSettings, writePast, writeSettings } from "../src/session/save.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { tiny } from "./fixture/game.tsx";

// Who watches the script it starts is tested by itself (lost.test.ts).
vi.mock("../src/app/lost.ts", () => ({ watchScript: () => {} }));
afterEach(() => (vi.unstubAllGlobals(), vi.useRealTimers()));

const NEW: Kept = { save: false, runs: 0, streak: false, device: null };
const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
const game = tiny as unknown as GameClient<GameShape>;

describe("the title before the script", () => {
  /** One whose title shows pictures, one that is drawn in code, and one dressed by a sheet the game puts in itself. */
  const GAMES = ["only-skating", "pelagic", "moult"];
  /** The windows most play in, and two between those a title is drawn at. */
  const WINDOWS = [[1728, 934], [750, 340], [844, 390], [1366, 700], [800, 360]] as const;
  /** Markup without what a drawing is stretched by, how far a move by the clock has got, and the marks of his last runs, which are not shown yet. */
  const bare = (html: string): string => html.replace(/data:image\/(?:svg\+xml|webp)[^&"]*/g, "").replace(/animation-delay:-?[\d.]+m?s/g, "").replace(/\ue001\d+\ue002/g, "").replace(/<span[^>]*data-past-run=.*?<\/svg><\/span>/g, "");
  /** What would ask the network for something: neither a drawing's mark, nor written out in the page itself, nor a place in it. */
  const ASKS = /\bsrc="(?!data:)|url\((?!(?:&quot;|["'])?(?:\ue001|data:|#|%23))|<link\b|@import/;

  it.each(GAMES)("is the one the script draws in the windows most play in and between them, stands in small copies and asks for nothing: %s", { timeout: 120_000 }, async (id) => {
    const m = readManifest(id), { client, other, sheets } = await clientForEarly(m);
    // Regression (2026-12-24): a title brought every picture its client fetches behind it, and stood after ten seconds in place of two.
    expect(client.art?.part?.now().it ?? null).toBeNull();
    const fills = client.titleFills ?? client.fillsWindow === true;
    const boxes = WINDOWS.flatMap(([w, h]) => ((fit) => (fit.ok ? [fit.box] : []))(boxOf({ w, h }, client.forms ?? [], undefined, fills)));
    const shown = other.shownOn(pagesShown(client as never, other), boxes), pictures = [...shown.pictures.keys()];
    // A copy whose address has numbers in it, which are none of the page's sizes.
    const stills = Object.fromEntries([...pictures, ...shown.paintings.keys()].map((name, i) => [name, `data:image/webp;base64,UklGR${i}/1e5+20=`]));
    const titles = titlesOf(client as never, other, m.title, { records: true, urlOf: (address) => (pictures.includes(address) ? `./assets/${pictures.indexOf(address)}.webp` : null) }, stills);
    // Regression (2026-12-23): one game's title stood bare until the script came, without a sheet of its own.
    expect(dressFor(titles, other.lookOf(client).css, sheets).bare).toEqual([]);
    const stood = new Set<string>();
    for (const box of boxes)
      for (const kept of [NEW, { save: true, runs: 3, streak: true, device: titles.device.length > 0 ? 0 : null }, { save: "won", runs: 3, streak: true, device: null }] as const) {
        const html = earlyMarkup(titles, kept, box)!, at = `${JSON.stringify(box.size)}, ${JSON.stringify(kept)}`;
        for (const [name, still] of Object.entries(stills)) if (html.includes(still)) stood.add(name);
        other.keepStills(stills);
        const [early, script] = [bare(html).replace(/^<div[^>]*>|<\/div>$/g, ""), bare(quietMarkup(other.titleOf(client, kept, false, true)(box)).text)];
        expect(early.replace(NUMBER, "#"), at).toBe(script.replace(NUMBER, "#"));
        const [a, b] = [early, script].map((s) => s.match(NUMBER)!.map(Number));
        expect(Math.max(...a!.map((x, i) => Math.abs(x - b![i]!))), at).toBeLessThan(1.5);
      }
    for (const [name, still] of Object.entries(stills)) if (earlyUpright(titles)?.includes(still)) stood.add(name);
    // Each picture has its copy there, and the script is told of it by the address it has the picture at.
    expect([...stood].sort()).toEqual(Object.keys(stills).sort());
    expect(Object.keys(titles.stills)).toEqual(pictures.map((_, i) => `./assets/${i}.webp`));
    for (const text of titles.pages.flatMap((p) => p.texts)) expect(text).not.toMatch(ASKS);
  });

  // Regression (2026-12-23): a phone held upright showed a bare waiting page until the script came.
  it("is the game's own page on a phone held upright, where that is drawn without the script", () => {
    const upright = (cover: object, words = {}) => earlyUpright(titlesOf({ ...game, words: { ...game.words, ...words }, cover } as never, drawing, "Tiny"));
    const scene = () => createElement("i", null, "the road"), early = upright({ scene, early: true });
    expect([early?.includes("the road"), early?.includes("Turn the phone."), upright({ scene })]).toEqual([true, true, null]);
    expect(upright({ picture: "./road.webp", wide: 1.6, keeps: [0, 1] })).toContain("Turn the phone.");
    // Regression (ADDENDUM-776, 2026-12-26): one game's sentence showed the marks of its stress there.
    expect(upright({ scene, early: true }, { hook: "It is *your* road." })).toContain("It is <em>your</em> road.");
  });

  // Asked by the owner, 2026-12-24: every title starts Regular, Hard and the Tutorial in one press, with no page between.
  it("begins Regular and Hard in one press, and asks before it gives a run up", () => {
    const titles = titlesOf(game as never, drawing, "Tiny", { records: true }), fit = boxOf({ w: 1728, h: 934 }, titles.forms, undefined, titles.fills);
    if (!fit.ok) throw new Error("no box");
    const [first, again] = [false, true].map((save) => earlyMarkup(titles, { ...NEW, save }, fit.box)!), controls = (html: string) => [...html.matchAll(/data-control="(continue|new-[a-z]+)"/g)].map((m) => m[1]);
    expect([controls(first!), controls(again!)]).toEqual([["new-regular", "new-hard"], ["continue", "new-regular", "new-hard"]]);
    expect([first, again].map((html) => html!.includes("Press again to give it up"))).toEqual([false, true]);
  });

  // Regressions (2026-12-23, 24): one title had no name, which is a drawing in its page's rules; another's round signs stood
  // square, and a story had no floor, for what one part of a drawing names of another was taken for a file's address.
  it("keeps every drawing whole, with what its parts name of one another", () => {
    const svg = '<svg><path fill="url(#w)"/></svg>', address = `data:image/svg+xml,${encodeURIComponent(svg)}`, rules = `h1{background:url("${address}")} h2{background:url("/gone.webp")}`;
    expect(quietMarkup(`<img src="${address}"/>`).text).toContain(address);
    const own = quietMarkup(renderToStaticMarkup(createElement("style", null, rules)));
    expect([own.drawings, own.text.includes("gone")]).toEqual([[svg], false]);
    const sheet = sheetFor({ id: "own", css: rules, at: "head" }, () => null);
    expect([sheet.includes(address), sheet.includes("gone")]).toEqual([true, false]);
  });
});

describe("what the title offers", () => {
  const titles = { ns: game.ns, schema: game.engine.schema, contentHash: Object.fromEntries(game.engine.variants.map((v) => [v.name, game.engine.contentHash(v.name)])), skin: game.skin.skins[0].id, device: [['"a":1', '"b":'], ['"a":1']] } as unknown as EarlyTitles;
  const saveKey = storageKey(game.ns, KEY.save);
  /** A browser with a run begun in it, its save changed so. */
  function begun(change: object = {}) {
    const at = memoryStore();
    new Store<GameShape>({ game, clock: new ManualClock(), storage: at, strict: true, randomSeed: () => 1, replayer: fakeReplayer }).send({ kind: "newRun", difficulty: "regular", variant: null });
    at.setItem(saveKey, JSON.stringify({ ...JSON.parse(at.getItem(saveKey)!), ...change }));
    return at;
  }
  const ended = (won: boolean) => ({ run: { difficulty: "regular", fought: true, end: { won, difficulty: "regular", row: 0, best: 0, wins: 0, record: false } }, ...(won ? { won } : {}) });

  // Regression (2026-12-22): a run that was won stood there as one to go back to.
  it("is a run to go on with, and of one that has ended its ending alone, which a lost one has while he can go back into it or keep it", () => {
    const lost = { ...ended(false), undo: null, rec: null }, saves = [memoryStore(), null, begun(), begun(lost), begun(ended(true)), begun({ ...lost, undo: { base: {}, keys: ["end"] } }), begun({ ...lost, rec: {} })];
    expect(saves.map((at) => keptNow(titles, at)?.save)).toEqual([false, false, true, false, "won", "won", "won"]);
  });

  it("waits for the script where only that can say: a save of another build, but where the game carries runs over, and another skin", () => {
    const old = begun({ contentHash: "another" }), dressed = memoryStore();
    writeSettings(dressed, game.ns, { ...readSettings(dressed, game.ns), skin: "another" });
    expect([keptNow(titles, old), keptNow({ ...titles, carries: true }, old)?.save, keptNow(titles, dressed)]).toEqual([null, true, null]);
  });

  it("says his finished runs, his wins in a row, and what the game keeps on the device", () => {
    const at = memoryStore(), run = (won: boolean) => ({ won, difficulty: "regular" as const, at: null, where: null, by: null });
    writePast(at, game.ns, withRun(withRun(NO_PAST, run(false)).past, run(true)).past);
    at.setItem(storageKey(game.ns, KEY.device), '{"a":1}');
    expect(keptNow(titles, at)).toEqual({ save: false, runs: 2, streak: true, device: 1 });
  });
});

describe("the title's pictures", () => {
  const COPY = "data:image/webp;base64,AA==", HALL = "https://a.example/assets/hall-1.jpg", NEXT = "https://a.example/assets/next-1.jpg";
  /** A place on the page a picture lies in, drawn with its copy, and how its move over it ends. */
  function place(copy = COPY) {
    const moves: { onfinish: () => void; cancel: () => void }[] = [];
    return { src: "", decoding: "", style: { backgroundImage: `url("${copy}")`, backgroundPosition: "50% 0%", objectPosition: "-200vw 0" }, moves, animate: () => (moves.push({ onfinish: () => {}, cancel: () => {} }), moves.at(-1)!) };
  }
  const page = (...places: ReturnType<typeof place>[]) => ({ querySelectorAll: () => places }) as unknown as ParentNode;
  /** The pictures asked for, in order, and what brings one or loses it. */
  function line() {
    const asked: { readonly src: string; readonly now: () => string; readonly comes: (lost?: boolean) => Promise<void> }[] = [];
    vi.stubGlobal("Image", class {
      src = "";
      removeAttribute = () => void (this.src = "");
      decode = () => new Promise<void>((ok, no) => void asked.push({ src: this.src, now: () => this.src, comes: (lost = false) => (lost ? no(new Error("lost")) : ok(), new Promise((on) => setTimeout(on, 0))) }));
    });
    return asked;
  }

  // Regression (2026-12-24): the script asked for them, and a title stood in its blurred copies until it had come and run.
  it("are asked for before the script, once each, and come over their copies in the same place", async () => {
    const asked = line(), pictures = comingPictures({ [HALL]: COPY }), [one, over] = [place(), place()];
    pictures.show(page(one, over));
    pictures.ask();
    await asked[0]!.comes();
    // Its copy stands until the picture is wholly over it.
    expect([asked.map((a) => a.src), pictures.left().here, one.src]).toEqual([[HALL], [HALL], ""]);
    for (const p of [one, over]) p.moves[0]!.onfinish();
    for (const p of [one, over]) expect(p).toMatchObject({ src: HALL, style: { backgroundImage: "none", objectPosition: "50% 0%" } });
    // On a page drawn anew it stands at once.
    const again = place();
    pictures.show(page(again));
    expect([again.src, again.moves.length, asked.length]).toEqual([HALL, 0, 1]);
  });

  it("leave their copy where one is lost, and the line to the run as he goes on from the title", async () => {
    const asked = line(), pictures = comingPictures({ [HALL]: COPY, [NEXT]: "data:image/webp;base64,BB==" }), one = place();
    pictures.show(page(one, place("data:image/webp;base64,BB==")));
    pictures.ask();
    await asked[0]!.comes(true);
    pictures.stop();
    expect([one.src, one.moves.length, asked[1]!.now(), pictures.left()]).toEqual(["", 0, "", { here: [], coming: [] }]);
  });

  it("have their copies on the script's title too, by the addresses it has the pictures at", () => {
    const storage = memoryStore();
    // A title that is not told from here: another skin's.
    writeSettings(storage, tiny.ns, { ...readSettings(storage, tiny.ns), skin: "another" });
    for (const [name, it] of Object.entries({ localStorage: storage, location: { search: "" }, document: { baseURI: "https://a.example/play/game/index.html" }, yardEarly: undefined })) vi.stubGlobal(name, it);
    standEarly({ ns: tiny.ns, skin: tiny.skin.skins[0].id, drawings: ["<svg/>", COPY], stills: { "./assets/hall-1.webp": 1 }, weighs: { "./assets/hall-1.webp": 90 } } as unknown as EarlyTitles, null as unknown as HTMLElement);
    expect(leftStills()).toEqual({ "https://a.example/play/game/assets/hall-1.webp": COPY });
  });
});

describe("the script's files", () => {
  /** A page of 51 KB from 350 ms away, at 130 KB a second. */
  const SLOW = { requestStart: 5, responseStart: 355, responseEnd: 747, encodedBodySize: 51 * 1024, transferSize: 51 * 1024 + 300 };

  /** A page with a title and its pictures, and what it has asked for and started so far, in order. `slow`: it came as the owner's line brings it. `table`: a run's first page needs a file besides. `upright`: it is that of a phone held upright. */
  function page(o: { upright?: boolean; bare?: boolean; hidden?: boolean; old?: boolean; slow?: boolean; table?: boolean } = {}) {
    vi.useFakeTimers();
    vi.spyOn(performance, "getEntriesByType").mockReturnValue(o.slow === true ? [SLOW as PerformanceNavigationTiming] : []);
    const started: string[] = [], on = new Map<string, () => void>();
    const file = (kb: string, more: object = {}) => ({ getAttribute: () => kb, hasAttribute: () => false, onload: () => {}, onerror: () => {}, ...more });
    const link = file("400", { href: "a.js", crossOrigin: "anonymous", relList: { supports: () => o.old !== true } }), other = file("450");
    // Out of the template before that goes in, or it would be asked for with the rest.
    const table = file("120", { src: "table.js", hasAttribute: (name: string) => name === BESIDES, remove: () => void (inside = [link, other]) });
    let inside: object[] = o.table === true ? [link, other, table] : [link, other];
    const map = { src: "names" }, files = { querySelector: (what: string) => (!what.includes("importmap") ? link : started.includes("names") ? null : map), querySelectorAll: () => inside };
    let [here, painted] = [() => {}, () => {}];
    const builds = vi.fn(() => Promise.resolve("build.json" as unknown as Response));
    vi.stubGlobal("yardBuild", undefined);
    vi.stubGlobal("fetch", builds);
    vi.stubGlobal("yardEarly", { pictures: { settled: () => new Promise<void>((ok) => (here = ok)), ask: () => void started.push("pictures"), now: () => void started.push("the upright picture"), kb: () => 121 } });
    vi.stubGlobal("addEventListener", (name: string, then: () => void) => on.set(name, then));
    // The face the title is drawn in, and one of the pages after it.
    const face = (name: string, status: string) => ({ status, load: () => (started.push(name), Promise.reject(new Error("the line dropped"))) });
    vi.stubGlobal("document", { fonts: [face("the title's letters", "loading"), face("letters", "unloaded")], baseURI: "https://a.example/play/game/", hidden: o.hidden === true, readyState: "interactive", querySelector: (what: string) => (what.includes("upright") && o.upright !== true ? null : { content: files }), querySelectorAll: () => [], createElement: () => ({}), head: { append: (s: object) => void started.push(s === files ? (inside.includes(table) ? "files and table" : "files") : (s as { src: string }).src) } });
    vi.stubGlobal("PerformanceObserver", class {
      constructor(then: (seen: { getEntriesByName(n: string): readonly string[] }) => void) {
        painted = () => then({ getEntriesByName: (n) => (n === "first-contentful-paint" ? [n] : []) });
      }
      observe() {}
    });
    startScript({ hasAttribute: () => o.bare !== true } as unknown as HTMLElement);
    const then = (does: () => void) => async () => (does(), await vi.advanceTimersByTimeAsync(0));
    return { started, builds, seen: then(() => painted()), here: then(() => here()), press: then(() => on.get("pointerdown")!()), types: then(() => on.get("keydown")!()), turn: then(() => on.get("resize")!()), late: () => vi.advanceTimersByTimeAsync(FILES_MS), one: then(() => link.onload()), lost: then(() => (link.onload(), other.onerror())) };
  }
  const FILES = ["names", "files", "letters"];

  // Regression (2026-12-24): asked for together, the picture came last, and the title stood blurred for as long as the files took.
  it.each(["here", "press", "types", "late"] as const)("come behind the title's pictures on a good line, until those are here, he presses something or four seconds are over (%s)", async (how) => {
    const p = page();
    await p.seen();
    expect(p.started).toEqual(["pictures"]);
    await p[how]();
    // The map of their names before any of them (a second visit's title answered no press, 2026-12-24), and the letters of the
    // pages after the title with them (the script asked for those as it stood there, 1.1 s, 2026-12-24).
    expect(p.started).toEqual(["pictures", ...FILES, "a.js"]);
  });

  // Regression (eleven games opened on the owner's line, 2026-12-24): eight files waited up to four seconds for the title's
  // pictures, and whoever pressed waited for both.
  it("come before the title's pictures on a slow line, and start once the title is seen, once", async () => {
    const p = page({ slow: true });
    expect(p.started).toEqual(FILES);
    await p.seen();
    await p.late();
    expect(p.started).toEqual([...FILES, "a.js"]);
    // One of them is lost.
    await p.lost();
    expect(p.started).toEqual([...FILES, "a.js", "pictures"]);
  });

  // Regression (2026-12-25, a stranger's first seconds on a phone): behind the files the picture of the upright page stood blurred
  // for five seconds, and on this line for eight. Nobody plays there, so it goes first; who turns the phone waits for no picture.
  it.each(["turn", "late"] as const)("come behind the picture of a phone held upright on a slow line too (%s)", async (how) => {
    const p = page({ slow: true, upright: true });
    await p.seen();
    expect(p.started).toEqual(["the upright picture"]);
    await p[how]();
    expect(p.started).toEqual(["the upright picture", ...FILES, "a.js"]);
  });

  // Asked by a game's lead, 2026-12-24: its button was full after 6 seconds and the page came after 14, nine tenths of a second
  // of it between the script's last file and the first word for the one its table is.
  it("have what a run's first page needs besides asked for while the last of them is on its way", async () => {
    const p = page({ slow: true, table: true });
    expect(p.started).toEqual(FILES);
    await p.one();
    expect(p.started).toEqual([...FILES, "table.js"]);
  });

  it.each([["no title stands", { bare: true }], ["nobody looks", { hidden: true }], ["the browser knows no such link", { old: true }]])("start at once where %s", (_, o) => {
    expect(page({ ...o, slow: true }).started).toEqual([...FILES, "a.js"]);
  });

  // Regression (2026-12-24): a run he had asked for before the script stood waited a whole way there and back for that word.
  it("bring the word which build stands there now, asked for once", async () => {
    const { builds } = page({ slow: true });
    expect([builds.mock.calls.length, await leftBuild()!("")]).toEqual([1, "build.json"]);
  });
});

describe("the page it is written into", () => {
  const html = '<html><head><title>T</title><script type="module" crossorigin src="./assets/index-1.js"></script></head><body><div id="root"><p>waiting</p></div></body></html>';
  const FONT = 'url("/@fs/x/a.woff2")', urlOf = (file: string) => (file === "/@fs/x/a.woff2" ? "./assets/a-1.woff2" : null);
  const t: EarlyTitle = { named: [], shows: [], css: "", sheets: [{ id: "look", at: "body", css: ".b{}" }], early: "", script: "stand()", faces: [{ family: "Waits", source: FONT, descriptors: { display: "block" } }, { family: "Swaps", source: FONT, descriptors: { display: "swap" } }, { family: "Silent", source: FONT, descriptors: {} }, { family: "Lost", source: 'url("/gone.woff2")', descriptors: {} }] };

  // Regression (2026-12-24): six fonts were asked for in the head, and shared the line with the title itself.
  it("asks for nothing before the title: its letters, the script's files and what a run needs besides come behind it, in that order", () => {
    const page = withEarlyTitle(html, t, urlOf, () => 9.6, [{ url: "./assets/table-1.js", part: true }]), asks = /(?:href|src)="([^"]*)"/g;
    expect([...page.slice(0, page.indexOf("stand()")).matchAll(asks)]).toEqual([]);
    expect([...new Set([...page.matchAll(asks)].map((m) => m[1]))]).toEqual(["./assets/a-1.woff2", "./assets/index-1.js", "./assets/table-1.js"]);
  });

  // Regressions (2026-12-23, 24): each word of a title stood in the device's face first and changed under the player's eyes, and
  // two buttons' words ran out over them. The page that only waits is all words, and shows them at once.
  it("has a face's words wait for it as its skin says, and where that says nothing on the title alone", () => {
    const said = (page: string) => [...page.matchAll(/font-family:"(\w+)"[^}]*font-display:(\w+)/g)].map((m) => m[2]);
    expect([said(withEarlyTitle(html, t, urlOf)), said(withFaces(html, t.faces, urlOf))]).toEqual([["block", "swap", "block"], ["block", "swap", "swap"]]);
  });

  // Regression (2026-12-23): it had the name of the game's own sheet, which the game then never put in.
  it("leaves the name of a game's own sheet to that", () => {
    expect(withEarlyTitle(html, t, urlOf)).not.toMatch(/<style[^>]*\sid="look"/);
  });

  it("holds the title's words in a script none of them ends", async () => {
    expect(await scriptOf({ ns: "yard.x", texts: ["</script><!-- <p>words</p>"] } as unknown as EarlyTitles)).not.toMatch(/<\/script|<!--/i);
  });
});
