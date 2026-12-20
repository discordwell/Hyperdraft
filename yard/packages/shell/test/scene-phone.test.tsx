// A scene in the window on a phone (ui/Frame.tsx `SceneWindow`, its phone branch): its lines in a column that scrolls,
// centred by auto margins so a finger scrolls to the first of lines too long for it, what goes on from them (CONTINUE)
// outside that column, and the picture at the first share of the window (`PHONE_SCENE_SHARES`) that leaves the words
// whole, the widest `PHONE_PICTURE`.
// Regression (shell-mend, 2026-12-20; Last Train's phone unit): the lines stood centred in a window that hides what
// spills, so long lines ran off its top and bottom out of reach, and CONTINUE stood over the last line.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { DesignBox } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import { PHONE_PICTURE, PHONE_SCENE_SHARES, SceneWindow } from "../src/ui/Frame.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const box = ((): DesignBox => {
  const r = boxOf({ w: 750, h: 340 }, ["desk", "phone"]);
  if (!r.ok) throw new Error("no box");
  return r.box;
})();
const long = Array.from({ length: 6 }, (_, i) => ({ by: null, text: `A long line of the scene, the ${i + 1}th, that wraps in a narrow column.` }));

describe("a scene's words on a phone", () => {
  it("scroll in their own column, centred by auto margins, with CONTINUE under the column and never in it", () => {
    const m = render(testStore().store, createElement(BoxContext.Provider, { value: box }, createElement(SceneWindow, { at: { rect: { x: 12, y: 60, w: 726, h: 268 }, radius: 12 }, picture: null, lines: long, words: "story", children: createElement("button", { type: "button", "data-control": "scene-continue" }, "CONTINUE") })));
    const [scroll] = tagsWith(m, { "data-scene-scroll": "" });
    expect(scroll).toContain("overflow-y:auto");
    const [lines] = tagsWith(m, { "data-scene-lines": "" });
    expect(lines).toContain("margin:auto 0");
    expect(lines).not.toContain("justify-content:center");
    // CONTINUE comes after the scrolling column has closed: it is not inside it.
    const opened = m.indexOf("data-scene-scroll");
    const cont = m.indexOf('data-control="scene-continue"');
    const inside = m.slice(opened, cont);
    const depth = (inside.match(/<div/g) ?? []).length - (inside.match(/<\/div>/g) ?? []).length;
    expect(depth, "CONTINUE stands outside the lines' column").toBeLessThanOrEqual(0);
    const [picture] = tagsWith(m, { "data-region": "scene-picture" });
    expect(picture).toContain(`data-scene-share="${PHONE_PICTURE}"`);
    expect(PHONE_SCENE_SHARES[0]).toBe(PHONE_PICTURE);
    expect([...PHONE_SCENE_SHARES].sort((a, b) => b - a)).toEqual([...PHONE_SCENE_SHARES]);
  });
});
