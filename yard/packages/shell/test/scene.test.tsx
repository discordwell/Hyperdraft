// What leads on from a picture of a scene or of the introduction stands still beside its words. Two bugs. The Beast's
// ending, 2026-12-23: CONTINUE came in anew with every picture, and a press was lost while it had only just come. A phone,
// 2026-12-20: long lines ran out of their window, out of reach, and CONTINUE stood over the last one.

import { createElement } from "react";
import { expect, it } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import { IntroPanel } from "../src/app/Intro.tsx";
import { boxOf } from "../src/layout/screens.ts";
import { ScenePanel } from "../src/ui/Frame.tsx";
import { mounted } from "./mounted.ts";
import { testStore } from "./helpers.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Knot } from "./mounted.ts";

const at = { rect: { x: 12, y: 60, w: 726, h: 268 }, radius: 12 }, go = (): void => {};
const lines = Array.from({ length: 6 }, (_, i) => ({ by: null, text: `A long line of the scene, the ${i + 1}th, that wraps in a narrow column.` }));

it.each([["a scene, on the desk", 1440, 900], ["a scene, on a phone", 750, 340], ["the introduction", 1440, 900]])("%s: CONTINUE neither comes in nor scrolls with the words", async (what, w, h) => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error("no box");
  const panel = what === "the introduction"
    ? createElement(IntroPanel, { intro: { who: "You", doing: "Going round.", screens: [{ picture: "panel/1", lines: ["1."] }, { picture: "panel/2", lines: ["2."] }] }, at: 1, box: r.box, level: "lively", onGo: go, onSkip: go, frame: at })
    : createElement(ScenePanel, { at, picture: { picture: "scene/two", lines }, n: 1, of: 3, level: "lively", onGo: go });
  const page = await mounted(createElement(StoreContext.Provider, { value: testStore().store as never }, createElement(BoxContext.Provider, { value: r.box }, panel)));
  const button = page.pressable().find((k: Knot) => /continue/.test(k.getAttribute("data-control") ?? ""))!;
  const words = (document as unknown as { readonly body: Knot }).body.all().find((k) => k.hasAttribute("data-scene-lines"))!;
  expect(words.contains(button)).toBe(false);
  // Centred by its margins: by the column, a text longer than its window stood out of it at the top, where nobody can scroll to.
  if (what.endsWith("phone")) expect([words.style["margin"], words.parentNode!.style["justifyContent"], words.parentNode!.style["overflowY"]]).toEqual(["auto 0", undefined, "auto"]);
  for (let k: Knot | null = button; k !== null; k = k.parentNode) expect([k.style["animation"] ?? "", k.style["overflowY"] ?? ""], k.nodeName).toEqual(["", ""]);
});
