// The title before the script (src/app/early.ts, node/early.ts): what the build writes into a game's page is the title
// the script then draws, in the window and for the browser it finds, so nothing moves as the script takes it over.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import type { EarlyTitle } from "../node/early.ts";
import { pageOf, quietMarkup, scriptOf, titlesOf, withEarlyTitle } from "../node/early.ts";
import { loadClientWith, shellGameIds } from "../node/load.ts";
import type { EarlyTitles, Kept, Row } from "../src/app/early.ts";
import { earlyMarkup, keptNow, markupAt } from "../src/app/early.ts";
import { Store } from "../src/app/store.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import { boxOf } from "../src/layout/screens.ts";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, writePast, writeSettings, readSettings } from "../src/session/save.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { tiny } from "./fixture/game.tsx";

/** Games whose title draws only in a browser: they open on the waiting page (node/waiting.ts). */
const IN_A_BROWSER = ["broadside"];

const DRAW = join(import.meta.dirname, "../src/app/early-draw.tsx");
const NEW: Kept = { save: false, runs: 0, streak: false, device: null };
const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;

/** Markup with its drawings and the marks of his last runs out of it: a drawing is stretched to its place, and the marks are not shown. */
const bare = (html: string): string => html.replace(/data:image\/svg\+xml[^&]*/g, "").replace(/\ue001\d+\ue002/g, "").replace(/<span[^>]*data-past-run=.*?<\/svg><\/span>/g, "");

describe("the title before the script", () => {
  it.each(shellGameIds().filter((id) => !IN_A_BROWSER.includes(id)))("%s's is the one the script draws", async (id) => {
    const m = readManifest(id);
    const { client, other } = await loadClientWith<typeof import("../src/app/early-draw.tsx"), never>(m, DRAW);
    const titles = titlesOf(client, other, m.title);
    const seen = [[1728, 934], [1512, 860], [1366, 700], [1280, 720], [1024, 768], [1920, 970], [844, 390], [750, 340], [667, 331], [800, 360]] as const;
    const kepts: readonly Kept[] = [NEW, { save: true, runs: 0, streak: false, device: null }, { save: true, runs: 3, streak: true, device: titles.device.length > 0 ? 0 : null }];
    let drawn = 0;
    for (const [w, h] of seen) {
      const fit = boxOf({ w, h }, titles.forms, undefined, titles.fills);
      if (!fit.ok) continue;
      for (const kept of kepts) {
        const early = bare(earlyMarkup(titles, kept, fit.box)!).replace(/^<div[^>]*>|<\/div>$/g, "");
        const script = bare(quietMarkup(other.titleOf(client, kept)(fit.box)).text);
        const at = `${id} at ${w} by ${h}, ${JSON.stringify(kept)}`;
        expect(early.replace(NUMBER, "#"), at).toBe(script.replace(NUMBER, "#"));
        const [a, b] = [early, script].map((s) => s.match(NUMBER)!.map(Number));
        expect(Math.max(...a!.map((x, i) => Math.abs(x - b![i]!))), at).toBeLessThan(1.5);
        drawn++;
      }
    }
    expect(drawn).toBeGreaterThan(0);
    // It asks the network for nothing: the script's own files are on the same line.
    for (const text of titles.pages.flatMap((p) => p.texts)) expect(text).not.toMatch(/\bsrc="(?!data:)|url\((?!(?:&quot;|")\ue001|#)|<link\b|@import/);
  });

  it("asks for no picture, and keeps the page's own rules as a browser reads them", () => {
    const { text, drawings } = quietMarkup(`<link rel="preload" as="image" href="/a.webp"/><style>[data-region=&quot;title&quot;] &gt; h1 { text-transform: none; }</style><img src="/a.webp" style="left:0;background-image:url(&quot;data:image/svg+xml,${encodeURIComponent("<svg/>")}&quot;)"/><i style="background:url(/b.png)"></i>`);
    expect(text).toMatch(/^<style>\[data-region="title"\] > h1 \{ text-transform: none; \}<\/style><img src="data:image\/gif[^"]*" style="left:0px;background-image:url\(&quot;\ue0010\ue002&quot;\)"\/><i style="background:none"><\/i>$/);
    expect(drawings).toEqual(["<svg/>"]);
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

  it("is left to the script for a save this build may not open, and for another skin", () => {
    const old = played(storage());
    old.setItem(saveKey, JSON.stringify({ ...JSON.parse(old.getItem(saveKey)!), contentHash: "another" }));
    expect(keptNow(titles, old)).toBeNull();
    const dressed = storage();
    writeSettings(dressed, game.ns, { ...readSettings(dressed, game.ns), skin: "another" });
    expect(keptNow(titles, dressed)).toBeNull();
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

describe("the page it is written into", () => {
  const t: EarlyTitle = { css: ":root{--a:1}", early: "", script: "stand()", faces: [{ family: "A Face", source: 'url("/@fs/x/a.woff2") format("woff2")', descriptors: { weight: "400" } }, { family: "Lost", source: 'url("/gone.woff2")', descriptors: {} }, { family: "Near", source: 'local("Near")', descriptors: { ascentOverride: "90%" } }] };
  const html = '<html><head><title>T</title></head><body><div id="root"><p>waiting</p></div></body></html>';

  it("has its look in the head, the page's own faces with it, and its script after the app's element", () => {
    const page = withEarlyTitle(html, t, (file) => (file === "/@fs/x/a.woff2" ? "./assets/a-1.woff2" : null));
    const head = page.slice(0, page.indexOf("</head>"));
    expect(head).toContain('<style id="yard-skin">:root{--a:1}</style>');
    expect(head).toContain('<link rel="preload" as="font" type="font/woff2" crossorigin href="./assets/a-1.woff2">');
    expect(head).toContain('@font-face{font-family:"A Face";src:url("./assets/a-1.woff2") format("woff2");font-display:swap;font-weight:400}');
    expect(head).toContain('src:local("Near");font-display:swap;ascent-override:90%');
    expect(head).not.toContain("Lost");
    expect(page.slice(page.indexOf('<div id="root">'))).toMatch(/^<div id="root"><p>waiting<\/p><\/div><script>stand\(\)<\/script>/);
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
