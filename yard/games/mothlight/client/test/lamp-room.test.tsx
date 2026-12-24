// The lamp room (lamp-room.tsx): what its lamps and lanterns set, and that all of them stand on the page.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { DEFAULT_SETTINGS } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { firstLine, heardIn, noteUnder, phoneLines, turned } from "../lamp-room.tsx";

function room(form: "desk" | "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  const b = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(client.views.settings!, { box: b.box, model: store.getSnapshot().model, send: sendOf(store) }))));
}

it.each(["desk", "phone"] as const)("has one lantern of each choice lit, and all of them on the page: %s", (form) => {
  const html = room(form), groups = html.split('role="radiogroup"').slice(1);
  expect(groups).toHaveLength(5);
  for (const group of groups) expect(group.match(/aria-checked="true"/g)).toHaveLength(1);
  const wide = form === "desk" ? 1728 : 844 - 280;
  for (const group of groups) {
    const [, left, width] = group.match(/style="left:([\d.]+)px;width:([\d.]+)px/)!.map(Number) as [number, number, number];
    expect(left).toBeGreaterThan(0);
    expect(left + width).toBeLessThan(wide);
  }
  for (const name of ["music", "effects"]) expect(html).toContain(`data-setting="${name}"`);
  for (const way of ["rules", "lesson", "drawer-close"]) expect(html).toContain(`data-control="${way}"`);
});

it("turns each lamp by itself, and both turned out are silence", () => {
  const off = { ...DEFAULT_SETTINGS, sound: false, music: 0.6, effects: 0.8 };
  expect(heardIn(off)).toEqual({ music: 0, effects: 0 });
  expect(turned(off, "music", 0.5)).toEqual({ sound: true, music: 0.5, effects: 0 });
  expect(turned(DEFAULT_SETTINGS, "music", 0)).toEqual({ sound: true, music: 0, effects: DEFAULT_SETTINGS.effects });
  expect(turned({ sound: true, music: 0, effects: 0.05 }, "effects", 0).sound).toBe(false);
});

it("takes a choice more, as a browser that can fill the screen has: a phone's two lines share the lanterns, the last note stays on the page", () => {
  expect(firstLine([3, 4, 2, 2])).toBe(2);
  expect(firstLine([2, 3, 4, 2, 2])).toBe(2);
  expect(noteUnder(1000, 200, 1728)).toEqual({ left: -70, right: -70 });
  // A group that ends 40 before the page's edge: its note ends 30 before it, and is as wide as it was.
  expect(noteUnder(1488, 200, 1728)).toEqual({ left: -130, right: -10 });
});

// The shell's lead, 2026-12-24: at 712 by 300 the names of the second line stood on the words of the first.
it.each([300, 320, 335, 336, 360, 390, 430])("keeps a phone's two lines of lanterns off one another and off the note: %i high", (h) => {
  const { form, first, second } = phoneLines(h), words = form.thread + form.lamp * 1.28 + 17, note = h - 80 - 32;
  expect(first + form.head).toBeGreaterThanOrEqual(4);
  expect(second + form.head).toBeGreaterThanOrEqual(first + words);
  expect(second + form.low + words).toBeLessThanOrEqual(note + 1);
});
