// Block's shield on a plate (ui/plate/PlateParts.tsx `Shield`): it stands with the page that comes with it, and makes room
// only as it comes and goes. Filmed 2026-12-23: it pushed the health 30 px aside between two frames.

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import { Shield } from "../src/ui/plate/PlateParts.tsx";
import { tinySkin } from "./fixture/game.tsx";

const store = { subscribe: () => () => {}, getSnapshot: () => ({ shell: { settings: { motion: "full", speed: "normal", labels: false } } }), game: { words: {} }, skin: tinySkin };
const drawn = (n: number): string => renderToStaticMarkup(<StoreContext.Provider value={store as never}><Shield figure="hero" n={n} u={1} gap={6} tip={{ title: `Block ${n}`, line: "" }} /></StoreContext.Provider>);

describe("the shield", () => {
  it("is not there without Block, and with it stands from the first drawing", () => {
    expect(drawn(0)).toBe("");
    expect(drawn(5)).toContain('data-value-of="hero.block"');
    expect(drawn(5)).not.toContain("animation");
  });
});
