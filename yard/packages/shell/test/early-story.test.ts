// The opening story before the script (node/early-story.ts, src/app/early-story.ts): each page of it is the page the script
// then draws, so nothing is seen of the change. What he does on it, in a browser: gfx/input/story-planted.touch.spec.ts and
// gfx/input/story-ways.ts. Why each of these is kept: KEEP.md.

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { readPage, shapesOf, storyOf } from "../node/early-story.ts";
import type { Built, Client } from "../node/early.ts";
import { clientForEarly } from "../node/early.ts";
import * as drawing from "../src/app/early-draw.tsx";
import { asName, drawingFor, drawingIn, storyMarkup } from "../src/app/early-story.ts";
import { giveOver, rounded } from "../src/app/early.ts";
import type { DesignBox, GameClient, GameShape } from "../src/game.ts";
import { boxOf, withBleed } from "../src/layout/screens.ts";
import { tiny } from "./fixture/game.tsx";
import { checkoutAt } from "./left-out.ts";

const BUILT: Built = { urlOf: (file) => `./assets/${file.split("/").at(-1)!.replace(/\?.*$/, "")}`, kbOf: () => 60 };
const NUMBER = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
const numbers = (s: string): readonly number[] => (s.match(NUMBER) ?? []).map(Number);
/** How far the numbers of two texts lie apart at the most. */
const apart = (a: string, b: string): number => ((y) => Math.max(...numbers(a).map((x, i) => Math.abs(x - y[i]!))))(numbers(b));

describe("a page of the story before the script", () => {
  /** One whose story shows pictures and moves by a sheet the game puts in itself, and one that is drawn in code. */
  const GAMES = ["mothlight", "pelagic"];
  /** The windows most play in, one between those it is drawn at, and one wider than the page grows. */
  const WINDOWS = [[1728, 934], [750, 340], [844, 390], [2560, 1080], [1366, 700]] as const;
  /** Its numbers are the script's: other lengths are counted from them. Between two sizes a page laid out in steps is a little off, and stands until he goes on (early.ts `offUnseen`). */
  const off = (w: number): number => (w === 1366 ? 5 : w === 1728 ? 0.05 : 0.001);
  const PLACE = { w: 1000, h: 440 };
  /** Markup without its addresses. */
  const bare = (html: string): string => html.replace(/\ssrc="[^"]*"/g, "").replace(/data:[^"'&\s)<>]+|drawing:\d+|\ue001\d+\ue002/g, "");

  it.each(GAMES)("is the one the script draws, with the motion on and off, and all of its moves are there: %s", { timeout: 120_000 }, async (id) => {
    const { client, other, sheets } = await clientForEarly(readManifest(id), true);
    const made = await storyOf(client, other, BUILT, other.lookOf(client).css, [], sheets).catch((why: Error) => why);
    // Its pictures lie apart from the code, and a sparse checkout, or a copy of the code alone, has none of them (left-out.ts).
    if (made instanceof Error && made.message.endsWith(" has no small copy") && (checkoutAt(import.meta.dirname)?.sparse ?? true)) return;
    if (made === null || made instanceof Error) throw made ?? new Error("it has no story");
    const { data } = made;
    for (const as of [{ still: false, text: "normal" }, { still: true, text: "large" }] as const) {
      const story = other.storyOf(client, as, { seed: 5, difficulty: "hard" }) as Exclude<ReturnType<typeof drawing.storyOf>, string | null>;
      for (const [w, h] of WINDOWS) {
        const fit = boxOf({ w, h }, client.forms ?? ["desk"], undefined, client.fillsWindow === true, client.bleeds === true);
        if (!fit.ok) throw new Error(`no box is ${w} by ${h}`);
        const box: DesignBox = data.sides ? withBleed(fit.box, w) : fit.box, form = data.forms[box.form ?? "desk"]!;
        const wide = box.size.w + (data.sides ? (box.bleed?.left ?? 0) + (box.bleed?.right ?? 0) : 0);
        for (let n = 0; n < story.screens; n++) {
          const page = form.pages[form.at[asName(as.still, as.text)]![n]!]!, at = `page ${n + 1} at ${w} by ${h}`;
          const [early, script] = [bare(storyMarkup(data, form, page, box, wide, () => "")), bare(readPage(story.page(n, box, PLACE, (url) => url), () => 0, () => 0).text)];
          expect(early.replace(NUMBER, "#"), at).toBe(script.replace(NUMBER, "#"));
          expect(apart(early, script), at).toBeLessThan(off(w));
        }
      }
    }
    const pages = Object.values(data.forms).flatMap((f) => f.pages.flatMap((p) => p.texts)).concat(data.bits).join("\n"), all = [pages, other.lookOf(client).css, data.sheets].join("\n");
    const names = (what: RegExp, of = pages): readonly string[] => [...of.matchAll(what)].map(([, name]) => name!), given = new Set(names(/(--[\w-]+)\s*(?:\\?["'])?\s*:/g, all));
    expect(names(/var\((--[\w-]+)\s*\)/g).filter((name) => !given.has(name)), "what its pages count by and nothing sets").toEqual([]);
    expect(names(/animation(?:-name)?:\s*([\w-]+)/g).filter((name) => !["none", "running", "paused"].includes(name) && !new RegExp(`@keyframes ${name}\\b`).test(all)), "moves of its pages that nothing brings").toEqual([]);
  });

  /** A game whose story is this drawing. */
  const told = (draw: (box: DesignBox) => object): Client => {
    const intro = { who: "a", doing: "b", screens: [{ picture: "panel/0", lines: ["Somebody walks in."] }], draw: ({ box, go, skip }: { box: DesignBox; go: never; skip: never }) => createElement("div", null, draw(box) as never, skip, go) };
    return { ...tiny, words: { ...tiny.words, intro } } as unknown as GameClient<GameShape> as Client;
  };

  it("brings the sheets of the game's own that dress it and that turn to it, and no other", async () => {
    const sheet = (id: string, css: string) => ({ id, css, at: "head" as const });
    const made = await storyOf(told(() => createElement("p", { className: "sways" })), drawing, BUILT, "", [], [sheet("its", ".sways { animation: sways 3s }"), sheet("turns", "html[data-turn-to=intro] { opacity: 1 }"), sheet("fight", ".foe { color: red }")]);
    expect(["its", "turns", "fight"].map((id) => made!.data.sheets.includes(`"${id}"`))).toEqual([true, true, false]);
  });

  it("waits for the script where another run has another, or another size other pictures", async () => {
    const drawn = (game: Client) => storyOf(game, drawing, BUILT, "", [], []);
    let n = 0;
    await expect(drawn(told(() => createElement("div", { style: { width: n++ } })))).rejects.toThrow("another run");
    await expect(drawn(told(({ size }) => createElement("img", { src: size.w > 1200 ? "/a.webp" : "/b.webp" })))).rejects.toThrow("other pictures");
  });

  // Regression (seen 2026-12-25): what a drawing carries on past its edge ended inside a px of the place, and a thin line ran
  // across the page until the script came.
  it("has a drawing made for its place at every shape that may have, and what is cut in it ends on a whole px", () => {
    const bends = (shape: number) => `<svg viewBox="0 0 1000 ${1000 * shape}"><path d="M${Math.max(300, 700 * shape)} ${200 / shape}"/></svg>`, d = shapesOf(bends);
    for (const shape of [0.31, 0.52, 1.2, 1.9]) expect(apart(drawingFor(d, shape), bends(rounded(shape))), String(shape)).toBeLessThan(0.1);
    const cut = shapesOf((shape) => `<svg viewBox="0 0 1000 ${1000 * shape}"><svg x="0.7" y="${1000 * shape - 180.3}" width="432.6" height="190.3" viewBox="0 0 9 9"/></svg>`);
    const [, x, y, across] = /<svg x="(.*?)" y="(.*?)" width="(.*?)"/.exec(drawingIn(cut, { w: 374, h: 338 }))!.map(Number) as [number, number, number, number], px = 1000 / 374;
    for (const end of [(x + across) / px, y / px]) expect(Math.abs(end - Math.round(end))).toBeLessThan(0.001);
  });
});

// Regression (filmed on the owner's line, 2026-12-25): a story drawn in code was taken over before what draws its pages had
// come, and the next one he pressed for was four seconds of words under an empty dark window.
describe("the script", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(["what draws its pages is here", "he leaves it"])("takes the story over once %s", async (why) => {
    let [came, goes, left, part] = [() => {}, () => {}, false, null as Promise<void> | null];
    part = new Promise((on) => (came = () => ((part = null), on())));
    const over = new Promise<void>((on) => (goes = () => ((left = true), on())));
    vi.stubGlobal("yardEarly", { over: { page: { isConnected: true }, off: () => {} }, released: () => null, story: { over, stands: () => ({ left: () => ({ goes: left }), turning: () => null, leaves: () => over }) } });
    const taken = vi.fn(), settled = () => new Promise((on) => setTimeout(on, 0));
    void giveOver({} as HTMLElement, taken, () => true, () => {}, () => {}, () => part);
    await settled();
    expect(taken).not.toHaveBeenCalled();
    (why === "he leaves it" ? goes : came)();
    await settled();
    expect(taken).toHaveBeenCalledOnce();
  });
});
