// The title before the script (src/app/early.ts, node/early.ts): what the build writes into a game's page is the title
// the script then draws, in the window and for the browser it finds, so nothing moves as the script takes it over.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import type { EarlyTitle } from "../node/early.ts";
import { clientForEarly, dressFor, pageOf, pagesShown, quietMarkup, scriptOf, titlesOf, toldOf, withEarlyTitle, withFaces, withStart } from "../node/early.ts";
import { shellGameIds } from "../node/load.ts";
import { stillSize } from "../node/pictures.ts";
import type { Asked, EarlyTitles, Kept, Row } from "../src/app/early.ts";
import { BESIDES, FILES_MS, PICTURES_MS, askedNow, comingPictures, earlyMarkup, earlyUpright, keptNow, leftBuild, leftStills, markupAt, rounded, rowsOf, standEarly, startScript, takes } from "../src/app/early.ts";
import { Store } from "../src/app/store.ts";
import * as drawing from "../src/app/early-draw.tsx";
import { startsHere } from "../src/app/starts.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import { boxOf } from "../src/layout/screens.ts";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, readSettings, writeLast, writePast, writeSettings } from "../src/session/save.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { tiny } from "./fixture/game.tsx";

// Who watches the script it starts is tested by itself (lost.test.ts).
vi.mock("../src/app/lost.ts", () => ({ watchScript: () => {} }));

/** Games whose title draws only in a browser: they open on the waiting page (node/waiting.ts). */
const IN_A_BROWSER = ["broadside"];

const NEW: Kept = { save: false, runs: 0, streak: false, device: null };
const FIRST_RUN: Asked = { hard: false, save: false, streak: false, notice: false };
const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;

/** Markup with what stands in for its pictures and the marks of his last runs out of it, and how far a move that goes by the clock has got: a drawing is stretched to its place, and the marks are not shown. */
const bare = (html: string): string => html.replace(/data:image\/(?:svg\+xml|webp)[^&"]*/g, "").replace(/animation-delay:-?[\d.]+m?s/g, "").replace(/\ue001\d+\ue002/g, "").replace(/<span[^>]*data-past-run=.*?<\/svg><\/span>/g, "");

/** What would ask the network for something: an address that is neither a drawing's mark, nor written out in the page itself, nor a place in it. */
const ASKS = /\bsrc="(?!data:)|url\((?!(?:&quot;|["'])?(?:\ue001|data:|#|%23))|<link\b|@import/;

describe("the title before the script", () => {
  // Regression (2026-12-24): a title that brings its own letters written out in its rules was taken for one that asks for them.
  it("asks the network for nothing where its pictures and letters are written out in it", () => {
    for (const asks of ['<img src="./a.webp">', "url(./a.woff2)", 'url("https://a.b/c.woff2")', "url(&quot;./a.webp&quot;)", '<link rel="preload">', '@import "a.css"']) expect(asks, asks).toMatch(ASKS);
    for (const none of ['<img src="data:image/webp;base64,UklG">', 'src: url("data:font/woff2;base64,d09G") format("woff2")', "url(data:font/woff2;base64,d09G)", "url(&quot;\ue0014\ue002&quot;)", 'url("\ue0014\ue002")', "fill:url(#ink)"]) expect(none, none).not.toMatch(ASKS);
  });

  // A whole client is loaded, and drawn some hundreds of times: 5 to 20 s with the machine to itself, and over a minute beside other work.
  it.each(shellGameIds().filter((id) => !IN_A_BROWSER.includes(id)))("%s's is the one the script draws", { timeout: 240_000 }, async (id) => {
    const m = readManifest(id);
    const { client, other, sheets } = await clientForEarly(m);
    // Regression (2026-12-24): a title carried every picture its client fetches behind it, and stood after ten seconds in place of two.
    expect(client.art?.part?.now().it ?? null).toBeNull();
    const seen = [[1728, 934], [1512, 860], [1366, 700], [1280, 720], [1024, 768], [1920, 970], [2560, 1080], [844, 390], [750, 340], [667, 331], [800, 360]] as const;
    // Each picture of it has a small copy, whose address is no place for the sizes between two boxes to be read.
    const starts = startsHere({ game: client });
    const boxes = seen.flatMap(([w, h]) => {
      const fit = boxOf({ w, h }, client.forms ?? [], undefined, client.titleFills ?? client.fillsWindow === true);
      return fit.ok ? [fit.box] : [];
    });
    const shown = other.shownOn(pagesShown(client as never, other), boxes);
    const pictures = [...shown.pictures.keys()];
    const stills = Object.fromEntries([...pictures, ...shown.paintings.keys()].map((name, i) => [name, `data:image/webp;base64,UklGR${i}/1e5+20=`]));
    const titles = titlesOf(client as never, other, m.title, { records: true, urlOf: (address) => (pictures.includes(address) ? `./assets/${pictures.indexOf(address)}.webp` : null) }, stills);
    // Regression (2026-12-23): one game's title and another's new-run page stood bare until the script came.
    expect(dressFor(titles, other.lookOf(client).css, sheets).bare).toEqual([]);
    const stood = new Set<string>();
    const newRuns: readonly Asked[] = [{ ...FIRST_RUN, notice: true }, { ...FIRST_RUN, hard: true }, { ...FIRST_RUN, hard: true, save: true, streak: true }];
    const kepts: readonly (Kept | Asked)[] = [...(starts ? [] : newRuns), NEW, { save: true, runs: 0, streak: false, device: null }, { save: true, runs: 3, streak: true, device: titles.device.length > 0 ? 0 : null }, { save: "won", runs: 3, streak: true, device: null }];
    const none = kepts.filter((kept) => "runs" in kept).flatMap((kept) => [...other.shownOn([other.titleOf(client, kept, false, true)], boxes.slice(0, 1)).pictures.keys()].filter((url) => !pictures.includes(url)));
    expect(none, `${id}'s pictures with no small copy`).toEqual([]);
    let drawn = 0;
    for (const [w, h] of seen) {
      const fit = boxOf({ w, h }, titles.forms, undefined, titles.fills);
      if (!fit.ok) continue;
      for (const kept of kepts) {
        // A title that begins a run itself has no page behind it.
        if (titles.starts && !("runs" in kept)) continue;
        const html = earlyMarkup(titles, kept, fit.box)!;
        for (const [name, still] of Object.entries(stills)) if (html.includes(`url(&quot;${still}&quot;)`) || html.includes(`url("${still}")`)) stood.add(name);
        const early = bare(html).replace(/^<div[^>]*>|<\/div>$/g, "");
        other.keepStills(stills);
        const script = bare(quietMarkup(("runs" in kept ? other.titleOf(client, kept, false, true) : other.newRunOf(client, kept))(fit.box)).text);
        const at = `${id} at ${w} by ${h}, ${JSON.stringify(kept)}`;
        expect(early.replace(NUMBER, "#"), at).toBe(script.replace(NUMBER, "#"));
        const [a, b] = [early, script].map((s) => s.match(NUMBER)!.map(Number));
        expect(Math.max(...a!.map((x, i) => Math.abs(x - b![i]!))), at).toBeLessThan(1.5);
        drawn++;
      }
    }
    expect(drawn).toBeGreaterThan(0);
    // The page stands in its pictures' small copies, and hands those of its pictures to the script.
    expect([...stood].sort()).toEqual(Object.keys(stills).sort());
    expect(Object.fromEntries(Object.entries(titles.stills).map(([url, n]) => [url, titles.drawings[n]]))).toEqual(Object.fromEntries(pictures.map((name, i) => [`./assets/${i}.webp`, stills[name]])));
    // It asks the network for nothing: the script's own files are on the same line.
    for (const text of titles.pages.flatMap((p) => p.texts)) expect(text).not.toMatch(ASKS);
  });

  // Regression (2026-12-23): a phone held upright showed a bare waiting page until the script came and drew the game's name and picture.
  it("stands a phone held upright on the game's own page there, where rules alone lay its scene", async () => {
    const { client, other } = await clientForEarly(readManifest("delve"));
    const still = "data:image/webp;base64,UklGR/1e5+20=";
    const of = (game: typeof client) => titlesOf(game, other, "Delve!", {}, { title: still });
    const upright = earlyUpright(of(client))!;
    expect(upright).toContain('data-region="upright"');
    expect(upright).toContain(`url(&quot;${still}&quot;)`);
    expect(upright).toContain("Turn the phone.");
    const scene = (client.cover as { readonly scene: () => null }).scene;
    expect(earlyUpright(of({ ...client, cover: { scene } }))).toBeNull();
  }, 60_000);

  // The owner, 2026-12-24: every title starts Regular, Hard and the Tutorial in one press, with no page between.
  it("has no new-run page behind it where the title starts the runs, but each way to begin, room for the question one asks, and the line about recording", () => {
    const game = tiny as unknown as GameClient<GameShape>;
    const titles = titlesOf(game as never, drawing, "Tiny", { records: true });
    expect([titles.starts, Object.keys(titles.at).filter((k) => k.includes("new-run"))]).toEqual([true, []]);
    for (const [w, h] of [[1728, 934], [750, 340]] as const) {
      const fit = boxOf({ w, h }, titles.forms, undefined, titles.fills);
      if (!fit.ok) throw new Error("no box");
      const at = (kept: Partial<Kept>) => earlyMarkup(titles, { ...NEW, ...kept }, fit.box)!;
      const controls = (html: string) => [...html.matchAll(/data-control="(continue|new-regular|new-hard|lesson|new-run)"/g)].map((m) => m[1]);
      expect(controls(at({}))).toEqual(["new-regular", "new-hard"]);
      expect(controls(at({ save: true }))).toEqual(["continue", "new-regular", "new-hard"]);
      expect([at({}).includes("Press again to give it up"), at({ save: true }).match(/Press again to give it up/g)?.length]).toEqual([false, 2]);
      expect([at({}), at({ save: true })].map((html) => html.includes('data-region="record-notice"'))).toEqual([true, true]);
    }
  });

  it("asks for no picture, and keeps the page's own rules as a browser reads them", () => {
    const { text, drawings } = quietMarkup(`<link rel="preload" as="image" href="/a.webp"/><style>[data-region=&quot;title&quot;] &gt; h1 { text-transform: none; }</style><img src="/a.webp" style="left:0;background-image:url(&quot;data:image/svg+xml,${encodeURIComponent("<svg/>")}&quot;)"/><i style="background:url(/b.png)"></i>`);
    expect(text).toMatch(/^<style>\[data-region="title"\] > h1 \{ text-transform: none; \}<\/style><img src="data:image\/gif[^"]*" style="left:0px;background-image:url\(&quot;\ue0010\ue002&quot;\)"\/><i style="background:none"><\/i>$/);
    expect(drawings).toEqual(["<svg/>"]);
  });

  // Regression (2026-12-23): DELVE!'s blocks are a drawing in its page's own rules, whose quotes React leaves as they are, and its first title had no name.
  // Regression (2026-12-24): what one part of an <img>'s own drawing names of another was blanked as a file's address is, and a title's round signs stood square until the script came.
  it("leaves a drawing an <img> holds as it is, with what its parts name of one another", () => {
    const img = `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg><g clip-path="url(#in)" fill="url(#rim)"/></svg>')}"/>`;
    expect(quietMarkup(img)).toEqual({ text: img, drawings: [] });
  });

  it("keeps a drawing in the page's own rules", () => {
    const rules = (picture: string) => `h1{background:url("${picture}") 0 0/100% 100% no-repeat}`;
    const { text, drawings } = quietMarkup(renderToStaticMarkup(createElement("style", null, rules(`data:image/svg+xml,${encodeURIComponent("<svg/>")}`) + rules("/b.png"))));
    expect(text).toBe(`<style>${rules("\ue0010\ue002")}h1{background:none 0 0/100% 100% no-repeat}</style>`);
    expect(drawings).toEqual(["<svg/>"]);
  });

  it("stands in a picture's own small copy, its address whole at every size", () => {
    const still = "data:image/webp;base64,UklGRh4/1e5+20=";
    const { text, drawings } = quietMarkup(`<img src="/a.webp" style="width:40px;background-image:url(&quot;${still}&quot;);background-size:cover"/>`);
    expect(drawings).toEqual([still]);
    const page = pageOf([text, text.replace("width:40px", "width:80px")], () => 0);
    expect(markupAt(page, [[40, 80]], { w: [100, 200], h: [50] }, (n) => drawings[n]!, { w: 150, h: 50 })).toContain(`style="width:60px;background-image:url(&quot;${still}&quot;);background-size:cover"`);
  });

  it("is written once where sizes agree, and read between them", () => {
    const rows: Row[] = [];
    const page = pageOf(['<i style="left:0px;top:4px"/>', '<i style="left:10px;top:4px"/>', '<i style="left:0px;top:4px"/>', '<b style="left:30px"/>'], (row) => rows.push(row) - 1);
    const grid = { w: [100, 200], h: [50, 60] };
    const at = (w: number, h: number) => markupAt(page, rows, grid, () => "", { w, h });
    expect(page.texts).toHaveLength(2);
    expect(at(100, 50)).toBe('<i style="left:0px;top:4px"/>');
    expect(at(150, 50)).toBe('<i style="left:5px;top:4px"/>');
    // Laid out another way at one of the four sizes round it: the nearest size's, whole.
    expect(at(190, 58)).toBe('<b style="left:30px"/>');
    expect(at(110, 58)).toBe('<i style="left:0px;top:4px"/>');
  });
});

describe("a title's numbers, as the page has them written", () => {
  const grid = { w: [712, 750, 844, 932], h: [300, 340, 390, 430] };
  const each = (of: (w: number, h: number) => number) => grid.h.flatMap((h) => grid.w.map((w) => rounded(of(w, h))));

  it("are shares of the window and of one another where they follow it, and themselves where nothing says them", () => {
    const d = (w: number, h: number) => Math.min(w / 844, h / 390);
    const rows = [each((w, h) => 460 * d(w, h)), each((w) => w - 204), each((w, h) => h - 88 - 32.5 * d(w, h)), each((w, h) => w / 2 - 0.3 * h + 7 * d(w, h)), each((w, h) => (w * h) % 97), each((w, h) => 0.052 * d(w, h))];
    const told = toldOf(rows, grid);
    expect(told.map((t) => ("by" in t ? t.of : null))).toEqual([null, [], [0], [0], null, [0]]);
    const read = rowsOf(told, grid);
    for (const [n, row] of rows.entries()) for (const [i, x] of row.entries()) expect(Math.abs(read[n]![i]! - x), `row ${n} at size ${i}`).toBeLessThanOrEqual(Math.min(0.05, 0.002 * Math.max(...row.map(Math.abs))));
  });
});

describe("what a browser keeps, before the script can say", () => {
  const game = tiny as unknown as GameClient<GameShape>;
  const titles = { ns: game.ns, schema: game.engine.schema, contentHash: Object.fromEntries(game.engine.variants.map((v) => [v.name, game.engine.contentHash(v.name)])), skin: game.skin.skins[0].id, device: [['"a":1', '"b":'], ['"a":1']] } as unknown as EarlyTitles;
  const storage = () => memoryStore();
  const played = (at: ReturnType<typeof memoryStore>) => {
    const store = new Store<GameShape>({ game, clock: new ManualClock(), storage: at, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    return at;
  };
  const saveKey = storageKey(game.ns, KEY.save);

  it("is nothing for a new browser, and for one that keeps nothing", () => {
    expect(keptNow(titles, storage())).toEqual(NEW);
    expect(keptNow(titles, null)).toEqual(NEW);
  });

  it("is a run to go on with, but not one that was lost", () => {
    const at = played(storage());
    expect(keptNow(titles, at)?.save).toBe(true);
    const end = { won: false, difficulty: "regular", row: 0, best: 0, wins: 0, record: false };
    at.setItem(saveKey, JSON.stringify({ ...JSON.parse(at.getItem(saveKey)!), run: { difficulty: "regular", fought: true, end } }));
    expect(keptNow(titles, at)?.save).toBe(false);
  });

  // Regression (2026-12-22): a run that was won stood on the title as one to go back to, and the new-run page kept a place
  // for what a new run gives up, which over a won one is nothing.
  it("is a run that is won, whose ending alone is left, and which a new one does not give up", () => {
    const at = played(storage());
    const end = { won: true, difficulty: "regular", row: 1, best: 1, wins: 1, record: false };
    at.setItem(saveKey, JSON.stringify({ ...JSON.parse(at.getItem(saveKey)!), run: { difficulty: "regular", fought: true, end }, won: true }));
    const kept = keptNow(titles, at)!;
    expect(kept.save).toBe("won");
    expect(askedNow({ ...titles, deals: false, records: false }, at, kept)!()).toMatchObject({ save: false });
  });

  it("is left to the script for a save this build may not open, and for another skin", () => {
    const old = played(storage());
    old.setItem(saveKey, JSON.stringify({ ...JSON.parse(old.getItem(saveKey)!), contentHash: "another" }));
    expect(keptNow(titles, old)).toBeNull();
    // A game that carries runs over from earlier builds offers it at once: after each release its player waited for the script.
    expect(keptNow({ ...titles, carries: true }, old)?.save).toBe(true);
    const dressed = storage();
    writeSettings(dressed, game.ns, { ...readSettings(dressed, game.ns), skin: "another" });
    expect(keptNow(titles, dressed)).toBeNull();
  });

  it("opens the new-run page as the store does: on the difficulty he started last, with the run a new one gives up and his row of wins on that one", () => {
    const records = { ...titles, deals: false, records: true };
    const at = storage();
    const asked = (t: EarlyTitles = records) => askedNow(t, at, keptNow(t, at)!);
    // Someone new, on Regular, told that runs are recorded; not where the build records none, nor once he has a player's id or said no.
    expect(asked()!()).toEqual({ ...FIRST_RUN, notice: true });
    expect(asked({ ...records, records: false })!()).toEqual(FIRST_RUN);
    writeSettings(at, game.ns, { ...readSettings(at, game.ns), record: false });
    expect(asked()!()).toEqual(FIRST_RUN);
    writeSettings(at, game.ns, { ...readSettings(at, game.ns), record: true });
    at.setItem(storageKey(game.ns, KEY.player), "p-1");
    expect(asked()!()).toEqual(FIRST_RUN);
    // His last run was on Hard, where he has two wins in a row; Regular has none to say.
    writeLast(played(at), game.ns, "hard");
    const won = { won: true, difficulty: "hard" as const, at: null, where: null, by: null };
    writePast(at, game.ns, withRun(withRun(NO_PAST, won).past, won).past);
    expect(asked()!()).toEqual({ hard: true, save: true, streak: true, notice: false });
    expect(asked()!(false)).toEqual({ hard: false, save: true, streak: false, notice: false });
    // A win on Hard opens the deals, where the game has them: that page is the script's.
    expect(asked({ ...records, deals: true })).toBeNull();
    expect(askedNow({ ...records, deals: true }, storage(), NEW)).not.toBeNull();
    // So does a run lost far enough in, which lays one out (core deals.ts `DealBook.early`).
    const lost = played(storage()), save = JSON.parse(lost.getItem(saveKey)!);
    const asks = () => askedNow({ ...records, deals: true }, lost, keptNow(titles, lost)!);
    expect(asks()).not.toBeNull();
    lost.setItem(saveKey, JSON.stringify({ ...save, profile: { ...save.profile, deals: { early: 1 } } }));
    expect(asks()).toBeNull();
  });

  it("is his finished runs, whether his wins say anything, and what the game keeps on the device", () => {
    const at = storage();
    const run = (won: boolean) => ({ won, difficulty: "regular" as const, at: null, where: null, by: null });
    const lost = withRun(NO_PAST, run(false)).past;
    writePast(at, game.ns, lost);
    expect(keptNow(titles, at)).toEqual({ ...NEW, runs: 1 });
    writePast(at, game.ns, withRun(lost, run(true)).past);
    at.setItem(storageKey(game.ns, KEY.device), '{"a":1}');
    expect(keptNow(titles, at)).toEqual({ save: false, runs: 2, streak: true, device: 1 });
    at.setItem(storageKey(game.ns, KEY.device), '{"a":1,"b":2}');
    expect(keptNow(titles, at)?.device).toBe(0);
  });
});

describe("the small copies of its pictures", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("are left for the script by the addresses it has the pictures at, though the title is not told from here", () => {
    const storage = memoryStore();
    writeSettings(storage, tiny.ns, { ...readSettings(storage, tiny.ns), skin: "another" });
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal("location", { search: "" });
    vi.stubGlobal("document", { baseURI: "https://a.example/play/game/index.html" });
    vi.stubGlobal("yardEarly", undefined);
    expect(leftStills()).toEqual({});
    standEarly({ ns: tiny.ns, skin: tiny.skin.skins[0].id, drawings: ["<svg/>", "data:image/webp;base64,AA=="], stills: { "./assets/hall-1.webp": 1 }, weighs: { "./assets/hall-1.webp": 90 } } as unknown as EarlyTitles, null as unknown as HTMLElement);
    expect(leftStills()).toEqual({ "https://a.example/play/game/assets/hall-1.webp": "data:image/webp;base64,AA==" });
  });
});

describe("its pictures themselves", () => {
  afterEach(() => vi.unstubAllGlobals());

  const COPY = "data:image/webp;base64,AA==";
  const HALL = "https://a.example/assets/hall-1.jpg";
  /** A place on the page a picture lies in, drawn with its copy, and how its move over it ends. */
  function place(copy = COPY) {
    const moves: { onfinish: () => void; cancel: () => void }[] = [];
    return { src: "", decoding: "", style: { backgroundImage: `url("${copy}")`, backgroundPosition: "50% 0%", objectPosition: "-200vw 0" }, moves, animate: () => (moves.push({ onfinish: () => {}, cancel: () => {} }), moves.at(-1)!) };
  }
  const page = (...places: ReturnType<typeof place>[]) => ({ querySelectorAll: () => places }) as unknown as ParentNode;
  /** The pictures asked for, in order, and what brings one or loses it. */
  function line() {
    const asked: { readonly src: string; readonly now: () => string; readonly comes: () => Promise<void>; readonly fails: () => Promise<void> }[] = [];
    vi.stubGlobal("Image", class {
      src = "";
      removeAttribute = () => void (this.src = "");
      decode = () =>
        new Promise<void>((ok, no) => {
          const settle = (how: () => void) => () => (how(), new Promise<void>((on) => setTimeout(on, 0)));
          asked.push({ src: this.src, now: () => this.src, comes: settle(ok), fails: settle(() => no(new Error("lost"))) });
        });
    });
    return asked;
  }

  // Regression (2026-12-24): the script asked for them, and a title stood in its blurred copies until it had come and run.
  it("are asked for before the script stands, once each, and come over their copies in the same place", async () => {
    const asked = line();
    const pictures = comingPictures({ [HALL]: COPY });
    const [one, over, drawing] = [place(), place(), place("data:image/svg+xml,x")];
    pictures.show(page(one, over, drawing));
    pictures.ask();
    expect(asked.map((a) => a.src)).toEqual([HALL]);
    expect(pictures.left()).toEqual({ here: [], coming: [expect.objectContaining({ src: HALL })] });
    await asked[0]!.comes();
    expect(pictures.left()).toEqual({ here: [HALL], coming: [] });
    // Its copy stands until the picture is wholly over it.
    expect(one).toMatchObject({ src: "", moves: [expect.anything()] });
    for (const p of [one, over]) p.moves[0]!.onfinish();
    for (const p of [one, over]) expect(p).toMatchObject({ src: HALL, style: { backgroundImage: "none", objectPosition: "50% 0%" } });
    expect(drawing).toMatchObject({ src: "", moves: [] });
  });

  it("stand at once on a page drawn anew once they are here, and a lost one leaves its copy", async () => {
    const asked = line();
    const pictures = comingPictures({ [HALL]: COPY });
    pictures.ask();
    pictures.show(page(place()));
    await asked[0]!.fails();
    const lost = place();
    pictures.show(page(lost));
    expect(lost).toMatchObject({ src: "", moves: [] });
    expect(pictures.left().here).toEqual([]);
    const other = comingPictures({ [HALL]: COPY });
    other.ask();
    other.show(page(place()));
    await asked[1]!.comes();
    const again = place();
    other.show(page(again));
    expect(again).toMatchObject({ src: HALL, moves: [] });
    expect(asked).toHaveLength(2);
  });

  it("wait for their turn on the line, are known by their weight until they are here, and give it up as he goes on from the title", async () => {
    const asked = line(), DOOR = "data:image/webp;base64,BB==", NEXT = "https://a.example/assets/next-1.jpg";
    const pictures = comingPictures({ [HALL]: COPY, [NEXT]: DOOR, "https://a.example/other.jpg": "data:,c" }, { [HALL]: 90, [NEXT]: 40.5, "https://a.example/other.jpg": 7 });
    pictures.show(page(place(), place(DOOR)));
    expect([asked, pictures.kb()]).toEqual([[], 130.5]);
    pictures.ask();
    expect(asked.map((a) => a.src)).toEqual([HALL, NEXT]);
    await asked[1]!.comes();
    expect(pictures.kb()).toBe(90);
    pictures.stop();
    expect(asked.map((a) => a.now())).toEqual(["", NEXT]);
    expect(pictures.left()).toEqual({ here: [NEXT], coming: [] });
    // Nor does a page drawn anew ask again.
    pictures.show(page(place(), place(DOOR)));
    pictures.ask();
    expect(asked).toHaveLength(2);
  });

  it("have copies of their own shape", () => {
    expect(stillSize({ w: 2160, h: 900 }, 1800)).toEqual({ w: 480, h: 200 });
    expect(stillSize({ w: 600, h: 300 }, 133)).toEqual({ w: 132, h: 66 });
    for (const [w, h] of [[1536, 1024], [821, 1203], [1999, 777]] as const) {
      const still = stillSize({ w, h }, 1800);
      // Less than a pixel over the widest title.
      expect(Math.abs((still.w * h) / (still.h * w) - 1) * 1800).toBeLessThan(1);
      expect(still.w * still.h).toBeLessThanOrEqual(100_000);
    }
  });
});

describe("the app's script", () => {
  afterEach(() => (vi.unstubAllGlobals(), vi.useRealTimers()));

  /** A page with a title or without, seen or not; what it has asked for and started so far, its first picture on the screen, the title's own pictures here, its files here, and a press. `slow`: it came as the owner's line brings it. `table`: a run's first page needs a file besides. */
  function page(o: { title: boolean; hidden?: boolean; knows?: boolean; reading?: boolean; pictures?: boolean; names?: boolean; slow?: boolean; letters?: boolean; table?: boolean }) {
    vi.useFakeTimers();
    vi.spyOn(performance, "getEntriesByType").mockReturnValue(o.slow === true ? [SLOW] : []);
    const started: string[] = [];
    let painted = (_name: string) => {};
    const link = { href: "a.js", crossOrigin: "anonymous", relList: { supports: () => o.knows ?? true }, getAttribute: () => "400", hasAttribute: () => false, onload: () => {} };
    const other = { getAttribute: () => "450", hasAttribute: () => false, onload: () => {}, onerror: () => {} };
    // Out of the template before that goes in, or it would be asked for with the rest.
    const table = { src: "table.js", getAttribute: () => "120", hasAttribute: (name: string) => name === BESIDES, remove: () => void (inside = [link, other]) };
    let inside: object[] = o.table === true ? [link, other, table] : [link, other];
    const builds = vi.fn(() => Promise.resolve("build.json" as unknown as Response));
    vi.stubGlobal("yardBuild", undefined);
    vi.stubGlobal("fetch", builds);
    // A template's own nodes go where it is put, and none are left for a second time.
    let left = ["files"];
    const map = { src: "names" };
    const files = { src: "", querySelector: (what: string) => (what.includes("importmap") ? (o.names === true && !started.includes(map.src) ? map : null) : link), querySelectorAll: () => (left.length === 0 ? [] : inside) };
    const on = new Map<string, () => void>();
    let come = !(o.reading ?? false);
    let here = () => {};
    if (o.pictures === true) vi.stubGlobal("yardEarly", { pictures: { settled: () => new Promise<void>((ok) => (here = ok)), ask: () => void started.push("pictures"), kb: () => 121 } });
    vi.stubGlobal("addEventListener", (name: string, then: () => void) => on.set(name, then));
    // The face the title is drawn in, and one of the pages after it.
    const face = (name: string, status: string) => ({ status, load() { started.push(name); this.status = "loading"; return Promise.reject(new Error("the line dropped")); } });
    const fonts = o.letters === true ? [face("the title's letters", "loading"), face("other letters", "unloaded")] : [];
    vi.stubGlobal("document", { fonts, baseURI: "https://a.example/play/game/", hidden: o.hidden ?? false, readyState: come ? "interactive" : "loading", querySelector: () => (come ? { content: files } : null), createElement: () => ({}), head: { append: (s: { src: string }) => (s === files ? (started.push(inside.includes(table) ? "files and table" : left[0]!), (left = [])) : started.push(s.src)) } });
    vi.stubGlobal("PerformanceObserver", class {
      constructor(then: (seen: { getEntriesByName(n: string): readonly string[] }) => void) {
        painted = (name) => then({ getEntriesByName: (n) => (n === name ? [n] : []) });
      }
      observe() {}
    });
    startScript({ hasAttribute: () => o.title } as unknown as HTMLElement);
    const then = <A extends unknown[]>(does: (...a: A) => void) => async (...a: A) => (does(...a), await vi.advanceTimersByTimeAsync(0));
    return {
      started,
      painted: then((name: string) => painted(name)),
      read: then(() => ((come = true), vi.stubGlobal("document", { ...document, readyState: "interactive" }), on.get("DOMContentLoaded")!())),
      here: then(() => here()),
      press: then((kind: string) => on.get(kind)!()),
      one: then(() => link.onload()),
      files: then((lost: boolean) => (link.onload(), lost ? other.onerror() : other.onload())),
      builds,
    };
  }
  /** A page of 51 KB from 350 ms away, at 130 KB a second. */
  const SLOW = { requestStart: 5, responseStart: 355, responseEnd: 747, encodedBodySize: 51 * 1024, transferSize: 51 * 1024 + 300 } as PerformanceNavigationTiming;

  it("has its files before the title's pictures where the line would take long for those", () => {
    // The owner's line; a good one; and one a page he has kept tells the length of alone.
    expect(Math.round(takes(121, SLOW))).toBe(350 + Math.round((121 / 51) * 392));
    expect(takes(121, { ...SLOW, requestStart: 5, responseStart: 40, responseEnd: 90 })).toBeLessThan(PICTURES_MS);
    const kept = { ...SLOW, transferSize: 300, responseEnd: 357 };
    expect(takes(121, kept)).toBeGreaterThan(PICTURES_MS);
    expect(takes(121, { ...kept, responseStart: 45 })).toBeLessThan(PICTURES_MS);
    // One that is still being read, and a browser that says nothing.
    expect(takes(51, { ...SLOW, responseEnd: 0 }, 755)).toBe(750);
    expect([takes(0, SLOW), takes(121, undefined)]).toEqual([0, 0]);
  });

  it("waits for the page's last line, where its files stand", async () => {
    const { started, painted, read } = page({ title: true, reading: true });
    expect(started).toEqual([]);
    await read();
    expect(started).toEqual(["files"]);
    await painted("first-contentful-paint");
    expect(started).toEqual(["files", "a.js"]);
  });

  // Regression (2026-12-24): put in together with the files it names, the map came too late for a script the browser had kept.
  // Its parts were asked for by names no file has, and the title of whoever came a second time answered no press.
  it("has its import map in the page before any of its files", async () => {
    const { started, painted } = page({ title: true, names: true });
    await painted("first-contentful-paint");
    expect(started).toEqual(["names", "files", "a.js"]);
  });

  // Regression (measured on the owner's line, 2026-12-24): the script asked for a game's last face as it stood there, 16 KB,
  // and waited 1.1 s for it before its first page.
  it("has the letters of the pages after the title asked for with its files, each once", async () => {
    const { started, painted } = page({ title: true, letters: true });
    await painted("first-contentful-paint");
    await vi.advanceTimersByTimeAsync(5000);
    expect(started).toEqual(["files", "other letters", "a.js"]);
  });

  it("starts once the title is seen, and once only", async () => {
    const { started, painted } = page({ title: true });
    await painted("first-paint");
    expect(started).toEqual(["files"]);
    await painted("first-contentful-paint");
    await vi.advanceTimersByTimeAsync(5000);
    expect(started).toEqual(["files", "a.js"]);
  });

  it("starts after half a second where no picture is named", async () => {
    const { started } = page({ title: true });
    await vi.advanceTimersByTimeAsync(499);
    expect(started).toEqual(["files"]);
    await vi.advanceTimersByTimeAsync(1);
    expect(started).toEqual(["files", "a.js"]);
  });

  // Regression (2026-12-24): asked for together, the picture came last, and the title stood blurred for as long as the files took.
  it("leaves a good line to the title's own pictures", async () => {
    const { started, painted, here } = page({ title: true, pictures: true });
    await painted("first-contentful-paint");
    await vi.advanceTimersByTimeAsync(FILES_MS - 1);
    expect(started).toEqual(["pictures"]);
    await here();
    expect(started).toEqual(["pictures", "files", "a.js"]);
  });

  // Regression (eleven games opened on the owner's line, 2026-12-24): eight files waited up to four seconds for the title's
  // pictures, and whoever pressed waited for both.
  it.each([false, true])("comes before the title's own pictures on a slow line, a file that is lost too (%s)", async (lost) => {
    const { started, painted, files } = page({ title: true, pictures: true, slow: true });
    expect(started).toEqual(["files"]);
    await painted("first-contentful-paint");
    expect(started).toEqual(["files", "a.js"]);
    await files(lost);
    expect(started).toEqual(["files", "a.js", "pictures"]);
  });

  // Wish (a game whose table is a script of its own, 2026-12-24): its button was full after 6 seconds and the page came after
  // 14, nine tenths of a second of it between the script's last file and the first word for the table's.
  it("asks for what a run's first page needs besides while its own last file is on its way", async () => {
    const { started, painted, one } = page({ title: true, slow: true, table: true });
    await painted("first-contentful-paint");
    expect(started).toEqual(["files", "a.js"]);
    await one();
    expect(started).toEqual(["files", "a.js", "table.js"]);
    // A browser that says of no file when it is here has it asked for with the others.
    const { started: at } = page({ title: true, slow: true, table: true, knows: false });
    await vi.advanceTimersByTimeAsync(0);
    expect(at).toEqual(["files", "a.js", "table.js"]);
  });

  // Regression (2026-12-24): a run he had asked for before the script stood waited a whole way there and back for the word
  // which build stands there now, once the script asked for it.
  it("asks with its files which build stands there, once, and the page reads that answer", async () => {
    const { builds, painted } = page({ title: true });
    await painted("first-contentful-paint");
    expect(builds.mock.calls).toEqual([[new URL("https://a.example/play/game/build.json"), { cache: "no-store" }]]);
    expect(await leftBuild()!("")).toBe("build.json");
    vi.stubGlobal("yardBuild", undefined);
    expect(leftBuild()).toBeUndefined();
  });

  it.each(["pointerdown", "keydown"])("waits for no picture once he presses something (%s)", async (kind) => {
    const { started, painted, press } = page({ title: true, pictures: true });
    await painted("first-contentful-paint");
    expect(started).toEqual(["pictures"]);
    await press(kind);
    expect(started).toEqual(["pictures", "files", "a.js"]);
  });

  it("waits four seconds at most for a picture that does not come", async () => {
    const { started, painted } = page({ title: true, pictures: true });
    await painted("first-contentful-paint");
    await vi.advanceTimersByTimeAsync(FILES_MS);
    expect(started).toEqual(["pictures", "files", "a.js"]);
  });

  it.each([["no title stands", { title: false }], ["nobody looks", { title: true, hidden: true }], ["the browser does not know the link", { title: true, knows: false }]])("starts at once where %s", (_, o) => {
    expect(page({ ...o, pictures: true }).started).toEqual(["pictures", "files", "a.js"]);
    // On a slow line its own page asks for the pictures as it takes the title over.
    expect(page({ ...o, pictures: true, slow: true }).started).toEqual(["files", "a.js"]);
  });
});

describe("the page it is written into", () => {
  const t: EarlyTitle = { named: [], shows: [], css: ":root{--a:1}", sheets: [{ id: "", at: "head", css: '.name { background: url("/@fs/x/a.woff2"), url("/gone.webp"), url("data:image/gif;base64,AA==") }' }, { id: "look", at: "body", css: ".b{} @font-face{font-family:\"Own\";src:url(\"/@fs/x/a.woff2\");font-display:block} @font-face{font-family:\"Own Lost\";src:url(/gone.woff2)}" }], early: "", script: "stand()", faces: [{ family: "A Face", source: 'url("/@fs/x/a.woff2") format("woff2")', descriptors: { weight: "400" } }, { family: "Lost", source: 'url("/gone.woff2")', descriptors: {} }, { family: "Near", source: 'local("Near")', descriptors: { ascentOverride: "90%" } }] };
  const html = '<html><head><title>T</title></head><body><div id="root"><p>waiting</p></div></body></html>';

  it("has its look in the head, the page's own faces with it, and its script after the app's element", () => {
    const page = withEarlyTitle(html, t, (file) => (file === "/@fs/x/a.woff2" ? "./assets/a-1.woff2" : null));
    const head = page.slice(0, page.indexOf("</head>"));
    expect(head).toContain('<style id="yard-skin">:root{--a:1}</style>');
    // Regression (2026-12-24): six fonts were asked for in the head, and shared the line with the title itself.
    expect(head).not.toContain("<link");
    expect(page).toMatch(/<script>stand\(\)<\/script><link rel="preload" as="font" type="font\/woff2" crossorigin href="\.\/assets\/a-1\.woff2"><template data-early-script><\/template>\s*<\/body><\/html>$/);
    expect(head).toContain('@font-face{font-family:"A Face";src:url("./assets/a-1.woff2") format("woff2");font-display:block;font-weight:400}');
    expect(head).toContain('src:local("Near");font-display:block;ascent-override:90%');
    expect(head).not.toContain("Lost");
    // The game's own sheet stands after the skin's, as the script puts it in. Its faces are the page's, as the skin's are.
    expect(head).toMatch(/<\/style><style data-early-sheet="">\.name \{ background: url\("\.\/assets\/a-1\.woff2"\), none, url\("data:image\/gif;base64,AA=="\) \}<\/style>$/);
    expect(page.slice(page.indexOf('<div id="root">'))).toMatch(/^<div id="root"><p>waiting<\/p><\/div><style data-early-sheet="look">\.b\{\} *<\/style><script>stand\(\)<\/script>/);
    expect(head).toContain('@font-face{font-family:"Own";src:url("./assets/a-1.woff2");font-display:block}');
    expect(page).not.toContain("Own Lost");
    // Regression (2026-12-23): it had the name of the game's own sheet, which the game then never put in.
    expect(page).not.toMatch(/<style[^>]*id="look"/);
  });

  // Regression (a game's lead, 2026-12-23): `display` was written as it stands, which no rule knows, beside a swap of the
  // page's own, so each word of the title stood in the device's face first and changed under the player's eyes.
  // And one that says nothing: a title's words wait too, and the waiting page's, which are all there is on it, do not (one game's
  // makers on the owner's line, 2026-12-24: two buttons' words ran out over them in another face, for up to 0.7 s).
  it("has a face's words wait as its skin says, and where it says nothing on the title alone", () => {
    const faces = [{ family: "Waits", source: 'url("/@fs/x/a.woff2")', descriptors: { weight: "700", display: "block" } }, { family: "Swaps", source: 'url("/@fs/x/a.woff2")', descriptors: { display: "swap" } }, { family: "Silent", source: 'url("/@fs/x/a.woff2")', descriptors: {} }];
    const said = (page: string) => [...page.matchAll(/@font-face\{font-family:"(\w+)";[^}]*\}/g)].map((m) => [m[1], ...m[0].match(/[\w-]*display:\w+/g)!]);
    expect(said(withEarlyTitle(html, { ...t, sheets: [], faces }, () => "./a.woff2"))).toEqual([["Waits", "font-display:block"], ["Swaps", "font-display:swap"], ["Silent", "font-display:block"]]);
    expect(said(withFaces(html, faces, () => "./a.woff2"))).toEqual([["Waits", "font-display:block"], ["Swaps", "font-display:swap"], ["Silent", "font-display:swap"]]);
  });

  it("starts the app's script itself, fetched meanwhile", async () => {
    const page = withEarlyTitle(html.replace("</head>", '<script type="module" crossorigin src="./assets/index-1.js"></script>\n<link rel="modulepreload" crossorigin href="./assets/engine-1.js"></head>'), t, () => null, (url) => (url === "./assets/index-1.js" ? 3.4 : 116.8));
    const lettered = withEarlyTitle(html.replace("</head>", '<script type="module" crossorigin src="./assets/index-1.js"></script></head>'), t, (file) => (file === "/@fs/x/a.woff2" ? "./assets/a-1.woff2" : null));
    expect([...lettered.matchAll(/<link rel="([a-z]+)"/g)].map((m) => m[1])).toEqual(["preload", "modulepreload"]);
    // After the title: nothing is asked for that would take the line from it.
    expect(page).toMatch(/<script>stand\(\)<\/script><template data-early-script><link rel="modulepreload" crossorigin data-early-script href="\.\/assets\/index-1\.js" data-kb="3"><link rel="modulepreload" crossorigin href="\.\/assets\/engine-1\.js" data-kb="117"><\/template>\s*<\/body><\/html>$/);
    expect(page.slice(0, page.indexOf("</head>"))).not.toContain("assets/");
    expect(page).not.toContain('<script type="module"');
  });

  it("has what a run's first page needs besides behind the script's own files, by a link of its own kind", async () => {
    const own = html.replace("</head>", '<script type="module" crossorigin src="./assets/index-1.js"></script></head>');
    const besides = [{ url: "./assets/table-1.js", part: true }, { url: "./assets/page-1.js", part: false }];
    const page = withStart(own, "stand()", [], (url) => ({ "./assets/index-1.js": 400, "./assets/table-1.js": 9.6 })[url] ?? 120, besides);
    expect(page).toContain('href="./assets/index-1.js" data-kb="400"><link rel="modulepreload" crossorigin data-besides href="./assets/table-1.js" data-kb="10"><link rel="preload" as="script" data-besides href="./assets/page-1.js" data-kb="120"></template>');
    expect(withEarlyTitle(own, t, () => null, () => 1, besides)).toContain('data-besides href="./assets/page-1.js" data-kb="1"></template>');
  });

  it("starts the script of a page without a title too, and watches it", async () => {
    const page = withStart(html.replace("</head>", '<script type="module" crossorigin src="./assets/index-1.js"></script></head>'), await scriptOf(null));
    expect(page).toMatch(/<\/div><script>[^]*Try again[^]*<\/script><template data-early-script><link rel="modulepreload" crossorigin data-early-script href="\.\/assets\/index-1\.js" data-kb="0"><\/template>\s*<\/body>/);
  });

  it("is refused where it has no place", () => {
    expect(() => withEarlyTitle("<body></body>", t, () => null)).toThrow(/no place/);
  });

  it("holds a script an inline script may hold", async () => {
    const titles = { ns: "yard.x", texts: ["</script><!-- <p>words</p>"] } as unknown as EarlyTitles;
    const script = await scriptOf(titles);
    expect(script).not.toMatch(/<\/script|<!--/i);
    expect(() => new Function(script)).not.toThrow();
  });
});
