// The parts games place, drawn in the phone form's box (app/box.ts BoxContext, `form: "phone"`): nothing pressed under
// a tap (PHONE.tap, 44 CSS px), no text under PHONE.text and no rules text under PHONE.rules, a plate one row high in
// a tap's height, the drawer a sheet. The same parts in a desk box keep the desk's sizes.

import type { ReactNode } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { DesignBox } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import { PHONE } from "../src/theme/css.ts";
import { Card, PHONE_TEXT_SIZES } from "../src/ui/card/Card.tsx";
import { Drawer } from "../src/ui/Drawer.tsx";
import { SceneWindow } from "../src/ui/Frame.tsx";
import { Plate } from "../src/ui/plate/Plate.tsx";
import { BarItem, RunBar } from "../src/ui/RunBar.tsx";
import { faceOf } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const PHONE_BOX = at(844, 390);
const DESK_BOX = at(1440, 900);

const drawn = (box: DesignBox, node: ReactNode): string => render(testStore().store, createElement(BoxContext.Provider, { value: box }, node));

const plate = { figure: "foe", hp: 20, maxHp: 30, block: 4, owner: "enemy", statuses: [{ glyph: "guard", n: 2, tip: "Two." }], intent: null } as const;

describe("the parts on the phone form", () => {
  it("is the box the four phones get", () => {
    expect(PHONE_BOX.form).toBe("phone");
    expect(DESK_BOX.form).toBe("desk");
  });

  it("never fits a card's rules text under 12 px", () => {
    expect(PHONE_TEXT_SIZES.length).toBeGreaterThan(0);
    for (const n of PHONE_TEXT_SIZES) expect(n).toBeGreaterThanOrEqual(PHONE.rules);
    const m = drawn(PHONE_BOX, createElement(Card, { face: faceOf(1, "hit"), w: 96, h: 134, zone: "hand" }));
    const size = /data-words="rules"[^>]*font-size:(\d+)px/.exec(m);
    expect(size).not.toBeNull();
    expect(Number(size![1])).toBeGreaterThanOrEqual(PHONE.rules);
  });

  it("draws a plate one row high in a tap's height, its statuses beside its health, each chip a tap to press", () => {
    const m = drawn(PHONE_BOX, createElement(Plate, { plate, name: "The foe", u: PHONE.u }));
    const [outer] = tagsWith(m, { "data-plate-of": "foe" });
    expect(outer).toContain(`min-height:${PHONE.tap}px`);
    expect(outer).toContain("align-items:center");
    // One flex row that wraps holds the bar and the status row, not a column.
    const row = m.slice(m.indexOf(">", m.indexOf("data-plate-of")) + 1);
    expect(row.startsWith('<span style="display:flex;align-items:center;flex-wrap:wrap')).toBe(true);
    expect(row.indexOf("data-hp-bar")).toBeLessThan(row.indexOf("data-status-row"));
    const chips = tagsWith(m, { "data-status-of": "foe" });
    expect(chips).toHaveLength(1);
    for (const chip of chips) expect(chip).toContain(`min-height:${PHONE.tap}px`);
  });

  it("keeps a desk plate's column and its own height", () => {
    const m = drawn(DESK_BOX, createElement(Plate, { plate, name: "The foe" }));
    const [outer] = tagsWith(m, { "data-plate-of": "foe" });
    expect(outer).not.toContain("min-height");
    expect(m).toContain("flex-direction:column");
  });

  it("holds the run bar to PHONE.bar and draws a drawer as a sheet", () => {
    const bar = drawn(PHONE_BOX, createElement(RunBar, { left: createElement(BarItem, { glyph: "hp", n: 3, label: "Health 3", tip: { title: "Health", line: "At 0 the run ends." }, valueOf: "hp" }), style: { height: 36 } }));
    expect(tagsWith(bar, { "data-region": "run-bar" })[0]).toContain(`min-height:${PHONE.bar}px`);
    const desk = drawn(DESK_BOX, createElement(RunBar, { style: { height: 36 } }));
    expect(tagsWith(desk, { "data-region": "run-bar" })[0]).not.toContain("min-height");
    const sheet = drawn(PHONE_BOX, createElement(Drawer, { title: "Deck", kind: "deck", children: createElement("p", null, "cards") }));
    expect(sheet).toContain("data-sheet");
    expect(drawn(DESK_BOX, createElement(Drawer, { title: "Deck", kind: "deck", children: createElement("p", null, "cards") }))).not.toContain("data-sheet");
  });

  // Regression (the YARD kit, 2026-12-19): the desk drawer's width became a third of the box, not of the window, and
  // every desk drawer in a window under 1024 wide grew (125 to 209 CSS px at 615x461). A desk drawer keeps the width it
  // shipped with, in a desk-only game and in a phone-form game drawn on a desk.
  it("keeps the desk drawer's shipped width", () => {
    for (const box of [DESK_BOX, at(615, 461), at(900, 700)]) {
      const [drawer] = tagsWith(drawn(box, createElement(Drawer, { title: "Deck", kind: "deck", children: null })), { "data-region": "drawer-deck" });
      expect(drawer).toContain("width:min(384px, 34vw)");
    }
    const [sheet] = tagsWith(drawn(PHONE_BOX, createElement(Drawer, { title: "Deck", kind: "deck", children: null })), { "data-region": "drawer-deck" });
    expect(sheet).not.toContain("vw");
  });

  it("stands a scene's picture beside its lines on a phone, over them on a desk", () => {
    const scene = (box: DesignBox) => drawn(box, createElement(SceneWindow, { at: { rect: { x: 16, y: 64, w: box.size.w - 32, h: box.size.h - 80 }, radius: 12 }, picture: null, lines: [{ by: null, text: "A line." }], words: "story", children: createElement("button", { type: "button" }, "CONTINUE") }));
    expect(tagsWith(scene(PHONE_BOX), { "data-region": "scene" })[0]).toContain("flex-direction:row");
    expect(tagsWith(scene(DESK_BOX), { "data-region": "scene" })[0]).toContain("flex-direction:column");
  });
});
