// The run's opening (opening.tsx): its words as they were given, and where its plates of speech stand. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/opening.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { IntroPanel } from "../../../../packages/shell/src/app/Intro.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { awaited, forgetComing } from "../../../../packages/shell/src/art/coming.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { art } from "../art.tsx";
import client from "../index.tsx";
import { covers } from "../covers.ts";
import { INTRO } from "../intro.ts";
import { PAGES, Standing, plateAt } from "../opening.tsx";
import { PHONE_GRID } from "../phone/rect.tsx";
import { drawnAt } from "./page-at.tsx";

const DESKS: readonly Size[] = [1024, 1280, 1440, 1665, 1800].flatMap((w) => [768, 860, 900].map((h) => ({ w, h })));
const SIZES: readonly (readonly [Form, readonly Size[]])[] = [["desk", DESKS], ["phone", PHONE_GRID]];

/** A page of it. */
function page(at: number, form: Form, level: "off" | "lively" = "off") {
  const size = form === "desk" ? { w: 1440, h: 900 } : { w: 844, h: 390 };
  const { store, box } = drawnAt("intro", size, form);
  const panel = createElement(IntroPanel, { intro: client.words.intro!, at, box, level, frame: null, onGo: () => undefined, onSkip: () => undefined });
  return createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, panel));
}
/** The same as it is drawn. */
const drawn = (at: number, form: Form, level?: "off" | "lively"): string => renderToStaticMarkup(page(at, form, level));
/** What a page of it says, as it is read aloud. */
function read(at: number, form: Form): string {
  return drawn(at, form).replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
}

describe("the run's opening", () => {
  it("has a page for each of its screens, with every word as it was given and who says it, broken into lines or not", () => {
    expect(PAGES.length).toBe(INTRO.screens!.length);
    for (const form of ["desk", "phone"] as const)
      for (const [i, screen] of INTRO.screens!.entries()) {
        const said = read(i, form);
        for (const l of screen.lines.map(introLine)) expect(said, `${form}, page ${i + 1}`).toContain(l.by === null ? l.text : `${l.by}: ${l.text}`);
      }
  });

  it("has Daisy chew at the barbecue alone, and stand as she is painted with the motion off", () => {
    const jaws = (n: number, level: "off" | "lively") => drawn(n, "desk", level).match(/<img data-jaw=/g)?.length ?? 0;
    expect(INTRO.screens!.map((_, n) => jaws(n, "lively"))).toEqual([2, 0, 0]);
    expect(jaws(0, "off")).toBe(0);
  });

  // The cab he goes to has the line then: its page stays till that is here (next.ts `needs`).
  it("asks for no more paintings once it is skipped, though it still stands", async () => {
    class Picture {
      complete = false;
      src = "";
      removeAttribute(): void {}
    }
    for (const name of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(name, () => 0);
    vi.stubGlobal("Image", Picture);
    const { point, click } = await mounted(page(0, "desk"));
    const paintings = INTRO.screens!.map((s) => art.picture(s.picture)), asked = () => awaited().filter((url) => paintings.includes(url));
    expect(asked()).toEqual(paintings);
    await point("data-opening-press", "go");
    await click();
    expect(asked()).toEqual(paintings);
    await point("data-opening-press", "skip");
    await click();
    expect(asked()).toEqual([]);
    forgetComing();
  });

  // Regression (played by mouse on a slow machine, 2026-12-23): a double click on CONTINUE went past a painting nobody had seen.
  it("takes no press past a painting that has not stood: a press while it comes ends its coming", () => {
    const s = new Standing();
    s.comes(false);
    // Asked for and not yet drawn, however long that takes.
    expect(s.goesOn(5000)).toBe(false);
    s.comes(false);
    s.drawn(6000, 420);
    expect([6120, 6300, 6400].map((at) => s.goesOn(at))).toEqual([false, false, false]);
    expect(s.goesOn(6420)).toBe(true);
    // With the motion off it stands at once, and is still seen first.
    s.comes(false);
    s.drawn(7000, 0);
    expect(s.goesOn(7120)).toBe(false);
    expect(s.goesOn(7400)).toBe(true);
  });

  // Regression (filmed on a phone, 2026-12-25): CONTINUE pressed just as the script came did nothing.
  it("goes on at once from a painting he had before him as the script came, and asks the next to be seen", () => {
    const s = new Standing();
    s.comes(true);
    expect(s.goesOn(5000)).toBe(true);
    s.drawn(5030, 420);
    expect(s.goesOn(5040)).toBe(true);
    s.comes(false);
    s.drawn(6000, 420);
    expect(s.goesOn(6120)).toBe(false);
  });

  it("stands every plate of speech whole on the page, clear of its buttons, at every size", () => {
    for (const [form, sizes] of SIZES)
      for (const size of sizes)
        for (const [n, page] of PAGES.entries())
          for (const [i, s] of page[form].said.entries()) {
            const p = plateAt(size, form, page[form], s, { left: 0, right: 0 });
            const where = `${form} ${size.w}x${size.h}, page ${n + 1}, plate ${i + 1}`;
            const h = ((s.lines?.length ?? 0) + 1) * 1.2 * p.px + 26 * (p.px / 26);
            const top = s.side === "below" ? p.edge - h : p.edge;
            expect(p.x >= 0 && p.x + p.w <= size.w, `${where}: ${JSON.stringify(p)}`).toBe(true);
            expect(top, where).toBeGreaterThanOrEqual(0);
            expect(top + h, where).toBeLessThan(size.h - (form === "desk" ? 90 : 64));
            // Its corner is on it.
            expect(p.mouth >= 0 && p.mouth <= (s.side === "left" || s.side === "right" ? h : p.w), where).toBe(true);
          }
  });

  // Regression (looked at on a desk, 2026-12-23): his words lay over the brim of his hat and his shoulder.
  it("stands the Devil's words clear of his hat as he rides alongside, at every size", () => {
    // Where the brim ends at his right, as a share of the painting's width.
    const brim = 0.8294;
    const past = { left: 0, right: 0 };
    for (const [form, sizes] of SIZES)
      for (const size of sizes) {
        const page = PAGES[2]![form];
        const on = covers(size, page.keeps, past);
        expect(plateAt(size, form, page, page.said[0]!, past).x, `${form} ${size.w}x${size.h}`).toBeGreaterThan(on.x + brim * on.w);
      }
  });
});
