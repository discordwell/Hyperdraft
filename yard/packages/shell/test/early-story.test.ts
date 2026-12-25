// The opening story before the script, as the build draws it (node/early-story.ts, src/app/early-story.ts): each page of it is
// the page the script then draws, in any window, so nothing is seen of the change. What it does in a browser:
// gfx/input/story-planted.touch.spec.ts and gfx/input/story-ways.ts.

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { readPage, shapesOf, storyOf } from "../node/early-story.ts";
import type { Built, Client } from "../node/early.ts";
import { clientForEarly, sheetFor } from "../node/early.ts";
import { shellGameIds } from "../node/load.ts";
import * as drawing from "../src/app/early-draw.tsx";
import type { StoryData } from "../src/app/early-story.ts";
import { asName, drawingFor, drawingIn, storyMarkup } from "../src/app/early-story.ts";
import { giveOver, rounded } from "../src/app/early.ts";
import type { DesignBox, GameClient, GameShape } from "../src/game.ts";
import { boxOf, withBleed } from "../src/layout/screens.ts";
import { tiny } from "./fixture/game.tsx";
import { checkoutAt } from "./left-out.ts";

const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
const PLACE = { w: 1000, h: 440 };
/** Markup with nothing of its addresses in it: which picture stands where is asked apart. */
const bare = (html: string): string => html.replace(/\ssrc="[^"]*"/g, "").replace(/data:[^"'&\s)<>]+|drawing:\d+|\ue001\d+\ue002/g, "");
const BUILT: Built = { urlOf: (file) => `./assets/${file.split("/").at(-1)!.replace(/\?.*$/, "")}`, kbOf: () => 60 };

type Drawn = Exclude<ReturnType<typeof drawing.storyOf>, string | null>;
/** Every page of the story in these windows: the build's, as the page before the script reads it, against the one the script draws. The numbers that lie farthest apart, px. */
function apart(client: Client, data: StoryData, windows: readonly (readonly [number, number])[], as: { readonly still: boolean; readonly text: "normal" | "large" }, draws: Pick<typeof drawing, "storyOf"> = drawing): { readonly drawn: number; readonly most: number; readonly where: string } {
  const story = draws.storyOf(client, as, { seed: 5, difficulty: "hard" }) as Drawn;
  let [drawn, most, where] = [0, 0, ""];
  for (const [w, h] of windows) {
    const fit = boxOf({ w, h }, client.forms ?? ["desk"], undefined, client.fillsWindow === true, client.bleeds === true);
    if (!fit.ok) continue;
    const box: DesignBox = data.sides ? withBleed(fit.box, w) : fit.box, form = data.forms[box.form ?? "desk"]!;
    const wide = box.size.w + (data.sides ? (box.bleed?.left ?? 0) + (box.bleed?.right ?? 0) : 0);
    for (let n = 0; n < story.screens; n++) {
      const page = form.pages[form.at[asName(as.still, as.text)]![n]!]!, at = `page ${n + 1} at ${w} by ${h}`;
      const early = bare(storyMarkup(data, form, page, box, wide, () => "")), script = bare(readPage(story.page(n, box, PLACE, (url) => url), () => 0, () => 0).text);
      expect(early.replace(NUMBER, "#"), at).toBe(script.replace(NUMBER, "#"));
      const [a, b] = [early, script].map((s) => s.match(NUMBER)!.map(Number)) as [number[], number[]];
      for (const [i, x] of a.entries()) if (Math.abs(x - b[i]!) > most) [most, where] = [Math.abs(x - b[i]!), `${at}: ${x} for ${b[i]}`];
      drawn++;
    }
  }
  return { drawn, most, where };
}

/** The windows most play in, which are sizes that were drawn. */
const PLAYED = [[1728, 934], [750, 340], [844, 390]] as const;
/** Windows of players, few of them a size that was drawn. The last four reach past the page's widest box. */
const WINDOWS = [[1728, 934], [1512, 860], [1366, 700], [1280, 720], [1024, 768], [1920, 970], [844, 390], [750, 340], [667, 331], [800, 360], [2560, 1080], [3440, 1300], [960, 400], [1000, 420]] as const;

describe("a game's opening story", () => {
  // A whole client is loaded and every page of it drawn at every size.
  it.each(shellGameIds())("%s's is the one the script draws where most play, with its pictures there, and near it in any other window", { timeout: 240_000 }, async (id) => {
    const m = readManifest(id), { client, other, sheets } = await clientForEarly(m, true);
    // One that has none, and one whose page waits for the script as before: the build says why.
    const story = await storyOf(client, other, BUILT, other.lookOf(client).css, [], sheets).catch((why: Error) => why.message);
    // Its pictures lie apart from the code, and a sparse checkout, or a copy of the code alone, has none of them (left-out.ts).
    if (typeof story === "string" && story.endsWith(" has no small copy") && (checkoutAt(import.meta.dirname)?.sparse ?? true)) return;
    if (story === null || typeof story === "string") return expect(["the run's own page stands round it", "its pages are laid out by what their lines measure", null]).toContain(story);
    for (const as of [{ still: false, text: "normal" }, { still: true, text: "large" }] as const) {
      const played = apart(client, story.data, PLAYED, as, other), any = apart(client, story.data, WINDOWS, as, other);
      expect(played.drawn).toBeGreaterThan(0);
      expect(played.most, played.where).toBeLessThan(0.1);
      // A page laid out in steps is some px off there, and stands until he goes on (early.ts `giveOver`).
      expect(any.most, any.where).toBeLessThan(50);
    }
    // Regression (seen as it was made, 2026-12-25): one game gives its pictures small copies of its own, and its pages were
    // drawn as if the picture had yet to come: words on a bare ground until the script was there.
    const pages = Object.values(story.data.forms).flatMap((f) => f.pages.flatMap((p) => p.texts)).concat(story.data.bits).join("\n");
    expect(pages).not.toContain("data-art-coming=");
    // And one had its times put on the page's root by a hook, which nothing runs before the script: what was to slide in lay still.
    const all = [pages, other.lookOf(client).css, story.data.sheets].join("\n"), given = new Set([...all.matchAll(/(--[\w-]+)\s*(?:\\?["'])?\s*:/g)].map(([, name]) => name!));
    expect([...pages.matchAll(/var\((--[\w-]+)\s*\)/g)].map(([, name]) => name!).filter((name) => !given.has(name)), "what its pages count by and nothing sets").toEqual([]);
    expect([...pages.matchAll(/animation(?:-name)?:\s*([\w-]+)/g)].map(([, name]) => name!).filter((name) => !["none", "running", "paused"].includes(name) && !new RegExp(`@keyframes ${name}\\b`).test(all)), "moves of its pages that nothing brings").toEqual([]);
  });
});

/** The fixture game with a story of these pages. */
const told = (draw: (box: DesignBox, at: number) => ReturnType<typeof createElement>, pages = 2): Client =>
  ({
    ...tiny,
    words: { ...tiny.words, intro: { who: "a", doing: "b", screens: Array.from({ length: pages }, (_, i) => ({ picture: `panel/${i}`, lines: ["Somebody walks in."] })), draw: ({ screen, box, go, skip }: { screen: { picture: string }; box: DesignBox; go: unknown; skip: unknown }) => createElement("div", null, draw(box, Number(screen.picture.split("/")[1])), skip as never, go as never) } },
  }) as unknown as GameClient<GameShape> as Client;
const at = (style: Record<string, string | number>, ...children: unknown[]) => createElement("div", { style }, ...(children as never[]));
const drawnOf = async (game: Client): Promise<StoryData> => (await storyOf(game, drawing, BUILT, "", [], []))!.data;

describe("a page of the story", () => {
  it("is read between the sizes it was drawn at, its smallest numbers too, by which others are counted", async () => {
    // A length of its own by which a whole page is drawn larger: a thousandth of it off is most of a pixel at the page's far side.
    const game = told(({ size }) => at({ "--u": `${size.w / 1728}px`, left: Math.min(40, size.w / 30), top: (size.h - 700) * 1e-16 - 1e-15 }));
    const { drawn, most, where } = apart(game, await drawnOf(game), WINDOWS, { still: false, text: "normal" });
    expect(drawn).toBeGreaterThan(12);
    expect(most, where).toBeLessThan(0.001);
  });

  // Seen as it was made (2026-12-24): a page's plate is held inside it, and stands still from a certain width of the window on.
  it("follows the window past its widest box, a plate that is held inside it too", async () => {
    const game = { ...told(({ size, bleed }) => at({ left: -(bleed?.left ?? 0), right: -(bleed?.right ?? 0) }, at({ left: Math.min(size.w - 200, size.w * 0.8 + (bleed?.left ?? 0) * 0.6) }))), fillsWindow: true, stage: { ...tiny.stage, bleeds: true } } as unknown as Client;
    const { most, where } = apart(game, await drawnOf(game), WINDOWS, { still: false, text: "normal" });
    expect(most, where).toBeLessThan(6);
    // All round it, by what each side moves.
    const round = { ...told(({ bleed: b }) => at({ left: -(b?.left ?? 0), right: -(b?.right ?? 0), top: -(b?.top ?? 0), bottom: -(b?.bottom ?? 0) })), bleeds: true } as unknown as Client;
    expect(apart(round, await drawnOf(round), [...WINDOWS, [820, 1100], [900, 1200]], { still: false, text: "normal" }).most).toBeLessThan(0.001);
  });

  it("is not drawn before the script where another run has another, or its size gives it other pictures", async () => {
    let n = 0;
    await expect(drawnOf(told(() => at({ width: n++ })))).rejects.toThrow("it is another one in another run");
    await expect(drawnOf(told(({ size }) => createElement("img", { src: size.w > 1200 ? "/a.webp" : "/b.webp" })))).rejects.toThrow("it shows other pictures at another size");
  });

  it("says why it waits for the script where nothing but the script can lay it out", () => {
    const { draw: _, ...bareIntro } = told(() => at({})).words.intro as unknown as Record<string, unknown>;
    const game = { ...tiny, words: { ...tiny.words, intro: bareIntro } } as unknown as Client;
    expect(drawing.storyOf(game, { still: false, text: "normal" }, { seed: 1, difficulty: "regular" })).toBe("its pages are laid out by what their lines measure");
    expect(drawing.storyOf(tiny as unknown as Client, { still: false, text: "normal" }, { seed: 1, difficulty: "regular" })).toBeNull();
  });
});

describe("what a page of it shows", () => {
  const read = (html: string) => {
    const urls: string[] = [], bits: string[] = [], put = (list: string[]) => (x: string) => (list.includes(x) ? list.indexOf(x) : list.push(x) - 1);
    return { ...readPage(html, put(urls), put(bits)), urls, held: bits };
  };
  const LONG = "0".repeat(90);

  it("is a mark in place of each picture's address, and waits for each but one nobody is to wait for", () => {
    const { text, waits, urls } = read(`<img src="/a.webp" srcSet="/a2.webp 2x"/><div style="background:url(&quot;/b.webp&quot;)"></div><style>.x{background:url(/c.webp)}</style><img src="/later.webp" fetchPriority="low"/>`);
    expect(urls).toEqual(["/a.webp", "/later.webp", "/b.webp", "/c.webp"]);
    expect(waits).toEqual([0, 2, 3]);
    expect(text).not.toMatch(/webp|srcset/i);
  });

  it("keeps what lies written in an address, without the size of its place where that gives it again", () => {
    const svg = (size: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${size}viewBox="0 0 9 9" preserveAspectRatio="xMidYMid slice"><path d="M${LONG}"/></svg>`)}`;
    const [a, b] = [svg(`width="100" height="50" `), svg(`width="120" height="60" `)].map((s) => read(`<img src="${s}"/>`));
    expect(a!.held).toEqual(b!.held);
    expect(a!.held[0]).not.toContain(encodeURIComponent('width="'));
    expect(a!.waits).toEqual([]);
    // The small copy that lies under a picture is nobody's to wait for.
    expect(read(`<div style="background:url(&quot;/a.webp?still&quot;)"></div>`).urls).toEqual([]);
  });

  it("has a drawing made for its place at every shape that may have, from as few as say it", () => {
    const draws = (shape: number) => `<svg viewBox="0 0 1000 ${1000 * shape}"><path d="M${Math.max(300, 700 * shape)} ${200 / shape}"/></svg>`;
    // The second as it comes out in a place 370 px wide, a whole number of px high.
    for (const d of [shapesOf(draws), shapesOf(draws, (shape) => draws(Math.round(370 * shape) / 370), 370)]) {
      expect(d.shapes.length).toBeLessThan(200);
      for (const shape of [0.31, 0.4401, 0.52, 0.777, 1.2, 1.9]) {
        const [a, b] = [drawingFor(d, shape), draws(shape)].map((s) => s.match(NUMBER)!.map((n) => rounded(Number(n)))) as [number[], number[]];
        expect(Math.max(...a.map((x, i) => Math.abs(x - b[i]!))), String(shape)).toBeLessThan(0.1);
      }
    }
  });

  // Regression (seen 2026-12-25): what one carries on past its edge ended inside a px of the place, and a thin line ran across the page until the script came.
  it("has what is cut in such a drawing end on a whole px of the place", () => {
    const draws = (shape: number) => `<svg viewBox="100 -20 1000 ${1000 * shape}"><svg x="0.7" y="${1000 * shape - 180.3}" width="432.6" height="190.3" viewBox="0 0 9 9"/></svg>`;
    const d = shapesOf(draws), [w, h] = [374, 338], [, x, y, across, down] = /<svg x="(.*?)" y="(.*?)" width="(.*?)" height="(.*?)"/.exec(drawingIn(d, { w, h }))!.map(Number) as [number, number, number, number, number];
    const px = 1000 / w, ends = [x + across - 100, y + 20].map((v) => v / px);
    expect(ends.map((v) => Number(v.toFixed(3)))).toEqual([125, 278]);
    // Where it ends outside the place it stays as it was drawn.
    expect([x, y + down].map((v) => Number(v.toFixed(1)))).toEqual([0.7, Number((1000 * (h / w) + 10).toFixed(1))]);
  });
});

// Regression (2026-12-24): what a drawing in a sheet names of its own was taken for a file the build has not, and was gone from
// the page before the script.
it("a sheet's drawing keeps what its parts name of one another", () => {
  const css = `.a{background:url("data:image/svg+xml,%3Csvg%3E%3Cpath fill='url(%23w)'/%3E%3C/svg%3E")} .b{background:url(/gone.webp)}`;
  const put = sheetFor({ id: "own", css, at: "head" }, () => null);
  expect(put).toContain("url(%23w)");
  expect(put).toContain(".b{background:none}");
});

// Regression (filmed on the owner's line, 2026-12-25): a story drawn in code was taken over before what draws its pages had
// come, and the next one he pressed for was four seconds of words under an empty dark window.
describe("the script", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** The story read on the page before the script, whose drawings are on their way: whether the script has taken it over. */
  function reads(left: { readonly goes: boolean } | null) {
    let [came, goes] = [() => {}, () => {}];
    const over = new Promise<void>((on) => (goes = () => ((left = { goes: true }), on())));
    let part: Promise<void> | null = new Promise<void>((on) => (came = () => ((part = null), on())));
    vi.stubGlobal("yardEarly", { over: { page: { isConnected: true }, off: () => {} }, released: () => null, story: { over, stands: () => ({ left: () => left, turning: () => null, leaves: () => over }) } });
    const taken: string[] = [];
    void giveOver({} as HTMLElement, () => void taken.push("taken"), () => true, () => {}, () => {}, () => part);
    const now = async () => (await new Promise((on) => setTimeout(on, 0)), taken.length);
    return { now, came: () => (came(), now()), goes: () => (goes(), now()) };
  }

  it("takes a story over once it can draw its pages, or he leaves it", async () => {
    const reader = reads({ goes: false });
    expect([await reader.now(), await reader.came()]).toEqual([0, 1]);
    const leaves = reads({ goes: false });
    expect([await leaves.now(), await leaves.goes()]).toEqual([0, 1]);
    expect(await reads(null).now()).toBe(1);
  });
});
