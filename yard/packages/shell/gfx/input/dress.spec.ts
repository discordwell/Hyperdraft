// The frame's dress in a real browser (ask T6-video-bar; game.ts `Frame`, `BarDress`, `Caption`). On any game that
// dresses its pages, the first fight at rest: no dress part passes for a control, and `screen.dress` finds nothing; and
// END TURN's words drawn in clear ink are not said. On the frame's fixture game, which says it plants its dress
// (`__yard.game.dressPlants`), the fight dressed as loudly as the frame lets it be reads as the fixture drew it (the
// face, three dress items, the Route line, the window and a line said over the stage), and the same fight dressed one
// step past the line (`?dress=over`) fails on each step it takes: a Subscribe item that is a button, END TURN's words
// hidden behind its disc, the line said over the stage moved onto the enemy's intent. At 1024 by 768 and at 1440 by 900;
// each page photographed to out/dress/. A game with no frame skips it. (The HR-B slice by the recipe, 2026-12-10: a new
// game's own dress failed every one of these, each asking for the fixture's exact dress.)

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { dressProblems } from "../../../../harness/checks/screen/dress.check.ts";
import type { FrameFacts } from "../facts.ts";
import { collectFacts } from "../facts.ts";
import { pageFrames } from "../frames.ts";

type Hooks = { __yard: { ready(): Promise<void>; loadSave(s: unknown): Promise<void>; settled(): Promise<void>; facts(): { truth: Readonly<Record<string, number>> }; readonly game: Readonly<Record<string, unknown>> } };

/** Whether the game served plants its dress: the frame's fixture, whose `?dress=over` steps past the line. */
const plants = (page: Page) => page.evaluate(() => (window as unknown as Hooks).__yard.game["dressPlants"] === true);

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no frame");

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

const OUT = new URL("../out/dress/", import.meta.url);

/** The first scripted fight at rest, loaded and settled, under the dress asked for; null when the game draws no frame. */
async function fight(page: Page, dress: "loud" | "over"): Promise<FrameFacts | null> {
  await page.goto(`index.html?hooks=1&frozen=1&motion=off&dress=${dress}`);
  await page.evaluate(() => (window as unknown as Hooks).__yard.ready());
  const frames = await pageFrames(page);
  const f = frames.find((x) => x.id === "fight") ?? frames.find((x) => x.save !== null && x.tags.length === 0);
  if (f === undefined) throw new Error("the game scripts no plain frame to open");
  await page.evaluate((save) => (window as unknown as Hooks).__yard.loadSave(save), f.save);
  await page.evaluate(() => (window as unknown as Hooks).__yard.settled());
  if ((await page.locator("[data-frame-window]").count()) === 0) return null;
  const read = await page.evaluate(collectFacts, { png: null });
  return { ...read, version: 2, frame: { id: f.id, tags: f.tags, hash: "" }, size: { w: page.viewportSize()!.width, h: page.viewportSize()!.height }, build: "" };
}

for (const size of SIZES) {
  test(`at ${size.width} by ${size.height}, a fight dressed loudly reads as dress and passes screen.dress`, async ({ page }) => {
    await page.setViewportSize(size);
    const f = await fight(page, "loud");
    test.skip(f === null, "the game draws no frame");
    expect(f!.page.kind).toBe("fight");
    expect(f!.dress!.every((d) => d.pressable.length === 0)).toBe(true);
    expect(f!.captions!.every((c) => c.over.length === 0)).toBe(true);
    // Every number of the dress that names the engine's field shows the engine's number.
    const truth = await page.evaluate(() => (window as unknown as Hooks).__yard.facts().truth);
    for (const n of f!.numbers.filter((x) => x.field !== null && truth[x.field] !== undefined)) expect(n.shown, n.field!).toBe(truth[n.field!]);
    // END TURN keeps its words beside its drawing.
    expect(f!.controls.find((c) => c.moveOn === "end-turn")?.said).toBe("END TURN");
    expect(dressProblems(f!)).toEqual([]);
    if (await plants(page)) {
      // The fixture's own dress, read as it drew it.
      expect(f!.dress!.map((d) => d.part)).toEqual(["face", "item", "item", "item", "progress"]);
      expect(f!.dress!.filter((d) => d.part === "item").map((d) => d.words.split(" ").at(-1))).toEqual(["watching", "liked", "kept"]);
      expect(f!.captions!.map((c) => [c.tokens, c.over])).toEqual([[8, []]]);
      expect(f!.numbers.find((n) => n.field === "relics")?.shown).toBe(truth["relics"]);
    }
    mkdirSync(OUT, { recursive: true });
    await page.screenshot({ path: new URL(`loud@${size.width}x${size.height}.png`, OUT).pathname });
  });

  test(`at ${size.width} by ${size.height}, the same fight dressed one step past the line fails screen.dress on each step`, async ({ page }) => {
    await page.setViewportSize(size);
    const f = await fight(page, "over");
    test.skip(f === null, "the game draws no frame");
    test.skip(!(await plants(page)), "the game plants no dress one step past the line");
    const codes = dressProblems(f!).map((p) => p.code);
    expect([...new Set(codes)].sort()).toEqual(["screen.caption-over", "screen.dress-pressable", "screen.unsaid-control"]);
    const said = dressProblems(f!).map((p) => p.message);
    expect(said.find((m) => m.startsWith('the dress item "Subscribe"'))).toMatch(/it is a control, or holds one; the pointer turns to a hand over it; it is drawn in a control's fill and frame/);
    expect(said.find((m) => m.includes("said over the stage covers"))).toMatch(/intent:e\d/);
    expect(said.find((m) => m.includes("moves the fight on"))).toMatch(/move-on:end-turn/);
    mkdirSync(OUT, { recursive: true });
    await page.screenshot({ path: new URL(`over@${size.width}x${size.height}.png`, OUT).pathname });
  });

  // The HP check: END TURN's words left in the page but drawn in clear ink (or ink nearly clear) were read as said, so
  // a control seen only as its picture passed every screen check.
  test(`at ${size.width} by ${size.height}, END TURN's words in clear ink are not said`, async ({ page }) => {
    await page.setViewportSize(size);
    const loud = await fight(page, "loud");
    test.skip(loud === null, "the game draws no frame");
    for (const ink of ["transparent", "rgba(255, 255, 255, 0.1)"]) {
      // Every run of words in the control, however the game draws it beside its words.
      await page.evaluate((c) => {
        for (const el of document.querySelectorAll<HTMLElement>('[data-control="end-turn"], [data-control="end-turn"] *')) el.style.color = c;
      }, ink);
      const read = await page.evaluate(collectFacts, { png: null });
      const f = { ...read, version: 2, frame: { id: "fight", tags: [], hash: "" }, size: { w: size.width, h: size.height }, build: "" } as FrameFacts;
      expect(f.controls.find((c) => c.moveOn === "end-turn")?.said ?? "", ink).toBe("");
      expect(dressProblems(f).map((p) => p.code), ink).toContain("screen.unsaid-control");
    }
  });
}
