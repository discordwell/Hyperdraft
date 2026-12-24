// The parts games place, drawn in the phone form's box (app/box.ts BoxContext, `form: "phone"`): nothing pressed under
// a tap (PHONE.tap, 44 CSS px), no text under PHONE.text and no rules text under PHONE.rules, a plate one row high in
// a tap's height, the drawer a sheet. The same parts in a desk box keep the desk's sizes.

import type { ReactNode } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { DesignBox, Intro } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import { PHONE } from "../src/theme/css.ts";
import { IntroPanel } from "../src/app/Intro.tsx";
import type { MapFacts } from "../src/page.ts";
import { Card, PHONE_TEXT_SIZES } from "../src/ui/card/Card.tsx";
import { Credits } from "../src/ui/Credits.tsx";
import { Drawer, wideDrawer } from "../src/ui/Drawer.tsx";
import { ThingHeld, ThingOffer } from "../src/ui/Offer.tsx";
import { RunMap } from "../src/ui/RunMap.tsx";
import { SceneWindow } from "../src/ui/Frame.tsx";
import { Plate } from "../src/ui/plate/Plate.tsx";
import { BarItem, RunBar } from "../src/ui/RunBar.tsx";
import { faceOf, tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const PHONE_BOX = at(844, 390);
const DESK_BOX = at(1440, 900);

const drawn = (box: DesignBox, node: ReactNode, store = testStore().store): string => render(store, createElement(BoxContext.Provider, { value: box }, node));

/** A px number a style in markup gives a property (the first), or null. */
const px = (tag: string, prop: string): number | null => {
  const m = new RegExp(`(?:^|[;"])${prop}:([\\d.]+)px`).exec(tag);
  return m === null ? null : Number(m[1]);
};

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

  // Regression (the coordinator, 2026-12-23): the Beast's plate had an empty white lower half from every fight's first second.
  it("keeps the desk's row of statuses while it stands empty, unless the game wants none, and opens it for a status", () => {
    const row = (statuses: readonly (typeof plate.statuses)[number][], emptyRow?: boolean): number => tagsWith(drawn(DESK_BOX, createElement(Plate, { plate: { ...plate, statuses }, name: "The foe", emptyRow })), { "data-status-row": "foe" }).length;
    expect([row([]), row([], true), row([], false), row(plate.statuses, false)]).toEqual([1, 1, 0, 1]);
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
    // With no status there is no row to wrap under the health (2026-12-23: the fourth of four narrow plates stood taller).
    expect(drawn(PHONE_BOX, createElement(Plate, { plate: { ...plate, statuses: [] }, name: "The foe", u: PHONE.u }))).not.toContain("data-status-row");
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

  // As asked, 2026-12-23: a drawer that holds a list of cards has room for the one pointed at beside it.
  it("stands a drawer of cards wide on a desk, its body the room its view lays itself out in, and as ever on a phone", () => {
    const wide = (box: DesignBox) => tagsWith(drawn(box, createElement(Drawer, { title: "Deck", kind: "deck", wide: true, children: null })), { "data-region": "drawer-deck" })[0]!;
    const share = Number(/;width:([\d.]+)%/.exec(wide(DESK_BOX))![1]) / 100, room = wideDrawer(DESK_BOX.size);
    expect(share).toBeGreaterThan(0.75);
    expect(room.w).toBeLessThanOrEqual(share * DESK_BOX.size.w - 24);
    expect(room.h).toBeLessThan(DESK_BOX.size.h - 60);
    expect(wide(PHONE_BOX)).toBe(tagsWith(drawn(PHONE_BOX, createElement(Drawer, { title: "Deck", kind: "deck", children: null })), { "data-region": "drawer-deck" })[0]);
  });

  it("stands a scene's picture beside its lines on a phone, over them on a desk", () => {
    const scene = (box: DesignBox) => drawn(box, createElement(SceneWindow, { at: { rect: { x: 16, y: 64, w: box.size.w - 32, h: box.size.h - 80 }, radius: 12 }, picture: null, lines: [{ by: null, text: "A line." }], words: "story", children: createElement("button", { type: "button" }, "CONTINUE") }));
    expect(tagsWith(scene(PHONE_BOX), { "data-region": "scene" })[0]).toContain("flex-direction:row");
    expect(tagsWith(scene(DESK_BOX), { "data-region": "scene" })[0]).toContain("flex-direction:column");
  });

  // The bench never draws these (its run is a dig grid, its pack has no trophies, no introduction and no credits), so
  // they are held here: the parts a per-game unit places on a phone's map, reward and title.
  describe("the parts the bench never draws", () => {
    const MAP: MapFacts = {
      stops: [
        { id: "a", kind: "fight", been: "taken" },
        { id: "b", kind: "fight", lifted: { says: "The lord lifted it." } },
        { id: "c", kind: "elite", left: { says: "It waits at the end." } },
        { id: "d", kind: "shop" },
        { id: "e", kind: "boss", waits: { n: 2, says: "Two wait here." } },
      ],
      paths: [["a", "c"], ["a", "d"], ["b", "d"], ["c", "e"], ["d", "e"]],
      kinds: { fight: "Fight", elite: "Elite fight", shop: "Shop", boss: "Boss" },
      at: "a",
      next: ["c", "d"],
      shut: [{ from: "a", to: "d", mark: "BUST", says: "A party has closed this road." }],
    };

    it("holds the map's stops, its closed roads and its lifted stops to a tap, and leaves a stop's marks untouched", () => {
      // The smallest box a phone gets, the map in all of it under a bar.
      const box = at(712, 300);
      const m = drawn(box, createElement(RunMap, { map: MAP, open: {}, w: box.size.w - 24, h: box.size.h - PHONE.bar, marks: { left: "chalk-arrow", waits: "crowd" } }));
      for (const id of ["c", "d", "e"]) {
        const [stop] = tagsWith(m, { "data-stop": id });
        expect(px(stop!, "width"), id).toBeGreaterThanOrEqual(PHONE.tap);
        expect(px(stop!, "height"), id).toBeGreaterThanOrEqual(PHONE.tap);
      }
      const [road] = tagsWith(m, { "data-path-shut": "a&gt;d" });
      expect(px(road!, "min-width")).toBe(PHONE.tap);
      expect(px(road!, "min-height")).toBe(PHONE.tap);
      const [hole] = tagsWith(m, { "data-stop": "b", "data-stop-lifted": "" });
      expect(px(hole!, "width")).toBeGreaterThanOrEqual(PHONE.tap);
      // A mark on a stop's corner takes no press (the stop's own words say it): no tooltip of its own, no pointer.
      const marks = [...tagsWith(m, { "data-stop-mark": "left" }), ...tagsWith(m, { "data-stop-mark": "waits" })];
      expect(marks).toHaveLength(2);
      for (const mark of marks) {
        expect(mark).not.toContain("data-tip");
        expect(mark).toContain("pointer-events:none");
      }
    });

    it("draws a trophy offered as one row a tap high, its picture beside its words, and a held trophy in a tap's room", () => {
      const thing = { picture: "relic/bell", name: "Cracked Bell", text: "Gain 2 Block each turn." };
      const offer = drawn(PHONE_BOX, createElement(ThingOffer, { thing, actionKey: null, width: 280, take: { title: "Take it", line: "Yours for the run." } }));
      const [button] = [...offer.matchAll(/<button[^>]*>/g)].map((x) => x[0]);
      expect(button).toContain("flex-direction:row");
      expect(px(button!, "min-height")).toBe(PHONE.tap);
      const rules = /data-words="rules"[^>]*font-size:var\(--fs-sm\)/.exec(offer);
      expect(rules).not.toBeNull();
      const held = drawn(PHONE_BOX, createElement(ThingHeld, { thing }));
      const [outer] = tagsWith(held, { "data-held": "relic/bell" });
      // 24 drawn, padded out to a tap each way.
      expect(outer).toContain("padding:10px");
      expect(outer).toContain("margin:-10px");
    });

    it("stands an introduction's picture beside its lines on a phone, the controls along the foot", () => {
      const intro: Intro = { screens: [{ picture: "panel/road", lines: ["You are the courier.", { by: "The Gatekeeper", text: "Nobody passes at night." }] }], who: "the courier", doing: "carrying the letter" };
      const box = at(750, 340);
      const m = drawn(box, createElement(IntroPanel, { intro, at: 0, box, level: "off", onGo: () => {}, onSkip: () => {} }));
      const [picture] = tagsWith(m, { "data-region": "intro-picture" });
      const w = px(picture!, "width")!;
      const h = px(picture!, "height")!;
      expect(w).toBeLessThanOrEqual((box.size.w - 2 * PHONE.edge) * 0.58 + 1);
      // The picture, the row of controls and the margins fit the box's height.
      expect(h + PHONE.tap + PHONE.gap + 2 * PHONE.edge).toBeLessThanOrEqual(box.size.h);
      // The lines stand in the picture's row.
      const row = m.lastIndexOf('class="row"', m.indexOf('data-region="intro-picture"'));
      expect(m.indexOf('data-words="story"')).toBeGreaterThan(row);
      expect(tagsWith(m, { "data-control": "intro-continue" })).toHaveLength(1);
      expect(tagsWith(m, { "data-control": "intro-skip" })).toHaveLength(1);
    });

    it("gives a credit's link a tap's height on a phone, and the desk's inline link on a desk", () => {
      const credits = [{ title: "Music", lines: [{ line: "A song by someone.", page: "https://example.org/song" }] }];
      const { store } = testStore({ game: { ...tiny, words: { ...tiny.words, credits } } });
      const [phoneLink] = tagsWith(drawn(PHONE_BOX, createElement(Credits), store), { "data-control": "credit-page" });
      expect(px(phoneLink!, "min-height")).toBe(PHONE.tap);
      const [deskLink] = tagsWith(drawn(DESK_BOX, createElement(Credits), store), { "data-control": "credit-page" });
      expect(deskLink).not.toContain("min-height");
    });
  });
});
