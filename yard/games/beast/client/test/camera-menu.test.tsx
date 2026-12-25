// The settings as his camera's own menu (camera-menu.tsx): all there is to set stands on the page in every window, each
// value one press away, and the close stands where the menu was opened.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Rect, Settings } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { BARS, barsAt, barsOf, closeAt, formOf, headAt, scrolls } from "../camera-menu.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const WINDOWS = [
  [1728, 934, "desk"], [1280, 720, "desk"], [1024, 768, "desk"], [2560, 1300, "desk"],
  [844, 390, "phone"], [667, 375, "phone"], [740, 360, "phone"], [932, 430, "phone"],
] as const;
const boxOf = (w: number, h: number, form: "desk" | "phone") => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error("no box");
  return b.box;
};

function menu(w: number, h: number, form: "desk" | "phone", set: Partial<Settings> = {}): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.setSettings(set);
  const box = boxOf(w, h, form), Menu = client.views.settings!;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Menu, { box, model: store.getSnapshot().model, send: sendOf(store) }))));
}

const inside = (r: Rect, w: number, h: number) => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const meet = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the settings as his camera's menu", () => {
  it.each(WINDOWS)("has every setting and every way out on the page, a finger high on a phone: %i by %i", (w, h, kind) => {
    const { size } = boxOf(w, h, kind), form = formOf(size, kind === "phone", 7, 4), all = [form.head, ...form.rows, ...form.ways];
    for (const r of all) expect(inside(r, size.w, size.h), JSON.stringify(r)).toBe(true);
    // With the words larger a desk's lines are longer, for the note beside one.
    for (const r of formOf(size, kind === "phone", 7, 4, true).rows) expect(inside(r, size.w, size.h), JSON.stringify(r)).toBe(true);
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(meet(a, b), `${JSON.stringify(a)} on ${JSON.stringify(b)}`).toBe(false)));
    for (const r of [...form.rows, ...form.ways]) expect(r.h).toBeGreaterThanOrEqual(44);
    expect(form.sign + form.title + form.bars).toBeLessThanOrEqual(form.rows[0]!.w);
  });

  // With FULL SCREEN, on a phone whose browser can give a page the screen (2026-12-24): eight lines are higher than a small phone.
  it.each(WINDOWS)("keeps a line a finger high where there are more of them, and scrolls where a phone cannot hold them: %i by %i", (w, h, kind) => {
    const { size } = boxOf(w, h, kind), form = formOf(size, kind === "phone", 8, 4), last = form.rows.at(-1)!;
    for (const r of [...form.rows, ...form.ways]) expect(r.h).toBeGreaterThanOrEqual(44);
    if (!scrolls(form, size, kind === "phone")) expect(inside(last, size.w, size.h)).toBe(true);
    expect(scrolls(formOf(size, kind === "phone", 7, 4), size, kind === "phone")).toBe(false);
  });

  it.each(["desk", "phone"] as const)("has each value of the shell's as a press of its own, one of each line on: %s", (kind) => {
    const html = kind === "desk" ? menu(1728, 934, "desk") : menu(844, 390, "phone");
    for (const id of ["sound-on", "sound-off", "music", "effects", "speed-normal", "speed-fast", "speed-instant", "motion-system", "motion-reduced", "motion-full", "motion-lively", "labels-on", "labels-off", "record-on", "record-off"]) expect(html).toContain(`data-setting="${id}"`);
    for (const id of ["rules", "lesson", "credits", "drawer-close"]) expect(html).toContain(`data-control="${id}"`);
    const groups = html.split('role="radiogroup"').slice(1);
    expect(groups).toHaveLength(6);
    for (const g of groups) expect(g.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(html.match(/data-lit=""/g)).toHaveLength(1);
    expect(html).toContain("We record your runs without your name");
  });

  it("says each value with its line for a screen reader, the camera's AUTO with what it is", () => {
    const html = menu(1728, 934, "desk", { music: 0.7 });
    expect(html).toContain('aria-label="Motion: Auto. Match system setting"');
    expect(html).toMatch(/aria-label="Music" aria-valuetext="7 of 10"/);
  });

  it("fills a volume up to the bar that is pressed, and the flat place before the first is none", () => {
    expect([0, 0.01, 0.34, 1].map(barsOf)).toEqual([0, 1, 3, BARS]);
    const wide = 660, one = wide / (BARS + 1);
    expect([-20, one / 2, one * 1.5, one * 7.5, wide - 1, wide + 90].map((x) => barsAt(x, wide))).toEqual([0, 0, 1, 7, BARS, BARS]);
    for (let n = 0; n <= BARS; n++) expect(barsOf(n / BARS)).toBe(n);
  });

  it("shuts where it was opened, so a second press at the same place closes it; in the corner where that lies on a line", () => {
    const { size } = boxOf(1728, 934, "desk"), form = formOf(size, false, 7, 4), bar: Rect = { x: size.w - 58, y: 0, w: 44, h: 35 };
    expect(closeAt(bar, form, size, false)).toEqual(bar);
    const corner = closeAt(null, form, size, false);
    expect(closeAt({ x: 200, y: 400, w: 150, h: 42 }, form, size, false)).toEqual(corner);
    const phone = boxOf(844, 390, "phone").size, small = closeAt({ x: 800, y: 4, w: 36, h: 36 }, formOf(phone, true, 7, 4), phone, true);
    expect(small).toEqual({ x: 796, y: 0, w: 44, h: 44 });
    // In the middle of the bar, where a viewfinder has it: the menu's name goes beside it.
    for (const [w, h] of [[844, 390], [667, 375], [740, 360], [932, 430]] as const) {
      const { size: s } = boxOf(w, h, "phone"), f = formOf(s, true, 7, 4), key: Rect = { x: s.w - 220, y: 0, w: 44, h: 48 };
      expect(closeAt(key, f, s, true)).toEqual(key);
      const name = headAt(f, key);
      expect([meet(name, key), inside(name, s.w, s.h)]).toEqual([false, true]);
    }
  });
});
