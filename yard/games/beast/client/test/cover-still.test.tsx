// The cover's 3D title on a held clock (T7 r10, the integrator). Regression (the facts pass, 2026-12-14): the frames and
// facts passes open the page with its clock held, and the title's 3D Beast kept moving on the browser's own frames, so
// two photographs of one cover differed in up to 855,579 pixels and the contrast read off the page was another page's.
// And the cover's PAST VIDEOS and THE BOOK (G2, the history unit, 2026-12-17): each drawn only once the device holds
// something for it, with its tooltip.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cover-still.test.tsx
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Cover, asideAt } from "../cover.tsx";
import type { History } from "../shape.tsx";
import type { Shape } from "../shape.tsx";
import { ART, CONTROL } from "../shape.tsx";
import { BREATH_CSS } from "../title-breath.tsx";
import { TITLE_SMALL } from "../skin/title-small.ts";
import { titleSoft } from "../skin/title-soft.ts";

// The title's canvas says whether it was told to stand still; the rest of what the page reads of the 3D is the real one.
vi.mock("../skin/site.tsx", async (real) => ({
  ...(await real<typeof import("../skin/site.tsx")>()),
  Broadcast: ({ still }: { readonly still: boolean }) => createElement("canvas", { "data-cinema": "title", "data-still": String(still) }),
}));

/** A clock the browser runs: time moves by itself. */
class RunningClock extends ManualClock {
  override frozen(): boolean {
    return false;
  }
}

/** The cover's markup on a clock, at a motion setting, over a device holding `history` where given. */
async function coverOn(clock: ManualClock, motion: "full" | "reduced", history?: History): Promise<string> {
  const client = (await import("../index.tsx")).default;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, replayer: fakeReplayer, storage: null });
  store.setSettings({ motion });
  store.toTitle();
  store.settleNow();
  if (history !== undefined) store.send({ kind: "local", msg: { t: "history", history } });
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box at 1440 by 900");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cover, { box: b.box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) })));
}

async function stillOn(clock: ManualClock, motion: "full" | "reduced"): Promise<string | undefined> {
  return /data-cinema="title" data-still="(true|false)"/.exec(await coverOn(clock, motion))?.[1];
}

describe("the cover's 3D title", () => {
  it("stands still on a held clock, whatever the motion setting", async () => {
    expect(await stillOn(new ManualClock(), "full")).toBe("true");
  });
  // Regression (2026-12-23): three pictures of him stood there one after another on a slow line, each in a hall of its own.
  it("lies on one picture, its own, and no painting of him or of another hall", async () => {
    const html = await coverOn(new RunningClock(), "full");
    expect([...html.matchAll(/data-art="([^"]+)"/g)].map((m) => m[1]).filter((k) => /^(bg|char)\//.test(k!))).toEqual([ART.title, ART.title]);
    // The second is him alone, cut out of the first, who breathes over it.
    expect(html).toMatch(new RegExp(`data-breathes="" class="beast-breathes"[^>]*><img[^>]*data-art="${ART.title}"`));
  });
  it("breathes until its 3D is there, but for one who asked for less motion", async () => {
    expect(await coverOn(new RunningClock(), "full")).toContain("data-breathes");
    expect(BREATH_CSS).toContain("@media (prefers-reduced-motion: reduce) { .beast-breathes { animation: none; } }");
    expect(await coverOn(new RunningClock(), "reduced")).not.toContain("data-breathes");
  });
  // Regression (2026-12-23): at 1024 by 768 his open hand was cut off by the right edge.
  it("has him whole in a window little wider than tall, and in its middle in every other", () => {
    /** How far his open hand's fingers reach from the hall's middle, in heights of it (title-hall.jpg). */
    const HAND = 0.783;
    for (const [w, h] of [[1024, 768], [1152, 864], [1280, 960], [1024, 740], [1280, 800]] as const) expect(w / 2 - asideAt(w, h) + HAND * h, `${w} by ${h}`).toBeLessThanOrEqual(w);
    for (const [w, h] of [[1728, 934], [1440, 900], [1366, 768], [844, 390], [712, 300]] as const) expect(asideAt(w, h), `${w} by ${h}`).toBe(0);
  });
  it("moves on a running clock, and stands still at reduced motion", async () => {
    expect(await stillOn(new RunningClock(), "full")).toBe("false");
    expect(await stillOn(new RunningClock(), "reduced")).toBe("true");
  });
});

describe("the cover's picture before it comes", () => {
  const size = { w: 1728, h: 934 };

  // Regression (filmed 2026-12-23): for the first half second of every start, and longer on a slow line, the title stood in
  // the last boss's room, his legs behind the wall. "is a hall drawn in code" was all that was asked of it.
  it("is the hall's own, and nothing of any later act's", async () => {
    const { ACT_PLATE, ROOMS, art } = await import("../art.tsx"), { CONTAINMENT, drawnRoom } = await import("../skin/drawn-room.ts");
    const early = art.standIn(ART.title)(size);
    expect(art.picture(ART.title)).not.toBeNull();
    expect(early).toBe(titleSoft(size));
    for (const other of [CONTAINMENT, ...Object.values(ACT_PLATE), ...Object.values(ROOMS)]) expect(early, other).not.toBe(art.standIn(other)(size));
    // Nor does it lend a piece of his: none of the shapes his room is drawn of.
    const shapes = new Set([...drawnRoom(size).matchAll(/ d="([^"]+)"/g)].map((m) => m[1]));
    expect([...early.matchAll(/ d="([^"]+)"/g)].filter((m) => shapes.has(m[1]))).toEqual([]);
  });

  it("has what the picture has where the picture has it: the red sign over the door, him right of the middle", () => {
    const wide = TITLE_SMALL[0]!.length / 3;
    const at = (x: number, y: number): readonly number[] => [...TITLE_SMALL[Math.floor(y * TITLE_SMALL.length)]!.slice(Math.floor(x * wide) * 3).slice(0, 3)].map((c) => parseInt(c, 16));
    const [red, green, blue] = at(0.5, 0.17);
    expect(red!).toBeGreaterThan(Math.max(green!, blue!) + 3);
    // His head, over the blue wall, and his teeth, the lightest thing in the picture's middle.
    const head = at(0.61, 0.3), teeth = at(0.62, 0.42);
    expect(head[0]!).toBeGreaterThan(head[1]!);
    expect(Math.min(...teeth)).toBeGreaterThan(5);
  });
});

describe("the cover's past videos and the Site's book", () => {
  const control = (html: string, name: string): string | undefined => new RegExp(`<button[^>]*data-control="${name}"[^>]*>`).exec(html)?.[0];

  it("draws neither on a device that has kept nothing", async () => {
    const html = await coverOn(new ManualClock(), "full");
    expect(control(html, CONTROL.videos)).toBeUndefined();
    expect(control(html, CONTROL.book)).toBeUndefined();
  });

  it("draws each once the device holds something for it, with its tooltip", async () => {
    const { historyOf } = await import("../history.tsx");
    const { finished } = await import("./scripted.ts");
    // A lost run that shut nothing in: its video, and no page of the book yet.
    const lostOnly = await coverOn(new ManualClock(), "full", historyOf([finished("lost")]));
    expect(control(lostOnly, CONTROL.videos)).toMatch(/data-tip="Past videos"/);
    expect(control(lostOnly, CONTROL.book)).toBeUndefined();
    const both = await coverOn(new ManualClock(), "full", historyOf([finished("lost"), finished("won")]));
    expect(control(both, CONTROL.videos)).toMatch(/data-tip="Past videos"/);
    expect(control(both, CONTROL.book)).toMatch(/data-tip="The Site&#x27;s book"/);
  });
});
