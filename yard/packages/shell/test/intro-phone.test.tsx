// The run's introduction on a phone (app/Intro.tsx `PhoneScreen`): under a bar the game draws over it (`Intro.phoneBar`),
// its lines in a column that scrolls, centred by auto margins so a finger scrolls to the first of lines too long for it,
// and the picture at the first share of the width (`PHONE_PICTURE_SHARES`) that leaves the lines whole.
// Regression (shell-mend, 2026-12-20; a game's phone unit): a game whose run bar stands over the introduction got its
// first lines and the picture's top under the bar, and lines too long for the column ran out of reach above it.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { DesignBox, Intro } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { IntroPanel, PHONE_PICTURE_SHARES } from "../src/app/Intro.tsx";
import { boxOf } from "../src/layout/screens.ts";
import { PHONE } from "../src/theme/css.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const intro = (phoneBar?: number): Intro => ({ screens: [{ picture: "panel/road", lines: ["You are the courier.", "The road is long."] }], who: "the courier", doing: "carrying the letter", ...(phoneBar === undefined ? {} : { phoneBar }) });
const drawn = (box: DesignBox, i: Intro) => render(testStore().store, createElement(BoxContext.Provider, { value: box }, createElement(IntroPanel, { intro: i, at: 0, box, level: "off", onGo: () => {}, onSkip: () => {} })));
const px = (tag: string, prop: string): number | null => {
  const m = new RegExp(`(?:^|[;"])${prop}:([\\d.]+)px`).exec(tag);
  return m === null ? null : Number(m[1]);
};

describe("the introduction on a phone", () => {
  it("stands under the bar a game draws over it, and from the box's top where it draws none", () => {
    const box = at(750, 340);
    const [under] = tagsWith(drawn(box, intro(48)), { "data-region": "intro" });
    expect(px(under!, "padding-top")).toBe(PHONE.edge + 48);
    const [plain] = tagsWith(drawn(box, intro()), { "data-region": "intro" });
    expect(px(plain!, "padding-top")).toBe(PHONE.edge);
    // The picture fits what the bar leaves.
    const [picture] = tagsWith(drawn(box, intro(48)), { "data-region": "intro-picture" });
    expect(px(picture!, "height")! + PHONE.tap + PHONE.gap + 2 * PHONE.edge + 48).toBeLessThanOrEqual(box.size.h);
  });

  it("scrolls its lines' column, its lines centred by auto margins, and starts at the widest share", () => {
    const m = drawn(at(844, 390), intro());
    const [column] = tagsWith(m, { "data-intro-lines": "" });
    expect(column).toContain("overflow-y:auto");
    expect(column).not.toContain("justify-content:center");
    const inner = m.slice(m.indexOf("data-intro-lines")).match(/<div[^>]*>/g)![0]!;
    expect(inner).toContain("margin:auto 0");
    const [picture] = tagsWith(m, { "data-region": "intro-picture" });
    expect(picture).toContain(`data-intro-share="${PHONE_PICTURE_SHARES[0]}"`);
    expect([...PHONE_PICTURE_SHARES].sort((a, b) => b - a)).toEqual([...PHONE_PICTURE_SHARES]);
  });

  // Four lines of a talk, two of them by one speaker running, ran out of the column at 750 by 340 (last-train, 2026-12-22).
  it("names a speaker once over the lines they say one after another", () => {
    const talk: Intro = { who: "the courier", doing: "carrying the letter", screens: [{ picture: "panel/road", lines: [{ by: "Ann", text: "Who drives?" }, { by: "Bo", text: "Not me." }, { by: "Bo", text: "Ask her." }, { by: "Ann", text: "Fine." }] }] };
    const m = drawn(at(750, 340), talk);
    expect([...m.matchAll(/data-intro-by=""[^>]*>([^<]*)</g)].map((x) => x[1])).toEqual(["Ann", "Bo", "Ann"]);
    for (const l of ["Who drives?", "Not me.", "Ask her.", "Fine."]) expect(m).toContain(l);
  });
});
